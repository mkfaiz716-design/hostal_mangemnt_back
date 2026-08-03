const app = require('./app');
const sequelize = require('./config/db');
const env = require('./config/env');

// Load all models + associations before sync
require('./models');

const start = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL connected successfully');

    // No migration files exist, so sync models in all environments
    // to ensure tables are created on a fresh database.
    await sequelize.sync({ alter: env.nodeEnv === 'development' });
    console.log('✅ Models synchronized');

    const startServer = (port, attempt = 1) => {
      const normalizedPort = Number(port);

      if (!Number.isInteger(normalizedPort) || normalizedPort <= 0 || normalizedPort > 65535) {
        console.error(`❌ Invalid port: ${port}`);
        process.exit(1);
      }

      const server = app.listen(normalizedPort, () => {
        console.log(`🚀 Server running on port ${normalizedPort}`);
        console.log(`📍 Environment: ${env.nodeEnv}`);
        console.log(`🔗 API: http://localhost:${normalizedPort}/api`);
      });

      server.on('error', (error) => {
        if (error.code === 'EADDRINUSE') {
          const nextPort = normalizedPort + 1;
          if (attempt <= 5) {
            console.warn(`⚠️ Port ${normalizedPort} is busy. Trying ${nextPort}...`);
            server.close(() => startServer(nextPort, attempt + 1));
          } else {
            console.error(`❌ Unable to start server after ${attempt} attempts.`);
            process.exit(1);
          }
        } else {
          console.error('❌ Failed to start server:', error);
          process.exit(1);
        }
      });
    };

    startServer(env.port);
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

start();
