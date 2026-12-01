const { Pool } = require('pg');
const connectionOptions = process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
    };
const pool = new Pool({ ...connectionOptions, connectionTimeoutMillis: 10000 });
pool.on('error', (error) => {
    console.error('Unexpected PostgreSQL pool error:', error.message);
});
module.exports = {
    query: (text, params) => pool.query(text, params),
    connect: () => pool.connect(),
    pool,
};
