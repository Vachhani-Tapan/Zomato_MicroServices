require('dotenv').config();

const express = require('express')
const cors = require('cors');
const { connectDB } = require('./src/config/db');

const authRoutes = require('./src/routes/authRoutes');

const { connectRabbitMQ } = require("./src/rabbitmq/connection");
const startConsumer = require("./src/rabbitmq/consumer");

const app = express();

app.use(cors());

app.use(express.json());

app.get('/health', (req, res) => {
    res.json({
        service: "driver-service",

        status: "OK"
    })
})

app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5003;

const startServer = async () => {
    try {
        await connectDB();
        await connectRabbitMQ();

        startConsumer();

        app.listen(PORT, () => {
            console.log("Driver Service running on", PORT);
        });

        app.listen(PORT, () => {
            console.log("Server running successfully on", PORT)
        })
    }
    catch (error) {
        console.error(
            "Failed to start service:",
            error.message
        );

        process.exit(1);
    }
}

startServer();