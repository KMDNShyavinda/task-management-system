import { FormEvent, useEffect, useState } from 'react';
import { Task, TaskFormValues } from '../types';

interface Props {
  initialTask: Task | null;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  onClose: () => void;
}

const emptyForm: TaskFormValues = {
  title: '',
  description: '',
  priority: '',
  status: 'Pending',
  due_date: '',
};

const todayISO = (): string => new Date().toISOString().split('T')[0];

const TaskForm = ({ initialTask, onSubmit, onClose }: Props) => {
  const [values, setValues] = useState<TaskFormValues>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof TaskFormValues, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (initialTask) {
      setValues({
        title: initialTask.title,
        description: initialTask.description || '',
        priority: initialTask.priority,
        status: initialTask.status,
        due_date: initialTask.due_date.split('T')[0],
      });
    } else {
      setValues(emptyForm);
    }
  }, [initialTask]);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof TaskFormValues, string>> = {};

    if (!values.title.trim()) {
      nextErrors.title = 'Title is required.';
    } else if (values.title.trim().length > 200) {
      nextErrors.title = 'Title must be 200 characters or fewer.';
    }

    if (!values.priority) {
      nextErrors.priority = 'Priority is required.';
    }

    if (!values.status) {
      nextErrors.status = 'Status is required.';
    }

    if (!values.due_date) {
      nextErrors.due_date = 'Due date is required.';
    } else if (values.due_date < todayISO()) {
      nextErrors.due_date = 'Due date cannot be earlier than today.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save task.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2>{initialTask ? 'Edit Task' : 'New Task'}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="task-form" noValidate>
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              type="text"
              className={`input ${errors.title ? 'input-error' : ''}`}
              value={values.title}
              onChange={(e) => setValues({ ...values, title: e.target.value })}
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              className="input textarea"
              rows={3}
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="priority">Priority *</label>
              <select
                id="priority"
                className={`input ${errors.priority ? 'input-error' : ''}`}
                value={values.priority}
                onChange={(e) =>
                  setValues({ ...values, priority: e.target.value as TaskFormValues['priority'] })
                }
              >
                <option value="">Select priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              {errors.priority && <span className="form-error">{errors.priority}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="status">Status *</label>
              <select
                id="status"
                className={`input ${errors.status ? 'input-error' : ''}`}
                value={values.status}
                onChange={(e) =>
                  setValues({ ...values, status: e.target.value as TaskFormValues['status'] })
                }
              >
                <option value="">Select status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              {errors.status && <span className="form-error">{errors.status}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="due_date">Due Date *</label>
            <input
              id="due_date"
              type="date"
              min={todayISO()}
              className={`input ${errors.due_date ? 'input-error' : ''}`}
              value={values.due_date}
              onChange={(e) => setValues({ ...values, due_date: e.target.value })}
            />
            {errors.due_date && <span className="form-error">{errors.due_date}</span>}
          </div>

          {submitError && <div className="form-banner-error">{submitError}</div>}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
