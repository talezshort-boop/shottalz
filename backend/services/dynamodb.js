const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  UpdateCommand,
  DeleteCommand,
  ScanCommand,
  QueryCommand,
} = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const docClient = DynamoDBDocumentClient.from(client);

const VIDEOS_TABLE = process.env.DYNAMODB_VIDEOS_TABLE;
const USERS_TABLE = process.env.DYNAMODB_USERS_TABLE;

// ─── Videos ──────────────────────────────────────────────────────────────────

async function createVideo(video) {
  await docClient.send(new PutCommand({ TableName: VIDEOS_TABLE, Item: video }));
  return video;
}

async function getVideoById(id) {
  const res = await docClient.send(new GetCommand({ TableName: VIDEOS_TABLE, Key: { id } }));
  return res.Item;
}

// Paginated scan — fetches ALL items regardless of table size
async function scanAll(params) {
  const items = [];
  let lastKey;
  do {
    const res = await docClient.send(
      new ScanCommand({ ...params, ExclusiveStartKey: lastKey })
    );
    items.push(...(res.Items || []));
    lastKey = res.LastEvaluatedKey;
  } while (lastKey);
  return items;
}

async function getAllVideos() {
  return scanAll({ TableName: VIDEOS_TABLE });
}

async function getVideosByStatus(status) {
  const res = { Items: await scanAll({
      TableName: VIDEOS_TABLE,
      FilterExpression: '#s = :status',
      ExpressionAttributeNames: { '#s': 'status' },
      ExpressionAttributeValues: { ':status': status },
    })
  };
  return res.Items || [];
}

async function updateVideoStatus(id, status, adminNote = '') {
  const res = await docClient.send(
    new UpdateCommand({
      TableName: VIDEOS_TABLE,
      Key: { id },
      UpdateExpression: 'SET #s = :status, adminNote = :note, updatedAt = :updatedAt',
      ExpressionAttributeNames: { '#s': 'status' },
      ExpressionAttributeValues: {
        ':status': status,
        ':note': adminNote,
        ':updatedAt': new Date().toISOString(),
      },
      ReturnValues: 'ALL_NEW',
    })
  );
  return res.Attributes;
}

async function updateVideo(id, fields) {
  const keys = Object.keys(fields);
  const updateExpr = keys.map((k, i) => `#f${i} = :v${i}`).join(', ');
  const exprNames = Object.fromEntries(keys.map((k, i) => [`#f${i}`, k]));
  const exprValues = Object.fromEntries(keys.map((k, i) => [`:v${i}`, fields[k]]));
  exprValues[':updatedAt'] = new Date().toISOString();

  const res = await docClient.send(
    new UpdateCommand({
      TableName: VIDEOS_TABLE,
      Key: { id },
      UpdateExpression: `SET ${updateExpr}, updatedAt = :updatedAt`,
      ExpressionAttributeNames: exprNames,
      ExpressionAttributeValues: exprValues,
      ReturnValues: 'ALL_NEW',
    })
  );
  return res.Attributes;
}

async function deleteVideo(id) {
  await docClient.send(new DeleteCommand({ TableName: VIDEOS_TABLE, Key: { id } }));
}

// ─── Users ───────────────────────────────────────────────────────────────────

async function createUser(user) {
  await docClient.send(new PutCommand({ TableName: USERS_TABLE, Item: user }));
  return user;
}

async function getUserByEmail(email) {
  const res = await docClient.send(
    new ScanCommand({
      TableName: USERS_TABLE,
      FilterExpression: 'email = :email',
      ExpressionAttributeValues: { ':email': email },
    })
  );
  return res.Items?.[0] || null;
}

async function getUserById(id) {
  const res = await docClient.send(new GetCommand({ TableName: USERS_TABLE, Key: { id } }));
  return res.Item;
}

module.exports = {
  createVideo,
  getVideoById,
  getAllVideos,
  getVideosByStatus,
  updateVideoStatus,
  updateVideo,
  deleteVideo,
  createUser,
  getUserByEmail,
  getUserById,
};
