const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const { protect } = require('../middleware/auth');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are AgriBot, an expert agricultural advisor for OptiCrop. 
Help farmers with:
- Crop selection and rotation advice
- Soil health and fertility management
- Pest and disease identification
- Fertilizer and pesticide recommendations
- Irrigation and water management
- Seasonal farming guidance

Be concise, practical, and use simple language suitable for farmers. 
Always recommend consulting local agricultural extension officers for critical decisions.`;

// POST /api/chat
router.post('/', protect, async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: messages.map(({ role, content }) => ({ role, content })),
    });

    res.json({ reply: response.content[0].text });
  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(500).json({ error: 'AI assistant unavailable. Please try again.' });
  }
});

module.exports = router;
