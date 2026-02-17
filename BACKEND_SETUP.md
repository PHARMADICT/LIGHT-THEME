# 🗄️ Backend Setup Guide

Complete guide to set up the PostgreSQL database and Node.js API server for cloud sync functionality.

## 📋 Prerequisites

### Required Software
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **npm** (comes with Node.js)

## 🚀 Quick Setup (Local Development)

### Step 1: Install PostgreSQL

#### Windows
```bash
# Download installer from postgresql.org
# During installation, remember your password!
# Default port: 5432
```

#### macOS
```bash
brew install postgresql@15
brew services start postgresql@15
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Step 2: Prepare Backend Files

```bash
# Create project directory
mkdir inventory-backend
cd inventory-backend

# Copy these files into the directory:
# - server.js
# - package.json
# - init-db.js
# - .env.example
```

### Step 3: Install Dependencies

```bash
npm install
```

This installs:
- `express` - Web framework
- `pg` - PostgreSQL client
- `cors` - Enable cross-origin requests
- `dotenv` - Environment variables

### Step 4: Configure Environment

```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env file
nano .env  # or use any text editor
```

**Example .env configuration:**
```env
# Server Configuration
PORT=3000

# Database Configuration
DB_USER=postgres
DB_HOST=localhost
DB_NAME=inventory_db
DB_PASSWORD=your_password_here  # ← Change this!
DB_PORT=5432
```

### Step 5: Initialize Database

```bash
npm run init-db
```

This creates:
- `inventory_db` database
- `users` table
- `inventory_items` table
- Indexes for performance

**Expected output:**
```
🔄 Initializing database...
✅ Database 'inventory_db' created
✅ Table "users" created
✅ Table "inventory_items" created
✅ Indexes created

✅ Database initialization completed successfully!
```

### Step 6: Start Server

```bash
npm start

# For development with auto-reload:
npm run dev
```

**Expected output:**
```
✅ Database connected successfully
✅ Database tables initialized
🚀 Server running on http://localhost:3000
📊 API Documentation: http://localhost:3000/api/health
```

### Step 7: Test API

```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Expected response:
# {"status":"ok","message":"Server is running"}
```

## 📱 Frontend Configuration

### Update Frontend Settings

1. Open `inventory-scanner.html` in browser
2. Enable "Cloud Sync" toggle
3. Configure settings:
   - **API Base URL**: `http://localhost:3000`
   - **API Key**: (get from registration)

### Register Account

