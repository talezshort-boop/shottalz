/**
 * Migration: re-encode all DynamoDB videoUrl / thumbnailUrl values
 * so CloudFront URLs with spaces/Telugu characters work correctly.
 *
 * Run once: node scripts/fixVideoUrls.js
 * Safe to re-run — skips records that are already encoded.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const db = require('../services/dynamodb');

const CLOUDFRONT = process.env.CLOUDFRONT_URL; // e.g. https://d3lkknc56maay8.cloudfront.net

function encodeCloudFrontUrl(url) {
  if (!url || !url.startsWith(CLOUDFRONT)) return url;
  // Strip the base, encode each path segment, re-attach base
  const path = url.slice(CLOUDFRONT.length + 1); // remove leading slash too
  const encoded = path.split('/').map(seg => encodeURIComponent(seg)).join('/');
  return `${CLOUDFRONT}/${encoded}`;
}

function needsEncoding(url) {
  if (!url) return false;
  // If the URL contains a raw space or non-ASCII char it needs encoding
  return /[ \u0080-\uFFFF]/.test(url);
}

async function main() {
  console.log('Fetching all DynamoDB video records...');
  const videos = await db.getAllVideos();
  console.log(`Total records: ${videos.length}`);

  let fixed = 0;
  let skipped = 0;

  for (const v of videos) {
    const newVideoUrl     = encodeCloudFrontUrl(v.videoUrl);
    const newThumbnailUrl = encodeCloudFrontUrl(v.thumbnailUrl);

    const videoChanged     = newVideoUrl     !== v.videoUrl;
    const thumbnailChanged = newThumbnailUrl !== v.thumbnailUrl;

    if (!videoChanged && !thumbnailChanged) {
      skipped++;
      continue;
    }

    const updates = {};
    if (videoChanged)     updates.videoUrl     = newVideoUrl;
    if (thumbnailChanged) updates.thumbnailUrl  = newThumbnailUrl;

    await db.updateVideo(v.id, updates);
    fixed++;
    process.stdout.write(`\r  Fixed: ${fixed}, Skipped: ${skipped}...`);
  }

  console.log(`\n\nDone! Fixed: ${fixed}, Skipped: ${skipped}`);
}

main().catch(console.error);
