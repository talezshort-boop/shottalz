# MongoDB Connection Troubleshooting

## Common Error: "bad auth : authentication failed"

This error typically occurs due to one of these issues:

### 1. IP Address Not Whitelisted (Most Common)

MongoDB Atlas requires you to whitelist IP addresses that can access your database.

**Solution:**
1. Go to [MongoDB Atlas Dashboard](https://cloud.mongodb.com/)
2. Click on your cluster
3. Go to **Network Access** (left sidebar)
4. Click **Add IP Address**
5. For development, you can add:
   - `0.0.0.0/0` - Allows access from anywhere (⚠️ Only for development!)
   - Or your specific IP address
6. Click **Confirm**

**To find your IP address:**
- Visit: https://whatismyipaddress.com/
- Copy your IPv4 address
- Add it to MongoDB Atlas Network Access

### 2. Wrong Username or Password

Double-check your credentials:
- Username: `talezshort_db_user`
- Password: `rDvsbxefz1HF4uR0`

**If password is wrong:**
1. Go to MongoDB Atlas Dashboard
2. Click **Database Access** (left sidebar)
3. Find your user
4. Click **Edit** and reset the password
5. Update the password in `server.js`

### 3. Database User Permissions

Make sure your database user has proper permissions:

1. Go to **Database Access** in MongoDB Atlas
2. Find your user: `talezshort_db_user`
3. Click **Edit**
4. Under **Database User Privileges**, ensure:
   - **Built-in Role**: `readWrite` (or `readWriteAnyDatabase` for admin)
   - **Database**: `shorttalez` (or leave blank for all databases)

### 4. Connection String Format

The connection string should be:
```
mongodb+srv://username:password@cluster.mongodb.net/database?options
```

Make sure:
- No spaces in the connection string
- Password is URL-encoded if it contains special characters
- Database name is correct

### 5. Test Connection

You can test the connection using MongoDB Compass:
1. Download [MongoDB Compass](https://www.mongodb.com/products/compass)
2. Use the connection string:
   ```
   mongodb+srv://talezshort_db_user:rDvsbxefz1HF4uR0@cluster0.nexvefr.mongodb.net/shorttalez
   ```
3. If it connects, the issue is with the Node.js code
4. If it doesn't connect, the issue is with MongoDB Atlas settings

### Quick Fix Checklist

- [ ] IP address whitelisted in MongoDB Atlas Network Access
- [ ] Username and password are correct
- [ ] Database user has `readWrite` permissions
- [ ] Connection string format is correct
- [ ] Database name exists (will be created automatically if it doesn't)

### Still Having Issues?

1. Check MongoDB Atlas logs for more details
2. Try connecting with MongoDB Compass first
3. Verify your cluster is running (not paused)
4. Check if you're using the correct cluster URL
