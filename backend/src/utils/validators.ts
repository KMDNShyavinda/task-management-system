import { AppError } from './AppError';

const VALID_PRIORITIES = ['Low', 'Medium', 'High'];
const VALID_STATUSES = ['Pending', 'In Progress', 'Completed'];

interface TaskInput {
  title?: unknown;
  description?: unknown;
  priority?: unknown;
  status?: unknown;
  due_date?: unknown;
}

// Strips time component so "today" comparisons are date-only.
const startOfToday = (): Date => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
};

export const validateTaskInput = (
  input: TaskInput,
  { isUpdate = false }: { isUpdate?: boolean } = {}
): void => {
  const { title, priority, status, due_date: dueDate } = input;

  if (!isUpdate || title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      throw new AppError('Title is required.');
    }
    if (title.trim().length > 200) {
      throw new AppError('Title must be 200 characters or fewer.');
    }
  }

  if (!isUpdate || priority !== undefined) {
    if (typeof priority !== 'string' || !VALID_PRIORITIES.includes(priority)) {
      throw new AppError(`Priority is required and must be one of: ${VALID_PRIORITIES.join(', ')}.`);
    }
  }

  if (!isUpdate || status !== undefined) {
    if (typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
      throw new AppError(`Status is required and must be one of: ${VALID_STATUSES.join(', ')}.`);
    }
  }

  if (!isUpdate || dueDate !== undefined) {
    if (typeof dueDate !== 'string' || Number.isNaN(Date.parse(dueDate))) {
      throw new AppError('Due date is required and must be a valid date.');
    }
    const parsed = new Date(dueDate);
    parsed.setHours(0, 0, 0, 0);
    if (parsed < startOfToday()) {
      throw new AppError('Due date cannot be earlier than today.');
    }
  }
};

export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
