const express = require('express');
const axios = require('axios');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/weather/:city
router.get('/:city', protect, async (req, res) => {
  try {
    const { city } = req.params;
    const apiKey = process.env.OPENWEATHER_API_KEY;

    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather`,
      {
        params: { q: city, appid: apiKey, units: 'metric' },
        timeout: 8000,
      }
    );

    const { main, weather, wind, rain } = response.data;

    res.json({
      city: response.data.name,
      country: response.data.sys.country,
      temperature: main.temp,
      feelsLike: main.feels_like,
      humidity: main.humidity,
      pressure: main.pressure,
      description: weather[0].description,
      icon: weather[0].icon,
      windSpeed: wind.speed,
      rainfall: rain ? rain['1h'] || 0 : 0,
    });
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'City not found.' });
    }
    res.status(500).json({ error: 'Failed to fetch weather data.' });
  }
});

module.exports = router;
