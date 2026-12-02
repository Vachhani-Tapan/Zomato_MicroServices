const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken')
const { pool } = require('../config/db');

const register = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            password,
            vehicle_type,
            vehicle_number,
            is_available
        } = req.body;

        if (
            !name ||
            !email ||
            !phone ||
            !password ||
            !vehicle_type ||
            !vehicle_number
        ) {
            return res.status(400).json({
                message: "All required driver fields must be provided"
            });
        }

        const existingDriver = await pool.query(
            `SELECT id FROM drivers WHERE email = $1`,
            [email]
        );

        if (existingDriver.rows.length > 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `
            INSERT INTO drivers
            (
                name,
                email,
                phone,
                password,
                vehicle_type,
                vehicle_number,
                is_available
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING id, name, email, created_at
            `,
            [
                name,
                email,
                phone,
                hashedPassword,
                vehicle_type,
                vehicle_number,
                is_available ?? false
            ]
        );

        return res.status(201).json({
            message: "Driver registered successfully",
            driver: result.rows[0]
        });

    } catch (err) {
        console.error("Driver registration error:", err.message);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const result = await pool.query(
            `
                SELECT * FROM drivers
                WHERE email = $1
            `,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
            message: "Driver login successful",
            token,
            driver: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                vehicle_type: user.vehicle_type,
                vehicle_number: user.vehicle_number
            }
        });

    } catch (error) {
        console.error("Driver login error:", error.message);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    register,
    login
};