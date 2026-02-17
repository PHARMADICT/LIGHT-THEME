// server.js - Backend API Server
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// PostgreSQL Connection Pool
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'inventory_db',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

// Test Database Connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Database connection error:', err.stack);
  } else {
    console.log('✅ Database connected successfully');
    release();
  }
});

// Initialize Database Tables
async function initializeDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        api_key VARCHAR(64) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS inventory_items (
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
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_barcode ON inventory_items(barcode);
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_user_id ON inventory_items(user_id);
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_batch_expiry ON inventory_items(batch, expiry);
    `);

    console.log('✅ Database tables initialized');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  } finally {
    client.release();
  }
}

initializeDatabase();

// ==================== API ROUTES ====================

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// ==================== USER MANAGEMENT ====================

// Register/Create User with API Key
app.post('/api/users/register', async (req, res) => {
  const { username, email } = req.body;

  if (!username || !email) {
    return res.status(400).json({ error: 'Username and email are required' });
  }

  try {
    // Generate API Key
    const crypto = require('crypto');
    const apiKey = crypto.randomBytes(32).toString('hex');

    const result = await pool.query(
      `INSERT INTO users (username, email, api_key) 
       VALUES ($1, $2, $3) 
       RETURNING id, username, email, api_key, created_at`,
      [username, email, apiKey]
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: result.rows[0]
    });
  } catch (error) {
    if (error.code === '23505') { // Unique violation
      res.status(409).json({ error: 'Username or email already exists' });
    } else {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// Get User by API Key
app.get('/api/users/me', async (req, res) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({ error: 'API key required' });
  }

  try {
    const result = await pool.query(
      'SELECT id, username, email, created_at FROM users WHERE api_key = $1',
      [apiKey]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid API key' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================== INVENTORY ITEMS ====================

// Middleware to verify API key and get user
async function authenticateUser(req, res, next) {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({ error: 'API key required' });
  }

  try {
    const result = await pool.query(
      'SELECT id, username, email FROM users WHERE api_key = $1',
      [apiKey]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid API key' });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Get All Items for User
app.get('/api/items', authenticateUser, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM inventory_items 
       WHERE user_id = $1 
       ORDER BY timestamp DESC`,
      [req.user.id]
    );

    res.json({ items: result.rows });
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get Single Item
app.get('/api/items/:id', authenticateUser, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM inventory_items WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ item: result.rows[0] });
  } catch (error) {
    console.error('Get item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add Item (with auto-merge logic)
app.post('/api/items', authenticateUser, async (req, res) => {
  const {
    rms,
    description,
    barcode,
    quantity,
    expiry,
    batch,
    location_no,
    location_name
  } = req.body;

  if (!description || !barcode) {
    return res.status(400).json({ error: 'Description and barcode are required' });
  }

  try {
    // Check for existing item with same barcode, batch, and expiry
    const existingResult = await pool.query(
      `SELECT * FROM inventory_items 
       WHERE user_id = $1 AND barcode = $2 AND batch = $3 AND expiry = $4`,
      [req.user.id, barcode, batch || null, expiry || null]
    );

    let item;
    let merged = false;

    if (existingResult.rows.length > 0) {
      // Merge: Update quantity
      const existingItem = existingResult.rows[0];
      const newQuantity = existingItem.quantity + (quantity || 1);

      const updateResult = await pool.query(
        `UPDATE inventory_items 
         SET quantity = $1, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $2 
         RETURNING *`,
        [newQuantity, existingItem.id]
      );

      item = updateResult.rows[0];
      merged = true;
    } else {
      // Add new item
      const insertResult = await pool.query(
        `INSERT INTO inventory_items 
         (user_id, rms, description, barcode, quantity, expiry, batch, location_no, location_name) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
         RETURNING *`,
        [
          req.user.id,
          rms || null,
          description,
          barcode,
          quantity || 1,
          expiry || null,
          batch || null,
          location_no || null,
          location_name || null
        ]
      );

      item = insertResult.rows[0];
    }

    res.status(201).json({
      message: merged ? 'Item merged successfully' : 'Item added successfully',
      merged,
      item
    });
  } catch (error) {
    console.error('Add item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update Item
app.put('/api/items/:id', authenticateUser, async (req, res) => {
  const {
    rms,
    description,
    barcode,
    quantity,
    expiry,
    batch,
    location_no,
    location_name
  } = req.body;

  try {
    const result = await pool.query(
      `UPDATE inventory_items 
       SET rms = COALESCE($1, rms),
           description = COALESCE($2, description),
           barcode = COALESCE($3, barcode),
           quantity = COALESCE($4, quantity),
           expiry = COALESCE($5, expiry),
           batch = COALESCE($6, batch),
           location_no = COALESCE($7, location_no),
           location_name = COALESCE($8, location_name),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9 AND user_id = $10
       RETURNING *`,
      [
        rms,
        description,
        barcode,
        quantity,
        expiry,
        batch,
        location_no,
        location_name,
        req.params.id,
        req.user.id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({
      message: 'Item updated successfully',
      item: result.rows[0]
    });
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete Item
app.delete('/api/items/:id', authenticateUser, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM inventory_items WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete All Items
app.delete('/api/items', authenticateUser, async (req, res) => {
  try {
    await pool.query('DELETE FROM inventory_items WHERE user_id = $1', [req.user.id]);
    res.json({ message: 'All items deleted successfully' });
  } catch (error) {
    console.error('Delete all items error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ==================== BULK SYNC ====================

// Sync Items (bulk upload from local IndexedDB)
app.post('/api/items/sync', authenticateUser, async (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items)) {
    return res.status(400).json({ error: 'Items array is required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const results = {
      added: 0,
      merged: 0,
      errors: []
    };

    for (const item of items) {
      try {
        // Check for existing item
        const existingResult = await client.query(
          `SELECT * FROM inventory_items 
           WHERE user_id = $1 AND barcode = $2 AND batch = $3 AND expiry = $4`,
          [req.user.id, item.barcode, item.batch || null, item.expiry || null]
        );

        if (existingResult.rows.length > 0) {
          // Merge
          const existingItem = existingResult.rows[0];
          const newQuantity = existingItem.quantity + (item.quantity || 1);

          await client.query(
            `UPDATE inventory_items 
             SET quantity = $1, updated_at = CURRENT_TIMESTAMP 
             WHERE id = $2`,
            [newQuantity, existingItem.id]
          );

          results.merged++;
        } else {
          // Add new
          await client.query(
            `INSERT INTO inventory_items 
             (user_id, rms, description, barcode, quantity, expiry, batch, location_no, location_name) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
              req.user.id,
              item.rms || null,
              item.description,
              item.barcode,
              item.quantity || 1,
              item.expiry || null,
              item.batch || null,
              item.location_no || null,
              item.location_name || null
            ]
          );

          results.added++;
        }
      } catch (itemError) {
        results.errors.push({
          item: item.barcode,
          error: itemError.message
        });
      }
    }

    await client.query('COMMIT');

    res.json({
      message: 'Sync completed',
      results
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Sync error:', error);
    res.status(500).json({ error: 'Sync failed' });
  } finally {
    client.release();
  }
});

// Export Items as CSV
app.get('/api/items/export/csv', authenticateUser, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT rms, description, barcode, quantity, expiry, batch, location_no, location_name 
       FROM inventory_items 
       WHERE user_id = $1 
       ORDER BY timestamp DESC`,
      [req.user.id]
    );

    const headers = ['RMS', 'DESCRIPTION', 'BARCODE', 'QNTY', 'EXPIRY', 'BATCH', 'LOCATION NO', 'LOCATION NAME'];
    const rows = result.rows.map(item => [
      item.rms || '',
      item.description,
      item.barcode,
      item.quantity,
      item.expiry ? item.expiry.toISOString().split('T')[0] : '',
      item.batch || '',
      item.location_no || '',
      item.location_name || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="inventory_${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csvContent);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: 'Export failed' });
  }
});

// ==================== STATISTICS ====================

app.get('/api/stats', authenticateUser, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
         COUNT(*) as total_items,
         SUM(quantity) as total_quantity,
         COUNT(DISTINCT barcode) as unique_products
       FROM inventory_items 
       WHERE user_id = $1`,
      [req.user.id]
    );

    res.json({ stats: result.rows[0] });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API Documentation: http://localhost:${PORT}/api/health`);
});

// Graceful Shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing server...');
  await pool.end();
  process.exit(0);
});
