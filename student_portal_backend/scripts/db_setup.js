const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  multipleStatements: true // Allow running multi-statement SQL files
};

async function setupDatabase() {
  console.log('Connecting to MySQL at', config.host + ':' + config.port);
  let connection;
  try {
    connection = await mysql.createConnection(config);
    console.log('Connected to MySQL. Setting up database...');

    // 1. Read and execute schema
    const schemaPath = path.join(__dirname, '../sql/schema.sql');
    console.log('Reading schema from:', schemaPath);
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await connection.query(schemaSql);
    console.log('Schema created successfully.');

    // 2. Read and execute seed
    const seedPath = path.join(__dirname, '../sql/seed.sql');
    console.log('Reading seed data from:', seedPath);
    const seedSql = fs.readFileSync(seedPath, 'utf8');
    await connection.query(seedSql);
    console.log('Seed data inserted successfully.');

    console.log('Database setup complete!');
  } catch (error) {
    console.error('Error setting up database:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupDatabase();
