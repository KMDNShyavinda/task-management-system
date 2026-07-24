import { Request, Response } from 'express';
import { pool } from '../config/db';
import { asyncHandler } from '../middleware/errorHandler';
import { AppError } from '../utils/AppError';
import { validateTaskInput } from '../utils/validators';

const SORT_MAP: Record<string, string> = {
  newest: 'created_at DESC',
  oldest: 'created_at ASC',
  due_date: 'due_date ASC',
};

// GET /api/tasks?search=&status=&priority=&sort=
export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { search, status, priority, sort } = req.query;

  const conditions: string[] = ['user_id = $1'];
  const values: unknown[] = [userId];

  if (search && typeof search === 'string') {
    values.push(`%${search}%`);
    conditions.push(`title ILIKE $${values.length}`);
  }

  if (status && typeof status === 'string') {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  if (priority && typeof priority === 'string') {
    values.push(priority);
    conditions.push(`priority = $${values.length}`);
  }

  const orderBy = SORT_MAP[typeof sort === 'string' ? sort : ''] || SORT_MAP.newest;

  const query = `
    SELECT * FROM tasks
    WHERE ${conditions.join(' AND ')}
    ORDER BY ${orderBy}
  `;

  const result = await pool.query(query, values);
  res.status(200).json({ success: true, data: result.rows });
});

// GET /api/tasks/dashboard  (must be registered before /:id)
export const getDashboardStats = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;

  const result = await pool.query(
    `SELECT
       COUNT(*) AS total,
       COUNT(*) FILTER (WHERE status = 'Pending') AS pending,
       COUNT(*) FILTER (WHERE status = 'In Progress') AS in_progress,
       COUNT(*) FILTER (WHERE status = 'Completed') AS completed,
       COUNT(*) FILTER (WHERE status != 'Completed' AND due_date < CURRENT_DATE) AS overdue
     FROM tasks
     WHERE user_id = $1`,
    [userId]
  );

  const row = result.rows[0];

  res.status(200).json({
    success: true,
    data: {
      total: Number(row.total),
      pending: Number(row.pending),
      inProgress: Number(row.in_progress),
      completed: Number(row.completed),
      overdue: Number(row.overdue),
    },
  });
});

// GET /api/tasks/:id
export const getTaskById = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { id } = req.params;

  const result = await pool.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [
    id,
    userId,
  ]);

  if (result.rows.length === 0) {
    throw new AppError('Task not found.', 404);
  }

  res.status(200).json({ success: true, data: result.rows[0] });
});

// POST /api/tasks
export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { title, description, priority, status, due_date: dueDate } = req.body;

  validateTaskInput(req.body);

  const result = await pool.query(
    `INSERT INTO tasks (user_id, title, description, priority, status, due_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, title.trim(), description?.trim() || null, priority, status, dueDate]
  );

  res.status(201).json({ success: true, data: result.rows[0] });
});

// PUT /api/tasks/:id
export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { id } = req.params;

  const existing = await pool.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [
    id,
    userId,
  ]);
  if (existing.rows.length === 0) {
    throw new AppError('Task not found.', 404);
  }

  validateTaskInput(req.body, { isUpdate: true });

  const current = existing.rows[0];
  const {
    title = current.title,
    description = current.description,
    priority = current.priority,
    status = current.status,
    due_date: dueDate = current.due_date,
  } = req.body;

  const result = await pool.query(
    `UPDATE tasks
     SET title = $1, description = $2, priority = $3, status = $4, due_date = $5, updated_at = NOW()
     WHERE id = $6 AND user_id = $7
     RETURNING *`,
    [title.trim(), description?.trim() || null, priority, status, dueDate, id, userId]
  );

  res.status(200).json({ success: true, data: result.rows[0] });
});

// DELETE /api/tasks/:id
export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { id } = req.params;

  const result = await pool.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id', [
    id,
    userId,
  ]);

  if (result.rows.length === 0) {
    throw new AppError('Task not found.', 404);
  }

  res.status(200).json({ success: true, message: 'Task deleted successfully.' });
});
