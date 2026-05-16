/**
 * Seed script — imports all existing S3 videos into DynamoDB
 * Run once: node scripts/seedFromS3.js
 * Safe to re-run — skips already seeded videos
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { S3Client, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { v4: uuid } = require('uuid');
const db = require('../services/dynamodb');
const { getCloudFrontUrl } = require('../services/s3');

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Auto-detect category from series name
const detectCategory = (seriesName) => {
  const name = seriesName.toLowerCase();
  if (name.includes('romance') || name.includes('love') || name.includes('swayamvaram')) return 'Romance';
  if (name.includes('johnny') || name.includes('comedy')) return 'Comedy';
  if (name.includes('thriller') || name.includes('horror')) return 'Thriller';
  return 'Drama';
};

// Extract episode number from filename
const extractEpisodeNum = (filename) => {
  const match = filename.match(/episode[-_](\d+)/i);
  if (match) return parseInt(match[1], 10);
  if (filename.toLowerCase().includes('trailer')) return 0;
  return 999; // put unknown at end
};

async function listAllObjects() {
  const all = [];
  let token;
  do {
    const res = await s3.send(new ListObjectsV2Command({
      Bucket: process.env.S3_BUCKET_NAME,
      ContinuationToken: token,
    }));
    all.push(...(res.Contents || []));
    token = res.IsTruncated ? res.NextContinuationToken : null;
  } while (token);
  return all;
}

async function main() {
  console.log('Fetching all S3 objects...');
  const objects = await listAllObjects();
  console.log(`Total S3 objects: ${objects.length}`);

  // Only process video files
  const videos = objects.filter(o =>
    o.Key.endsWith('.mp4') || o.Key.endsWith('.mov') || o.Key.endsWith('.avi')
  );
  console.log(`Video files: ${videos.length}`);

  // Group by series (folder name before first '/')
  const seriesMap = {};
  for (const obj of videos) {
    const parts = obj.Key.split('/');
    if (parts.length < 2) continue; // skip root-level files
    const seriesName = parts[0].trim();
    if (!seriesMap[seriesName]) seriesMap[seriesName] = [];
    seriesMap[seriesName].push(obj);
  }

  const seriesList = Object.keys(seriesMap);
  console.log(`\nFound ${seriesList.length} series:\n`);
  seriesList.forEach(s => console.log(`  ${s} (${seriesMap[s].length} episodes)`));

  // Fetch existing video keys to avoid duplicates
  console.log('\nFetching existing DynamoDB records...');
  const existing = await db.getAllVideos();
  const existingKeys = new Set(existing.map(v => v.videoKey));
  console.log(`Existing records: ${existing.length}`);

  let created = 0;
  let skipped = 0;

  for (const seriesName of seriesList) {
    const episodes = seriesMap[seriesName];
    // Sort by episode number
    episodes.sort((a, b) => {
      const aNum = extractEpisodeNum(a.Key.split('/').pop());
      const bNum = extractEpisodeNum(b.Key.split('/').pop());
      return aNum - bNum;
    });

    const category = detectCategory(seriesName);
    const seriesId = seriesName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    for (let i = 0; i < episodes.length; i++) {
      const obj = episodes[i];
      const videoKey = obj.Key;

      if (existingKeys.has(videoKey)) {
        skipped++;
        continue;
      }

      const filename = videoKey.split('/').pop();
      const episodeNum = extractEpisodeNum(filename);
      const isTrailer = filename.toLowerCase().includes('trailer');
      const episodeTitle = isTrailer
        ? `${seriesName} - Trailer`
        : `${seriesName} - Episode ${episodeNum === 999 ? i + 1 : episodeNum}`;

      // Look for thumbnail: SeriesName/thumbnails/thumb.jpg
      const thumbnailKey = `${seriesName}/thumbnails/thumb.jpg`;
      const thumbnailUrl = getCloudFrontUrl(thumbnailKey);

      const record = {
        id: uuid(),
        seriesName,
        seriesId,
        episodeNumber: episodeNum === 999 ? i + 1 : episodeNum,
        isTrailer,
        title: seriesName,
        episodeTitle,
        description: `Watch ${episodeTitle} on ShortTalez`,
        category,
        genre: 'Telugu Short Film',
        videoKey,
        thumbnailKey,
        videoUrl: getCloudFrontUrl(videoKey),
        thumbnailUrl,
        isOriginal: true,
        status: 'approved',
        uploadedBy: 'seed-script',
        uploaderEmail: 'admin@shorttalez.com',
        adminNote: 'Seeded from S3',
        episodes: episodes.length,
        createdAt: obj.LastModified?.toISOString() || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await db.createVideo(record);
      created++;
      process.stdout.write(`\r  Seeding: ${created} created, ${skipped} skipped...`);
    }
  }

  console.log(`\n\nDone! Created: ${created}, Skipped: ${skipped}`);
}

main().catch(console.error);
