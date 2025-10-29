const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'dropbox',
  password: 'postgres',
  port: 5432,
});

module.exports = pool;
