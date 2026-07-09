require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Image generation endpoint using Pollinations API
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, count = 1, size = '1/1' } = req.body;

    if (!prompt || prompt.trim().length === 0) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const encodedPrompt = encodeURIComponent(prompt);
    const imageUrls = [];

    // Generate images using Pollinations
    for (let i = 0; i < count; i++) {
      const seed = Date.now() + i;
      // Use the direct image URL
      const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&seed=${seed}&nologo=true`;
      
      // Fetch the image on the server
      try {
        const response = await fetch(url);
        const buffer = await response.buffer();
        const base64 = buffer.toString('base64');
        const dataUrl = `data:image/png;base64,${base64}`;
        imageUrls.push(dataUrl);
      } catch (fetchError) {
        console.error(`Failed to fetch image ${i + 1}:`, fetchError.message);
        // Fallback: use the URL directly
        imageUrls.push(url);
      }
    }

    console.log(`Generated ${imageUrls.length} image(s) for prompt: "${prompt}"`);

    res.json({
      success: true,
      images: imageUrls,
      total: imageUrls.length,
      requested: count
    });

  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate images'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server running with Pollinations API' });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});