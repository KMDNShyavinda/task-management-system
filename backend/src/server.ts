import app from './app';
import { testConnection } from './config/db';

const PORT = process.env.PORT || 5000;

const start = async (): Promise<void> => {
  try {
    await testConnection();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
};

start();
