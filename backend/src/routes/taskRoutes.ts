import { Router } from 'express';
import {
  getTasks,
  getDashboardStats,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/taskController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

// NOTE: /dashboard must be declared before the /:id route, otherwise
// Express will try to match "dashboard" as a task id.
router.get('/dashboard', getDashboardStats);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', createTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
