const router = require('express').Router();
const db = require('../services/dynamodb');

// Extract a canonical series name from a video record
function canonicalSeriesName(v) {
  if (v.seriesName) return v.seriesName;
  // Handle "Series Name - Episode 1" / "Series Name - Trailer" style titles
  if (v.title) {
    const m = v.title.match(/^(.+?)\s*[-–]\s*(Episode|Ep\.?\s*\d|Trailer)/i);
    if (m) return m[1].trim();
  }
  return v.title || 'Unknown';
}

// Helper — group episodes into series-level cards
function groupIntoSeries(videos) {
  const map = {};
  for (const v of videos) {
    const key = canonicalSeriesName(v);
    if (!map[key]) {
      map[key] = {
        id: v.seriesId || key.toLowerCase().replace(/\s+/g, '-'),
        seriesName: key,
        title: v.title || key,
        thumbnailUrl: v.thumbnailUrl || '',
        videoUrl: v.videoUrl || '',
        category: v.category || 'Drama',
        genre: v.genre || '',
        isOriginal: v.isOriginal || false,
        episodeCount: 0,
        firstEpisodeId: v.id,
        createdAt: v.createdAt,
      };
    }
    map[key].episodeCount++;
    // Use the lowest episode number's videoUrl as the "play" URL
    const existing = map[key];
    if (!existing.videoUrl || (v.episodeNumber && v.episodeNumber <= 1)) {
      existing.videoUrl = v.videoUrl;
      existing.firstEpisodeId = v.id;
      if (v.thumbnailUrl) existing.thumbnailUrl = v.thumbnailUrl;
    }
    // Keep earliest createdAt for trending sort
    if (v.createdAt < existing.createdAt) existing.createdAt = v.createdAt;
  }
  return Object.values(map);
}

// GET /api/catalog  — organized content for the home screen
router.get('/', async (req, res) => {
  try {
    const approved = await db.getVideosByStatus('approved');
    if (!approved.length) return res.json({ hero: [], top10: [], trending: [], sections: [] });

    // Sort newest first
    approved.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const series = groupIntoSeries(approved);

    // Shuffle helper
    const shuffle = (arr) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };

    // Hero — originals first, then others, max 6
    const originals = series.filter(s => s.isOriginal);
    const hero = shuffle(originals.length >= 4 ? originals : series).slice(0, 6);

    // Top 10 — series with most episodes
    const top10 = [...series]
      .sort((a, b) => b.episodeCount - a.episodeCount)
      .slice(0, 10);

    // Trending — most recently added, max 10
    const trending = [...series]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    // Group sections by category
    const categoryMap = {};
    for (const s of series) {
      const cat = s.category || 'Drama';
      if (!categoryMap[cat]) categoryMap[cat] = [];
      categoryMap[cat].push(s);
    }

    const sectionTitles = {
      Romance:  'Love Affairs',
      Drama:    'Top Drama Series',
      Comedy:   'Laugh Out Loud',
      Thriller: 'Edge of Your Seat',
      Action:   'Action Packed',
      Horror:   'Horror & Suspense',
      Family:   'Family Watch',
      General:  'Popular Series',
    };

    const sections = Object.entries(categoryMap)
      .filter(([, items]) => items.length > 0)
      .map(([cat, items]) => ({
        id: cat.toLowerCase(),
        title: sectionTitles[cat] || cat,
        items: items.slice(0, 15),
      }));

    res.json({ hero, top10, trending, sections });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
