require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { DynamoDBClient, CreateTableCommand, DescribeTableCommand } = require('@aws-sdk/client-dynamodb');
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');
const db = require('../services/dynamodb');

const client = new DynamoDBClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function tableExists(name) {
  try {
    await client.send(new DescribeTableCommand({ TableName: name }));
    return true;
  } catch {
    return false;
  }
}

async function createTable(params) {
  try {
    await client.send(new CreateTableCommand(params));
    console.log(`Created table: ${params.TableName}`);
    // Wait for table to become active
    await new Promise((r) => setTimeout(r, 5000));
  } catch (err) {
    console.error(`Failed to create table ${params.TableName}:`, err.message);
  }
}

async function main() {
  console.log('Setting up ShortTalez backend...\n');

  // 1. Create Videos table
  if (!(await tableExists(process.env.DYNAMODB_VIDEOS_TABLE))) {
    await createTable({
      TableName: process.env.DYNAMODB_VIDEOS_TABLE,
      KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
      AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
      BillingMode: 'PAY_PER_REQUEST',
    });
  } else {
    console.log(`Table already exists: ${process.env.DYNAMODB_VIDEOS_TABLE}`);
  }

  // 2. Create Users table
  if (!(await tableExists(process.env.DYNAMODB_USERS_TABLE))) {
    await createTable({
      TableName: process.env.DYNAMODB_USERS_TABLE,
      KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
      AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
      BillingMode: 'PAY_PER_REQUEST',
    });
  } else {
    console.log(`Table already exists: ${process.env.DYNAMODB_USERS_TABLE}`);
  }

  // 3. Create admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@shorttalez.com';
  const existing = await db.getUserByEmail(adminEmail);
  if (existing) {
    console.log(`Admin user already exists: ${adminEmail}`);
  } else {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 12);
    await db.createUser({
      id: uuid(),
      email: adminEmail,
      passwordHash,
      role: 'admin',
      createdAt: new Date().toISOString(),
    });
    console.log(`Admin user created: ${adminEmail}`);
  }

  console.log('\nSetup complete!');
}

main().catch(console.error);
