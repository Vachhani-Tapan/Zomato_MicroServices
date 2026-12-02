require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

const connectDB = async () => {
    try {
        await pool.query("SELECT NOW()");

        console.log("PostgreSQL connected");

        await createTables();

    } catch (error) {
        console.error(
            "PostgreSQL connection failed:",
            error.message
        );

        process.exit(1);
    }
};

const createTables = async () => {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS drivers (
                id SERIAL PRIMARY KEY,
                
                name VARCHAR(100) NOT NULL,
                
                email VARCHAR(100) UNIQUE NOT NULL,

                phone VARCHAR(10) UNIQUE NOT NULL,

                password VARCHAR(25) NOT NULL,
                
                vehicle_type VARCHAR(25) NOT NULL,

                vehicle_number VARCHAR(25) UNIQUE NOT NULL,

                is_available BOOLEAN DEFAULT FALSE,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `)

        console.log("PostgreSQL tables created")
};

module.exports = {
    pool,
    connectDB
}