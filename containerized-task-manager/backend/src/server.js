require("dotenv").config();
const app = require("./app");
const { connectDB } = require("./config/database");
const logger = require("./config/logger");

const PORT = process.env.PORT || 4000;

async function start() {
  try {
    await connectDB();
    logger.info("✅ Database connection established");

    const server = app.listen(PORT, () => {
      logger.info(`🚀 API server running on port ${PORT} [${process.env.NODE_ENV}]`);
    });

    // Graceful shutdown
    const shutdown = (signal) => {
      logger.info(`${signal} received — shutting down gracefully`);
      server.close(() => {
        logger.info("HTTP server closed");
        process.exit(0);
      });
      setTimeout(() => {
        logger.error("Forced shutdown after timeout");
        process.exit(1);
      }, 10000);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT",  () => shutdown("SIGINT"));
  } catch (err) {
    logger.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
