require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const cron = require('node-cron');
const { MongoClient } = require('mongodb');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const MONGO_URI = process.env.MONGO_URI || '';
let analyticsColl = null;
if (MONGO_URI) {
  MongoClient.connect(MONGO_URI).then(client => {
    const db = client.db(process.env.MONGO_DB || 'souldb');
    analyticsColl = db.collection('analytics');
    console.log('Connected to MongoDB for analytics');
  }).catch(err => console.warn('Mongo connect failed', err));
}

async function logEvent(name, payload = {}) {
  if (!analyticsColl) return;
  try { await analyticsColl.insertOne({ _id: uuidv4(), name, payload, ts: new Date() }); }
  catch (e) { console.warn('analytics log fail', e); }
}

app.post('/api/generateScript', async (req, res) => {
  const { idea, format = 'reel', tone = 'gentle', length = 30 } = req.body;
  if (!idea) return res.status(400).json({ error: 'Missing idea' });
  await logEvent('generate_script_request', { idea, format, tone, length });

  try {
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    if (!OPENAI_API_KEY) {
      const script = `(Voiceover) \"${idea}. You deserve better. Begin choosing yourself today.\"`;
      const storyboard = [
        { time: '0-7s', shot: 'Close-up', text: 'Sincere statement + soft piano' },
        { time: '7-20s', shot: 'Medium', text: 'Quick tips: 1) breathe, 2) boundary, 3) choose yourself' },
        { time: '20-30s', shot: 'Wide', text: 'Closing affirmation and CTA to download the journal' }
      ];
      const hashtags = '#selflove #healing #soulbyisra';
      const thumbnailPrompt = 'soft warm portrait, pastel background, text overlay: \"Choose Yourself\"';
      await logEvent('generate_script_fallback', { idea });
      return res.json({ script, storyboard, hashtags, thumbnailPrompt });
    }

    const prompt = `Create a ${length}s ${format} script and 3-shot storyboard for this idea: ${idea}. Tone: ${tone}. Output JSON with keys: script (string), storyboard (array of {time, shot, text}), hashtags (string), thumbnailPrompt (string)`;

    const openaiResp = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a helpful assistant that writes short social media scripts and concise storyboards.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 800
      },
      { headers: { Authorization: `Bearer ${OPENAI_API_KEY}` } }
    );

    const text = openaiResp.data.choices?.[0]?.message?.content || openaiResp.data?.choices?.[0]?.text || '';
    let parsed = null;
    try { parsed = JSON.parse(text); } catch (e) {
      parsed = { script: text.slice(0, 2000), storyboard: [], hashtags: '#healing', thumbnailPrompt: idea };
    }

    await logEvent('generate_script_success', { idea });
    return res.json(parsed);

  } catch (err) {
    console.error('generateScript err', err?.message || err);
    await logEvent('generate_script_error', { err: String(err) });
    return res.status(500).json({ error: 'Failed to generate script' });
  }
});

app.post('/api/generateAssets', async (req, res) => {
  const { script, storyboard, thumbnailPrompt, format = 'reel', length = 30 } = req.body;
  if (!script) return res.status(400).json({ error: 'Missing script' });
  await logEvent('generate_assets_request', { length });
  try {
    let ttsUrl = null;
    const generatedImages = [];
    if (process.env.OPENAI_API_KEY) {
      generatedImages.push('https://example.com/image1.jpg');
      generatedImages.push('https://example.com/image2.jpg');
      generatedImages.push('https://example.com/image3.jpg');
    }
    await logEvent('generate_assets_success', { ttsUrl, images: generatedImages.length });
    return res.json({ zipUrl: process.env.SAMPLE_ZIP_URL || '', previewUrl: process.env.SAMPLE_PREVIEW_URL || '', ttsUrl, images: generatedImages });
  } catch (err) {
    console.error('generateAssets err', err?.message || err);
    await logEvent('generate_assets_error', { err: String(err) });
    return res.status(500).json({ error: 'Failed to generate assets' });
  }
});

app.get('/api/analytics/recent', async (req, res) => {
  if (!analyticsColl) return res.json({ data: [] });
  const items = await analyticsColl.find().sort({ ts: -1 }).limit(50).toArray();
  return res.json({ data: items });
});

cron.schedule('0 2 * * *', async () => {
  console.log('Running nightly job at 02:00 — placeholder');
  await logEvent('cron_nightly', {});
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));
