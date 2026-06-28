const express = require('express');
const axios = require('axios');
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const Recommendation = require('../models/Recommendation');

const router = express.Router();

// Fallback rule-based engine when ML service is unavailable
function ruleBasedRecommendation({ nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall }) {
  const crops = [];

  if (ph >= 5.5 && ph <= 7.5 && temperature >= 20 && temperature <= 35 && rainfall >= 100) {
    crops.push({ crop: 'Rice', confidence: 0.87, suitabilityScore: 87, estimatedYield: '4-6 tonnes/ha' });
  }
  if (ph >= 6.0 && ph <= 7.5 && nitrogen > 80 && temperature >= 15 && temperature <= 27) {
    crops.push({ crop: 'Wheat', confidence: 0.82, suitabilityScore: 82, estimatedYield: '3-5 tonnes/ha' });
  }
  if (ph >= 5.5 && ph <= 7.0 && temperature >= 21 && temperature <= 27 && rainfall >= 60) {
    crops.push({ crop: 'Maize', confidence: 0.79, suitabilityScore: 79, estimatedYield: '5-8 tonnes/ha' });
  }
  if (ph >= 5.8 && ph <= 6.5 && potassium > 40 && humidity >= 50) {
    crops.push({ crop: 'Cotton', confidence: 0.74, suitabilityScore: 74, estimatedYield: '2-3 tonnes/ha' });
  }
  if (ph >= 6.0 && ph <= 7.5 && nitrogen < 60) {
    crops.push({ crop: 'Chickpea', confidence: 0.71, suitabilityScore: 71, estimatedYield: '1-2 tonnes/ha' });
  }

  if (crops.length === 0) {
    crops.push({ crop: 'Sorghum', confidence: 0.65, suitabilityScore: 65, estimatedYield: '2-4 tonnes/ha' });
  }

  return crops.slice(0, 3).map((c) => ({
    ...c,
    products: getProductRecommendations(c.crop),
  }));
}

function getProductRecommendations(crop) {
  const products = {
    Rice: [
      { name: 'Urea', type: 'Fertilizer', dosage: '120 kg/ha', applicationTiming: 'Basal + 2 splits' },
      { name: 'DAP', type: 'Fertilizer', dosage: '60 kg/ha', applicationTiming: 'At transplanting' },
      { name: 'Chlorpyrifos', type: 'Pesticide', dosage: '2 ml/L water', applicationTiming: 'At pest occurrence' },
    ],
    Wheat: [
      { name: 'NPK 20-20-0', type: 'Fertilizer', dosage: '100 kg/ha', applicationTiming: 'Basal application' },
      { name: 'Carbendazim', type: 'Fungicide', dosage: '1 g/L water', applicationTiming: 'At tillering stage' },
    ],
    Maize: [
      { name: 'NPK 10-26-26', type: 'Fertilizer', dosage: '200 kg/ha', applicationTiming: 'Basal + top dress' },
      { name: 'Atrazine', type: 'Herbicide', dosage: '1.5 kg/ha', applicationTiming: '2-3 days after sowing' },
    ],
    Cotton: [
      { name: 'SSP', type: 'Fertilizer', dosage: '375 kg/ha', applicationTiming: 'Basal application' },
      { name: 'Imidacloprid', type: 'Pesticide', dosage: '0.5 ml/L water', applicationTiming: 'At sucking pest attack' },
    ],
    Chickpea: [
      { name: 'Rhizobium inoculant', type: 'Biofertilizer', dosage: '500 g/ha seed', applicationTiming: 'Seed treatment' },
      { name: 'Mancozeb', type: 'Fungicide', dosage: '2.5 g/L water', applicationTiming: 'Preventive spray' },
    ],
    Sorghum: [
      { name: 'Urea', type: 'Fertilizer', dosage: '80 kg/ha', applicationTiming: 'Split application' },
    ],
  };
  return products[crop] || [];
}

// POST /api/recommend
router.post(
  '/',
  protect,
  [
    body('nitrogen').isFloat({ min: 0, max: 140 }).withMessage('Nitrogen 0-140 kg/ha'),
    body('phosphorus').isFloat({ min: 0, max: 145 }).withMessage('Phosphorus 0-145 kg/ha'),
    body('potassium').isFloat({ min: 0, max: 205 }).withMessage('Potassium 0-205 kg/ha'),
    body('temperature').isFloat({ min: -10, max: 55 }).withMessage('Temperature -10 to 55 °C'),
    body('humidity').isFloat({ min: 0, max: 100 }).withMessage('Humidity 0-100 %'),
    body('ph').isFloat({ min: 0, max: 14 }).withMessage('pH 0-14'),
    body('rainfall').isFloat({ min: 0, max: 500 }).withMessage('Rainfall 0-500 mm'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const inputs = req.body;
      let results;

      // Try ML service first
      try {
        const mlRes = await axios.post(
          `${process.env.ML_SERVICE_URL}/predict`,
          inputs,
          { timeout: 5000 }
        );
        results = mlRes.data.predictions;
      } catch {
        // Fallback to rule-based engine
        console.warn('ML service unavailable, using rule-based engine');
        results = ruleBasedRecommendation(inputs);
      }

      // Save to history
      const recommendation = await Recommendation.create({
        user: req.user._id,
        inputs,
        results,
        notes: req.body.notes || '',
      });

      res.json({ recommendationId: recommendation._id, results });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = router;
