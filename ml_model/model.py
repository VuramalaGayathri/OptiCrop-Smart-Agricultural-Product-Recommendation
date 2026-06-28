"""
OptiCrop ML Model Training Script
Trains a Random Forest classifier on the Crop Recommendation Dataset.
Dataset: https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset
Place Crop_recommendation.csv in the data/ directory before running.
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import classification_report, accuracy_score
from sklearn.pipeline import Pipeline

DATA_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'Crop_recommendation.csv')
MODEL_DIR = os.path.join(os.path.dirname(__file__), 'models')
os.makedirs(MODEL_DIR, exist_ok=True)

FEATURES = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
FEATURE_ALIASES = {
    'nitrogen': 'N',
    'phosphorus': 'P',
    'potassium': 'K',
    'temperature': 'temperature',
    'humidity': 'humidity',
    'ph': 'ph',
    'rainfall': 'rainfall',
}


def load_data():
    if not os.path.exists(DATA_PATH):
        print(f"⚠️  Dataset not found at {DATA_PATH}")
        print("Generating synthetic training data for demonstration...")
        return generate_synthetic_data()

    df = pd.read_csv(DATA_PATH)
    print(f"✅ Loaded dataset: {df.shape[0]} rows, {df.shape[1]} columns")
    return df


def generate_synthetic_data(n=2200):
    """Generate synthetic crop data for demo purposes."""
    np.random.seed(42)
    crops = {
        'rice':     dict(N=(60,100), P=(40,60),  K=(40,60),  temp=(20,30), hum=(70,90), ph=(5.5,7.0), rain=(150,300)),
        'wheat':    dict(N=(80,120), P=(40,70),  K=(40,70),  temp=(15,25), hum=(50,70), ph=(6.0,7.5), rain=(60,150)),
        'maize':    dict(N=(60,100), P=(40,70),  K=(20,50),  temp=(20,28), hum=(55,75), ph=(5.5,7.0), rain=(60,120)),
        'cotton':   dict(N=(100,140),P=(40,80),  K=(20,50),  temp=(25,35), hum=(50,70), ph=(5.8,6.5), rain=(60,100)),
        'chickpea': dict(N=(20,50),  P=(50,80),  K=(60,100), temp=(15,25), hum=(40,60), ph=(6.0,8.0), rain=(30,70)),
        'lentil':   dict(N=(10,40),  P=(60,100), K=(50,80),  temp=(15,25), hum=(45,65), ph=(6.0,7.5), rain=(30,60)),
        'mango':    dict(N=(10,40),  P=(10,30),  K=(30,60),  temp=(24,32), hum=(50,70), ph=(5.5,7.5), rain=(100,200)),
        'banana':   dict(N=(90,130), P=(60,90),  K=(40,80),  temp=(22,32), hum=(70,90), ph=(5.5,7.0), rain=(100,200)),
        'grapes':   dict(N=(20,50),  P=(10,30),  K=(30,60),  temp=(20,30), hum=(55,75), ph=(5.5,6.5), rain=(60,120)),
        'watermelon':dict(N=(80,120),P=(50,80),  K=(40,70),  temp=(25,35), hum=(60,80), ph=(6.0,7.0), rain=(40,80)),
        'papaya':   dict(N=(40,80),  P=(10,30),  K=(30,60),  temp=(25,35), hum=(60,80), ph=(6.5,7.5), rain=(60,120)),
    }

    rows = []
    per_crop = n // len(crops)
    for crop, ranges in crops.items():
        for _ in range(per_crop):
            rows.append({
                'N': np.random.uniform(*ranges['N']),
                'P': np.random.uniform(*ranges['P']),
                'K': np.random.uniform(*ranges['K']),
                'temperature': np.random.uniform(*ranges['temp']),
                'humidity': np.random.uniform(*ranges['hum']),
                'ph': np.random.uniform(*ranges['ph']),
                'rainfall': np.random.uniform(*ranges['rain']),
                'label': crop,
            })

    return pd.DataFrame(rows)


def train():
    df = load_data()

    X = df[FEATURES]
    y = df['label']

    le = LabelEncoder()
    y_enc = le.fit_transform(y)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y_enc, test_size=0.2, random_state=42, stratify=y_enc
    )

    pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('clf', RandomForestClassifier(
            n_estimators=200,
            max_depth=None,
            min_samples_split=2,
            random_state=42,
            n_jobs=-1,
        )),
    ])

    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"\n🎯 Test Accuracy: {acc:.4f} ({acc*100:.2f}%)")
    print("\n📊 Classification Report:")
    print(classification_report(y_test, y_pred, target_names=le.classes_))

    cv_scores = cross_val_score(pipeline, X, y_enc, cv=5, scoring='accuracy')
    print(f"📈 5-Fold CV Accuracy: {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")

    # Save model + label encoder
    joblib.dump(pipeline, os.path.join(MODEL_DIR, 'crop_model.pkl'))
    joblib.dump(le, os.path.join(MODEL_DIR, 'label_encoder.pkl'))

    meta = {
        'features': FEATURES,
        'feature_aliases': FEATURE_ALIASES,
        'classes': le.classes_.tolist(),
        'accuracy': float(acc),
        'cv_accuracy': float(cv_scores.mean()),
    }
    with open(os.path.join(MODEL_DIR, 'model_meta.json'), 'w') as f:
        json.dump(meta, f, indent=2)

    print(f"\n✅ Model saved to {MODEL_DIR}/")
    return pipeline, le


if __name__ == '__main__':
    train()
