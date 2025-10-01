const { Pool } = require('pg');

const pool = new Pool({
    user: 'nemnem',
    host: 'localhost',
    database: 'flowdb',
    password: '1234',
    port: 5432,
});

module.exports = pool;