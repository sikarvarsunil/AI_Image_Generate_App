const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// health
app.get('/api/health', (req, res) => {
    res.json({ ok: true, env: process.env.NODE_ENV || 'development' });
});

app.post('/api/generate', async (req, res) => {
    try {
        const { prompt } = req.body || {};
        if (!prompt || typeof prompt !== 'string' || prompt.trim().length < 3) {
            return res.status(400).send('prompt is required');
        }

        const image = await openai.images.generate({
            model: 'gpt-image-1',
            prompt,
            size: '1024x1024'
        });

        const b64 = image.data && image.data[0] && image.data[0].b64_json;
        if (!b64) {
            return res.status(502).send('Failed to generate image');
        }

        const dataUrl = `data:image/png;base64,${b64}`;
        res.json({ image_data_url: dataUrl });
    } catch (err) {
        const message = (err && err.response && err.response.data && err.response.data.error && err.response.data.error.message) || err && err.message || 'Unknown error';
        res.status(500).send(message);
    }
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, '../dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
    });
}

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`API server listening on http://localhost:${PORT}`);
});


