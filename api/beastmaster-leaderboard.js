const DREAMLO_BASE = 'http://dreamlo.com/lb';

module.exports = async function handler(req, res) {
  const key = process.env.BEASTMASTER_DREAMLO_KEY;
  if (!key) return res.status(503).json({ error: 'Beastmaster leaderboard is not configured' });

  const { action } = req.query;
  let url;
  if (action === 'get' && req.method === 'GET') {
    url = `${DREAMLO_BASE}/${key}/json`;
  } else if (action === 'add' && req.method === 'GET') {
    const { player, score, athleteId, country, round } = req.query;
    const points = Number(score);
    const name = String(player || '').replace(/[|/\\]/g, '').trim().slice(0, 20);
    if (!name || !Number.isSafeInteger(points) || points < 0 ||
        !/^\d+$/.test(String(athleteId)) || !/^[A-Z]{3}$/.test(String(country)) ||
        !/^\d+$/.test(String(round))) {
      return res.status(400).json({ error: 'Invalid score entry' });
    }
    const runId = `${Date.now()}${Math.random().toString(36).slice(2, 8)}`;
    const details = encodeURIComponent(`${name}|${athleteId}|${country}|${round}`);
    url = `${DREAMLO_BASE}/${key}/add/${runId}/${points}/0/${details}`;
  } else {
    return res.status(400).json({ error: 'Unsupported leaderboard action' });
  }

  try {
    const response = await fetch(url);
    if (!response.ok) return res.status(502).json({ error: 'Scoreboard service failed' });
    const body = await response.text();
    if (action === 'get') {
      res.setHeader('Content-Type', 'application/json');
      return res.status(200).send(body);
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(502).json({ error: 'Scoreboard service unavailable' });
  }
};
