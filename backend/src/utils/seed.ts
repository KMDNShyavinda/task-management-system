// Seeds the default admin user required by the assessment brief.
// Run with: npm run seed
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { pool } from '../config/db';

dotenv.config();

const seed = async (): Promise<void> => {
  const email = 'admin@test.com';
  const plainPassword = '123456';
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);

  if (existing.rows.length > 0) {
    console.log('ℹ️  Admin user already exists, skipping.');
  } else {
    await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3)',
      ['Admin User', email, hashedPassword]
    );
    console.log('✅ Admin user created: admin@test.com / 123456');
  }

  await pool.end();
};

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
