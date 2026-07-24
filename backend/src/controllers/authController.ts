import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { pool } from '../config/db';
import { asyncHandler } from '../middleware/errorHandler';
import { AppError } from '../utils/AppError';
import { isValidEmail } from '../utils/validators';
import { User } from '../types';

const generateToken = (user: Pick<User, 'id' | 'email'>): string => {
  const options: SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'],
  };
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET as string, options);
};

// POST /api/auth/login
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !isValidEmail(email)) {
    throw new AppError('A valid email is required.');
  }
  if (!password) {
    throw new AppError('Password is required.');
  }

  const result = await pool.query<User>('SELECT * FROM users WHERE email = $1', [email]);
  const user = result.rows[0];

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    data: {
      token,
      user: { id: user.id, name: user.name, email: user.email },
    },
  });
});

// POST /api/auth/logout
// Stateless JWT: logout is handled client-side by discarding the token.
// This endpoint exists so the frontend has a consistent API to call.
export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const result = await pool.query<User>(
    'SELECT id, name, email FROM users WHERE id = $1',
    [req.user?.id]
  );
  const user = result.rows[0];
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  res.status(200).json({ success: true, data: user });
});
