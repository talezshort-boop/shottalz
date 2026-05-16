require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { S3Client, ListObjectsV2Command } = require('@aws-sdk/client-s3');

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function main() {
  const res = await s3.send(new ListObjectsV2Command({ Bucket: process.env.S3_BUCKET_NAME }));
  const items = res.Contents || [];

  if (items.length === 0) {
    console.log('Bucket is empty.');
    return;
  }

  console.log(`\nTotal objects: ${items.length}\n`);
  items.forEach((obj) => {
    const sizeKB = (obj.Size / 1024).toFixed(1);
    const sizeMB = (obj.Size / (1024 * 1024)).toFixed(2);
    const size = obj.Size > 1024 * 1024 ? `${sizeMB} MB` : `${sizeKB} KB`;
    console.log(`  ${obj.Key}  [${size}]  ${obj.LastModified.toISOString().split('T')[0]}`);
  });
}

main().catch(console.error);
