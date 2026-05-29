const express = require('express');
const dotenv = require('dotenv');
dotenv.config();

const db = require('./db');
const { fetchProfile } = require('./github');

const app = express();
app.use(express.json());

app.post('/analyze/:username', async (req, res) => {
  const username = req.params.username;
  try {
    const profile = await fetchProfile(username);
    const stored = await db.upsertProfile(profile);
    res.json({ success: true, profile: stored });
  } catch (err) {
    console.error(err?.response?.data || err.message || err);
    if (err.response && err.response.status === 404) {
      return res.status(404).json({ success: false, error: 'GitHub user not found' });
    }
    res.status(500).json({ success: false, error: 'Failed to analyze profile' });
  }
});

app.get('/profiles', async (req, res) => {
  try {
    const rows = await db.getAllProfiles();
    res.json({ success: true, profiles: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to fetch profiles' });
  }
});

app.get('/profiles/:login', async (req, res) => {
  const login = req.params.login;
  try {
    const row = await db.getProfileByLogin(login);
    if (!row) return res.status(404).json({ success: false, error: 'Profile not found' });
    res.json({ success: true, profile: row });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to fetch profile' });
  }
});

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await db.init();
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start:', err);
    process.exit(1);
  }
}

start();
