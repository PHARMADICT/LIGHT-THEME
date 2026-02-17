// init-db.js - Database Initialization Script
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: 'postgres', // Connect to default database first
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function initializeDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Initializing database...');

    // Create database if it doesn't exist
    const dbName = process.env.DB_NAME || 'inventory_db';
    
    const dbExists = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    );

    if (dbExists.rows.length === 0) {
      await client.query(`CREATE DATABASE ${dbName}`);
      console.log(`✅ Database '${dbName}' created`);
    } else {
      console.log(`✅ Database '${dbName}' already exists`);
    }

    client.release();

    // Connect to the inventory database
    const inventoryPool = new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: dbName,
      password: process.env.DB_PASSWORD || 'password',
      port: process.env.DB_PORT || 5432,
    });

    const inventoryClient = await inventoryPool.connect();

    // Create tables
    await inventoryClient.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        api_key VARCHAR(64) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Table "users" created');

    await inventoryClient.query(`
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
    console.log('✅ Table "inventory_items" created');

    // Create indexes
    await inventoryClient.query(`
      CREATE INDEX IF NOT EXISTS idx_barcode ON inventory_items(barcode);
    `);
    await inventoryClient.query(`
      CREATE INDEX IF NOT EXISTS idx_user_id ON inventory_items(user_id);
    `);
    await inventoryClient.query(`
      CREATE INDEX IF NOT EXISTS idx_batch_expiry ON inventory_items(batch, expiry);
    `);
    console.log('✅ Indexes created');

    inventoryClient.release();
    await inventoryPool.end();
    await pool.end();

    console.log('\n✅ Database initialization completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('1. Copy .env.example to .env and configure your settings');
    console.log('2. Run: npm start');
    console.log('3. Test: http://localhost:3000/api/health');

  } catch (error) {
    console.error('❌ Database initialization error:', error);
    process.exit(1);
  }
}

initializeDatabase();
