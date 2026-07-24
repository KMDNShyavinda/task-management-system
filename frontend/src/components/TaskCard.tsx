import { Task } from '../types';

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const isOverdue = (task: Task): boolean =>
  task.status !== 'Completed' && new Date(task.due_date) < new Date(new Date().toDateString());

const formatDate = (dateStr: string): string =>
  new Date(dateStr).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

const TaskCard = ({ task, onEdit, onDelete }: Props) => {
  const overdue = isOverdue(task);

  return (
    <div className={`task-card ${overdue ? 'task-card-overdue' : ''}`}>
      <div className="task-card-header">
        <h3 className="task-title">{task.title}</h3>
        <span className={`badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
      </div>

      {task.description && <p className="task-description">{task.description}</p>}

      <div className="task-meta">
        <span className={`badge status-${task.status.replace(/\s/g, '-').toLowerCase()}`}>
          {task.status}
        </span>
        <span className={`task-due ${overdue ? 'task-due-overdue' : ''}`}>
          Due {formatDate(task.due_date)}
          {overdue && ' · Overdue'}
        </span>
      </div>

      <div className="task-actions">
        <button className="btn btn-secondary btn-sm" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