1. Click "🔑 Register New Account"
2. Enter username and email
3. Save the API key shown (you'll need it!)

### Test Connection

1. Enter your API key
2. Click "🔌 Test Connection"
3. Should show: `✅ Connected as [username]`

## 🔐 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  api_key VARCHAR(64) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Inventory Items Table
```sql
CREATE TABLE inventory_items (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  rms VARCHAR(100),
  description TEXT NOT NULL,
  barcode VARCHAR(255) NOT NULL,
  quantity INTEGER DEFAULT 1,
  expiry DATE,
  batch VARCHAR(255),
  location_no VARCHAR(100),
  location_name VARCHAR(255),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  synced BOOLEAN DEFAULT FALSE
);
```

## 🌐 API Endpoints

### User Management

#### Register User
```http
POST /api/users/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com"
}

Response: {
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "api_key": "abc123...",
    "created_at": "2025-02-17T..."
  }
}
```

#### Get User Info
```http
GET /api/users/me
X-API-Key: your_api_key_here

Response: {
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "created_at": "2025-02-17T..."
  }
}
```

### Inventory Management

#### Get All Items
```http
GET /api/items
X-API-Key: your_api_key_here

Response: {
  "items": [
    {
      "id": 1,
      "rms": "30762",
      "description": "Product ABC",
      "barcode": "01234567890123",
      "quantity": 10,
      "expiry": "2025-12-31",
      "batch": "LOT123",
      "location_no": "30762",
      "location_name": "BOOTS OASIS",
      "timestamp": "2025-02-17T..."
    }
  ]
}
```

#### Add Item (with auto-merge)
```http
POST /api/items
X-API-Key: your_api_key_here
Content-Type: application/json

{
  "rms": "30762",
  "description": "Product ABC",
  "barcode": "01234567890123",
  "quantity": 5,
  "expiry": "2025-12-31",
  "batch": "LOT123",
  "location_no": "30762",
  "location_name": "BOOTS OASIS"
}

Response: {
  "message": "Item added successfully",
  "merged": false,
  "item": {...}
}
```

#### Update Item
```http
PUT /api/items/:id
X-API-Key: your_api_key_here
Content-Type: application/json

{
  "quantity": 15
}
```

#### Delete Item
```http
DELETE /api/items/:id
X-API-Key: your_api_key_here

Response: {
  "message": "Item deleted successfully"
}
```

#### Bulk Sync
```http
POST /api/items/sync
X-API-Key: your_api_key_here
Content-Type: application/json

{
  "items": [
    {
      "rms": "30762",
      "description": "Product ABC",
      "barcode": "01234567890123",
      "quantity": 5,
      "expiry": "2025-12-31",
      "batch": "LOT123"
    }
  ]
}

Response: {
  "message": "Sync completed",
  "results": {
    "added": 5,
    "merged": 2,
    "errors": []
  }
}
```

#### Export CSV
```http
GET /api/items/export/csv
X-API-Key: your_api_key_here

Response: CSV file download
```

#### Get Statistics
```http
GET /api/stats
X-API-Key: your_api_key_here

Response: {
  "stats": {
    "total_items": 25,
    "total_quantity": 150,
    "unique_products": 20
  }
}
```

## 🚀 Deployment Options

### Option 1: Heroku (Free Tier Available)

```bash
# Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create inventory-api

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini

# Deploy
git init
git add .
git commit -m "Initial commit"
git push heroku main

# Set environment variables
heroku config:set NODE_ENV=production

# Open app
heroku open
```

### Option 2: Railway (Recommended)

1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub"
3. Connect your repository
4. Add PostgreSQL database
5. Set environment variables
6. Deploy!

**Auto-configured:**
- Database URL
- Port
- SSL

### Option 3: DigitalOcean App Platform

1. Go to [digitalocean.com](https://www.digitalocean.com/products/app-platform)
2. Create new app
3. Connect GitHub repo
4. Add PostgreSQL database
5. Configure environment variables
6. Deploy

### Option 4: VPS (Full Control)

```bash
# On Ubuntu/Debian VPS

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Clone your code
git clone your-repo-url
cd inventory-backend

# Install dependencies
npm install

# Configure .env
nano .env

# Run with PM2 (process manager)
npm install -g pm2
pm2 start server.js
pm2 save
pm2 startup

# Setup nginx reverse proxy
sudo apt install nginx
# Configure nginx to proxy to localhost:3000

# Get SSL certificate
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 🔒 Security Best Practices

### Production Checklist

- [ ] Use strong database password
- [ ] Enable HTTPS (SSL/TLS)
- [ ] Set up firewall (only allow necessary ports)
- [ ] Use environment variables (never commit .env)
- [ ] Implement rate limiting
- [ ] Enable CORS only for your domain
- [ ] Regular database backups
- [ ] Monitor server logs
- [ ] Keep dependencies updated

### Environment Variables in Production

```env
PORT=3000
NODE_ENV=production

DB_USER=prod_user
DB_HOST=your-db-host.com
DB_NAME=inventory_prod
DB_PASSWORD=very_secure_password_here
DB_PORT=5432

# Optional: SSL for database
DB_SSL=true
```

## 📊 Database Backup

### Manual Backup
```bash
# Backup
pg_dump -U postgres -h localhost inventory_db > backup.sql

# Restore
psql -U postgres -h localhost inventory_db < backup.sql
```

### Automated Backups (Cron)
```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * pg_dump -U postgres inventory_db > /backups/inventory_$(date +\%Y\%m\%d).sql
```

## 🐛 Troubleshooting

### Database Connection Errors

**Error**: `database "inventory_db" does not exist`
```bash
# Solution: Run initialization
npm run init-db
```

**Error**: `password authentication failed`
```bash
# Solution: Check .env file, verify password
# Reset PostgreSQL password if needed:
sudo -u postgres psql
ALTER USER postgres PASSWORD 'new_password';
```

**Error**: `ECONNREFUSED`
```bash
# Solution: Check if PostgreSQL is running
sudo systemctl status postgresql

# Start if not running
sudo systemctl start postgresql
```

### Port Already in Use

**Error**: `EADDRINUSE`
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use different port in .env
PORT=3001
```

### API Key Not Working

**Check**:
1. Verify API key in database
2. Ensure X-API-Key header is set
3. Check for whitespace/typos
4. Re-register if needed

## 📈 Monitoring

### View Logs
```bash
# Development
# Logs show in terminal

# Production (PM2)
pm2 logs

# Production (systemd)
sudo journalctl -u inventory-api -f
```

### Database Queries
```sql
-- Count users
SELECT COUNT(*) FROM users;

-- Count items
SELECT COUNT(*) FROM inventory_items;

-- View recent items
SELECT * FROM inventory_items ORDER BY timestamp DESC LIMIT 10;

-- Items by user
SELECT u.username, COUNT(i.id) as item_count
FROM users u
LEFT JOIN inventory_items i ON u.id = i.user_id
GROUP BY u.username;
```

## 🎯 Next Steps

1. ✅ Set up database
2. ✅ Start API server
3. ✅ Register account
4. ✅ Get API key
5. ✅ Configure frontend
6. ✅ Test sync
7. 🚀 Deploy to production
8. 📱 Use on multiple devices!

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [API Security Checklist](https://github.com/shieldfy/API-Security-Checklist)

---

**Need Help?**
- Check server logs
- Verify .env configuration
- Test with curl/Postman
- Check PostgreSQL status
