const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

const STATIONS = {
  radioroks: 'roks4songs',
  hitfm:     'hit3songs',
  kissfm:    'kiss3songs',
  melodia:   'melodia3songs',
  nashe:     'nasheradio3songs'
};

async function getTrack(endpoint) {
  const res = await fetch(`https://o.tavr.media/${endpoint}`, {
    headers: {
      'Origin':  'https://play.tavr.media',
      'Referer': 'https://play.tavr.media/',
      'User-Agent': 'Mozilla/5.0'
    }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = JSON.parse(await res.text());
  const current = Array.isArray(data) ? data[0] : data;
  if (!current) throw new Error('No data');
  return {
    artist: current.singer || current.artist || '',
    title:  current.song   || current.title  || ''
  };
}

async function handle(stationKey, res) {
  const endpoint = STATIONS[stationKey];
  if (!endpoint) return res.status(404).json({ error: 'Not found' });
  try {
    const track = await getTrack(endpoint);
    res.json({ song: track });
  } catch (e) {
    console.error(`Error [${stationKey}]:`, e.message);
    res.json({ song: { artist: '', title: 'Невідомо' } });
  }
}

app.get('/api/radioroks', (req, res) => handle('radioroks', res));
app.get('/api/hitfm',    (req, res) => handle('hitfm', res));
app.get('/api/kissfm',   (req, res) => handle('kissfm', res));
app.get('/api/melodia',  (req, res) => handle('melodia', res));
app.get('/api/nashe',    (req, res) => handle('nashe', res));

app.listen(3000, () => console.log('Server running on http://localhost:3000'));