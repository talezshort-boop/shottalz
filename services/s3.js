const { S3Client, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { PutObjectCommand } = require('@aws-sdk/client-s3');

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET = process.env.S3_BUCKET_NAME;
const CLOUDFRONT = process.env.CLOUDFRONT_URL;

// Generate a presigned URL so clients can upload directly to S3
async function getUploadPresignedUrl(key, contentType, expiresIn = 3600) {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });
  const url = await getSignedUrl(s3, command, { expiresIn });
  return url;
}

// Generate presigned URL for private viewing (fallback, normally use CloudFront)
async function getViewPresignedUrl(key, expiresIn = 3600) {
  const command = new GetObjectCommand({ Bucket: BUCKET, Key: key });
  return getSignedUrl(s3, command, { expiresIn });
}

// Build a CloudFront URL from an S3 key (encode each path segment)
function getCloudFrontUrl(key) {
  const encoded = key.split('/').map(seg => encodeURIComponent(seg)).join('/');
  return `${CLOUDFRONT}/${encoded}`;
}

// Delete an object from S3
async function deleteObject(key) {
  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}

module.exports = {
  getUploadPresignedUrl,
  getViewPresignedUrl,
  getCloudFrontUrl,
  deleteObject,
};
