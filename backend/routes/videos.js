const router = require('express').Router();
const { v4: uuid } = require('uuid');
const db = require('../services/dynamodb');
const { deleteObject, getCloudFrontUrl } = require('../services/s3');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// ─── Public ───────────────────────────────────────────────────────────────────

// GET /api/videos  - fetch all approved videos (used by React Native app)
router.get('/', async (req, res) => {
  try {
    const videos = await db.getVideosByStatus('approved');
    videos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(videos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/videos/series/:seriesName  - all episodes for a series (for SeriesDetailScreen)
router.get('/series/:seriesName', async (req, res) => {
  try {
    const seriesName = decodeURIComponent(req.params.seriesName);
    const lower = seriesName.toLowerCase();

    // Extract canonical series name from a title like "Series Name - Episode 1"
    function titleToSeriesSlug(title) {
      if (!title) return '';
      const m = title.match(/^(.+?)\s*[-–]\s*(Episode|Ep\.?\s*\d|Trailer)/i);
      const name = m ? m[1].trim() : title;
      return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    }

    const all = await db.getVideosByStatus('approved');
    const episodes = all
      .filter(v =>
        v.seriesName === seriesName ||
        v.seriesId === seriesName ||
        v.seriesName?.toLowerCase() === lower ||
        v.seriesId?.toLowerCase() === lower ||
        v.title?.toLowerCase() === lower ||
        v.title?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') === lower ||
        titleToSeriesSlug(v.title) === lower
      )
      .sort((a, b) => (a.episodeNumber || 0) - (b.episodeNumber || 0));
    res.json(episodes);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/videos/discover/all  - all approved episodes for discover feed (mixed)
router.get('/discover/all', async (req, res) => {
  try {
    const videos = await db.getVideosByStatus('approved');
    // Shuffle for variety
    for (let i = videos.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [videos[i], videos[j]] = [videos[j], videos[i]];
    }
    res.json(videos);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/videos/:id  - get single video
router.get('/:id', async (req, res) => {
  try {
    const video = await db.getVideoById(req.params.id);
    if (!video) return res.status(404).json({ error: 'Video not found' });
    res.json(video);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── Business User ────────────────────────────────────────────────────────────

// POST /api/videos/submit  - business user submits a video for approval
router.post('/submit', requireAuth, async (req, res) => {
  try {
    const {
      title, description, category, genre,
      videoKey, thumbnailKey, videoCloudFrontUrl, thumbnailCloudFrontUrl,
      episodes,
    } = req.body;

    if (!title || !videoKey) {
      return res.status(400).json({ error: 'title and videoKey are required' });
    }

    const video = {
      id: uuid(),
      title,
      description: description || '',
      category: category || 'General',
      genre: genre || '',
      episodes: episodes || 1,
      videoKey,
      thumbnailKey: thumbnailKey || '',
      videoUrl: videoCloudFrontUrl || getCloudFrontUrl(videoKey),
      thumbnailUrl: thumbnailCloudFrontUrl || '',
      status: 'pending',
      uploadedBy: req.user.id,
      uploaderEmail: req.user.email,
      adminNote: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.createVideo(video);
    res.status(201).json({ message: 'Video submitted for approval', id: video.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/videos/my/uploads  - business user sees their own uploads
router.get('/my/uploads', requireAuth, async (req, res) => {
  try {
    const all = await db.getAllVideos();
    const mine = all.filter((v) => v.uploadedBy === req.user.id);
    mine.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(mine);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── Admin Only ───────────────────────────────────────────────────────────────

// GET /api/videos/admin/all  - admin sees ALL videos
router.get('/admin/all', requireAdmin, async (req, res) => {
  try {
    const { status } = req.query;
    const videos = status ? await db.getVideosByStatus(status) : await db.getAllVideos();
    videos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(videos);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/videos/admin/add  - admin adds a video directly (auto-approved)
router.post('/admin/add', requireAdmin, async (req, res) => {
  try {
    const {
      title, description, category, genre,
      videoKey, thumbnailKey, videoCloudFrontUrl, thumbnailCloudFrontUrl,
      episodes, isOriginal, seriesName, episodeNumber,
    } = req.body;

    if (!videoKey) {
      return res.status(400).json({ error: 'videoKey is required' });
    }

    const resolvedSeriesName = seriesName?.trim() || title?.trim() || 'Unknown';
    const resolvedSeriesId = resolvedSeriesName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const resolvedEpisodeTitle = title || `${resolvedSeriesName} - Episode ${episodeNumber || 1}`;

    const video = {
      id: uuid(),
      seriesName: resolvedSeriesName,
      seriesId: resolvedSeriesId,
      episodeNumber: episodeNumber || 1,
      title: resolvedSeriesName,
      episodeTitle: resolvedEpisodeTitle,
      description: description || '',
      category: category || 'General',
      genre: genre || '',
      episodes: episodes || 1,
      isOriginal: isOriginal || false,
      videoKey,
      thumbnailKey: thumbnailKey || '',
      videoUrl: videoCloudFrontUrl || getCloudFrontUrl(videoKey),
      thumbnailUrl: thumbnailCloudFrontUrl || '',
      status: 'approved',
      uploadedBy: req.user.id,
      uploaderEmail: req.user.email,
      adminNote: 'Added directly by admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.createVideo(video);
    res.status(201).json({ message: 'Video added successfully', video });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/videos/admin/:id/approve
router.patch('/admin/:id/approve', requireAdmin, async (req, res) => {
  try {
    const { adminNote } = req.body;
    const video = await db.updateVideoStatus(req.params.id, 'approved', adminNote || 'Approved');
    res.json({ message: 'Video approved', video });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/videos/admin/:id/reject
router.patch('/admin/:id/reject', requireAdmin, async (req, res) => {
  try {
    const { adminNote } = req.body;
    const video = await db.updateVideoStatus(req.params.id, 'rejected', adminNote || 'Rejected');
    res.json({ message: 'Video rejected', video });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/videos/admin/:id  - admin edits video metadata
router.patch('/admin/:id', requireAdmin, async (req, res) => {
  try {
    const allowed = ['title', 'seriesName', 'episodeNumber', 'description', 'category', 'genre', 'episodes', 'isOriginal'];
    const fields = Object.fromEntries(
      Object.entries(req.body).filter(([k]) => allowed.includes(k))
    );
    if (Object.keys(fields).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }
    const video = await db.updateVideo(req.params.id, fields);
    res.json({ message: 'Video updated', video });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/videos/admin/series/:seriesName/thumbnail — update thumbnail for all episodes in a series
router.patch('/admin/series/:seriesName/thumbnail', requireAdmin, async (req, res) => {
  try {
    const seriesName = decodeURIComponent(req.params.seriesName);
    const { thumbnailUrl } = req.body;
    if (!thumbnailUrl) return res.status(400).json({ error: 'thumbnailUrl is required' });
    const all = await db.getAllVideos();
    const series = all.filter(v => (v.seriesName || v.title) === seriesName);
    await Promise.all(series.map(v => db.updateVideo(v.id, { thumbnailUrl })));
    res.json({ message: `Updated ${series.length} episodes`, count: series.length });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/videos/admin/:id
router.delete('/admin/:id', requireAdmin, async (req, res) => {
  try {
    const video = await db.getVideoById(req.params.id);
    if (!video) return res.status(404).json({ error: 'Video not found' });

    // Delete from S3
    if (video.videoKey) await deleteObject(video.videoKey).catch(() => {});
    if (video.thumbnailKey) await deleteObject(video.thumbnailKey).catch(() => {});

    await db.deleteVideo(req.params.id);
    res.json({ message: 'Video deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/videos/admin/stats
router.get('/admin/stats', requireAdmin, async (req, res) => {
  try {
    const all = await db.getAllVideos();
    const stats = {
      total: all.length,
      approved: all.filter((v) => v.status === 'approved').length,
      pending: all.filter((v) => v.status === 'pending').length,
      rejected: all.filter((v) => v.status === 'rejected').length,
    };
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
