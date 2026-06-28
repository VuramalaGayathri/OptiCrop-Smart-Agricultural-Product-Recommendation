const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    inputs: {
      nitrogen: { type: Number, required: true },
      phosphorus: { type: Number, required: true },
      potassium: { type: Number, required: true },
      temperature: { type: Number, required: true },
      humidity: { type: Number, required: true },
      ph: { type: Number, required: true },
      rainfall: { type: Number, required: true },
    },
    results: [
      {
        crop: String,
        confidence: Number,
        suitabilityScore: Number,
        estimatedYield: String,
        products: [
          {
            name: String,
            type: String,
            dosage: String,
            applicationTiming: String,
          },
        ],
      },
    ],
    weatherData: {
      city: String,
      temperature: Number,
      humidity: Number,
      description: String,
    },
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recommendation', recommendationSchema);
