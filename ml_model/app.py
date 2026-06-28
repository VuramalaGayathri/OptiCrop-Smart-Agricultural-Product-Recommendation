"""
OptiCrop Flask ML Service
Run: python app.py
Serves predictions from the trained Random Forest model.
"""

import os
import json
import joblib
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

MODEL_DIR = os.path.join(os.path.dirname(__file__), 'models')

# Load model artifacts
try:
    model = joblib.load(os.path.join(MODEL_DIR, 'crop_model.pkl'))
    label_encoder = joblib.load(os.path.join(MODEL_DIR, 'label_encoder.pkl'))
    with open(os.path.join(MODEL_DIR, 'model_meta.json')) as f:
        meta = json.load(f)
    print(f"✅ Model loaded | Classes: {meta['classes']} | Accuracy: {meta['accuracy']:.4f}")
except FileNotFoundError:
    model = None
    label_encoder = None
    meta = {}
    print("⚠️  Model not found. Run model.py first to train.")

PRODUCT_MAP = {
    'rice':      [{'name': 'Urea', 'type': 'Fertilizer', 'dosage': '120 kg/ha', 'applicationTiming': 'Basal + 2 splits'}],
    'wheat':     [{'name': 'NPK 20-20-0', 'type': 'Fertilizer', 'dosage': '100 kg/ha', 'applicationTiming': 'Basal application'}],
    'maize':     [{'name': 'NPK 10-26-26', 'type': 'Fertilizer', 'dosage': '200 kg/ha', 'applicationTiming': 'Basal + top dress'}],
    'cotton':    [{'name': 'SSP', 'type': 'Fertilizer', 'dosage': '375 kg/ha', 'applicationTiming': 'Basal application'}],
    'chickpea':  [{'name': 'Rhizobium', 'type': 'Biofertilizer', 'dosage': '500 g/ha seed', 'applicationTiming': 'Seed treatment'}],
    'lentil':    [{'name': 'DAP', 'type': 'Fertilizer', 'dosage': '50 kg/ha', 'applicationTiming': 'Basal application'}],
    'mango':     [{'name': 'NPK 13-0-46', 'type': 'Fertilizer', 'dosage': '500 g/tree', 'applicationTiming': 'Pre-flowering'}],
    'banana':    [{'name': 'Muriate of Potash', 'type': 'Fertilizer', 'dosage': '300 g/plant', 'applicationTiming': 'Monthly splits'}],
    'grapes':    [{'name': 'NPK 0-52-34', 'type': 'Fertilizer', 'dosage': '5 kg/vine', 'applicationTiming': 'Pre-budding'}],
    'watermelon':[{'name': 'CAN', 'type': 'Fertilizer', 'dosage': '150 kg/ha', 'applicationTiming': 'Split application'}],
    'papaya':    [{'name': 'Urea', 'type': 'Fertilizer', 'dosage': '100 g/plant', 'applicationTiming': 'Monthly'}],
}

YIELD_MAP = {
    'rice': '4-6 tonnes/ha', 'wheat': '3-5 tonnes/ha', 'maize': '5-8 tonnes/ha',
    'cotton': '2-3 tonnes/ha', 'chickpea': '1-2 tonnes/ha', 'lentil': '1-1.5 tonnes/ha',
    'mango': '10-15 tonnes/ha', 'banana': '20-40 tonnes/ha', 'grapes': '15-20 tonnes/ha',
    'watermelon': '25-35 tonnes/ha', 'papaya': '30-50 tonnes/ha',
}


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'model_loaded': model is not None})


@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        return jsonify({'error': 'Model not loaded. Run model.py first.'}), 503

    data = request.get_json()
    if not data:
        return jsonify({'error': 'JSON body required'}), 400

    aliases = meta.get('feature_aliases', {})
    try:
        features = [
            float(data.get('nitrogen', data.get('N', 0))),
            float(data.get('phosphorus', data.get('P', 0))),
            float(data.get('potassium', data.get('K', 0))),
            float(data.get('temperature', 0)),
            float(data.get('humidity', 0)),
            float(data.get('ph', 7.0)),
            float(data.get('rainfall', 0)),
        ]
    except (TypeError, ValueError) as e:
        return jsonify({'error': f'Invalid input: {e}'}), 400

    X = np.array([features])
    proba = model.predict_proba(X)[0]
    top3_idx = np.argsort(proba)[::-1][:3]

    predictions = []
    for idx in top3_idx:
        crop = label_encoder.classes_[idx]
        confidence = float(proba[idx])
        predictions.append({
            'crop': crop.capitalize(),
            'confidence': round(confidence, 4),
            'suitabilityScore': round(confidence * 100, 1),
            'estimatedYield': YIELD_MAP.get(crop, 'Varies'),
            'products': PRODUCT_MAP.get(crop, []),
        })

    return jsonify({'predictions': predictions, 'model_accuracy': meta.get('accuracy', 0)})


@app.route('/classes', methods=['GET'])
def get_classes():
    return jsonify({'classes': meta.get('classes', [])})


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=os.environ.get('FLASK_ENV') == 'development')
