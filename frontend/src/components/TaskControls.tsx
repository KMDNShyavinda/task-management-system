import { ChangeEvent } from 'react';

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  priority: string;
  onPriorityChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
  onNewTask: () => void;
}

const TaskControls = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  sort,
  onSortChange,
  onNewTask,
}: Props) => {
  return (
    <div className="task-controls">
      <input
        type="text"
        placeholder="Search tasks by title..."
        value={search}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onSearchChange(e.target.value)}
        className="input search-input"
        aria-label="Search tasks by title"
      />

      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className="input select"
        aria-label="Filter by status"
      >
        <option value="">All Statuses</option>
        <option value="Pending">Pending</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
      </select>

      <select
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value)}
        className="input select"
        aria-label="Filter by priority"
      >
        <option value="">All Priorities</option>
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        className="input select"
        aria-label="Sort tasks"
      >
        <option value="newest">Newest Created</option>
        <option value="oldest">Oldest Created</option>
        <option value="due_date">Due Date</option>
      </select>

      <button className="btn btn-primary" onClick={onNewTask}>
        + New Task
      </button>
    </div>
  );
};

export default TaskControls;
