const amqp = require("amqplib");

let channel;

const QUEUE = "delivery_driver_queue";

const connectRabbitMQ = async () => {
    try {

        const connection = await amqp.connect(
            process.env.RABBITMQ_URL
        );

        channel = await connection.createChannel();

        await channel.assertExchange(
            "zomato_events",
            "topic",
            { durable: true }
        );

        await channel.assertQueue(
            QUEUE,
            { durable: true }
        );

        await channel.bindQueue(
            QUEUE,
            "zomato_events",
            "restaurant.order_accepted"
        );

        console.log("Driver Service connected to RabbitMQ");

    } catch (error) {

        console.error(
            "RabbitMQ connection failed:",
            error.message
        );

        throw error;
    }
};

const getChannel = () => {
    return channel;
};

module.exports = {
    connectRabbitMQ,
    getChannel,
    QUEUE
};
