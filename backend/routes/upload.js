const router = require('express').Router();
const { getUploadPresignedUrl, getCloudFrontUrl } = require('../services/s3');
const { requireAuth } = require('../middleware/auth');

// POST /api/upload/presign
// seriesName  e.g. "Accidental Model"
// episodeNumber e.g. 1  → stored as episode-01.mp4
// videoContentType  e.g. "video/mp4"
// thumbnailContentType e.g. "image/jpeg"  (optional)
router.post('/presign', requireAuth, async (req, res) => {
  try {
    const {
      seriesName,
      episodeNumber,
      videoContentType = 'video/mp4',
      thumbnailContentType = 'image/jpeg',
      includeThumbnail = false,
    } = req.body;

    if (!seriesName) return res.status(400).json({ error: 'seriesName is required' });
    if (!episodeNumber) return res.status(400).json({ error: 'episodeNumber is required' });

    // Match existing S3 naming: "Accidental Model/episode-01.mp4"
    const epNum = String(episodeNumber).padStart(2, '0');
    const videoKey = `${seriesName}/episode-${epNum}.mp4`;
    const thumbnailKey = `${seriesName}/thumbnails/thumb.jpg`;

    const presignPromises = [getUploadPresignedUrl(videoKey, videoContentType)];
    if (includeThumbnail) {
      presignPromises.push(getUploadPresignedUrl(thumbnailKey, thumbnailContentType));
    }

    const [videoUploadUrl, thumbnailUploadUrl] = await Promise.all(presignPromises);

    res.json({
      videoKey,
      thumbnailKey: includeThumbnail ? thumbnailKey : null,
      videoUploadUrl,
      thumbnailUploadUrl: includeThumbnail ? thumbnailUploadUrl : null,
      videoCloudFrontUrl: getCloudFrontUrl(videoKey),
      thumbnailCloudFrontUrl: includeThumbnail ? getCloudFrontUrl(thumbnailKey) : null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate upload URLs' });
  }
});

// POST /api/upload/thumbnail-presign  — presign just for a series thumbnail
router.post('/thumbnail-presign', requireAuth, async (req, res) => {
  try {
    const { seriesName, thumbnailContentType = 'image/jpeg' } = req.body;
    if (!seriesName) return res.status(400).json({ error: 'seriesName is required' });
    const thumbnailKey = `${seriesName}/thumbnails/thumb.jpg`;
    const url = await getUploadPresignedUrl(thumbnailKey, thumbnailContentType);
    res.json({
      thumbnailKey,
      thumbnailUploadUrl: url,
      thumbnailCloudFrontUrl: getCloudFrontUrl(thumbnailKey),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate thumbnail URL' });
  }
});

module.exports = router;
