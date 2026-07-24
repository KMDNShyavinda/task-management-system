import { useCallback, useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import DashboardStats from '../components/DashboardStats';
import TaskControls from '../components/TaskControls';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';
import ConfirmDialog from '../components/ConfirmDialog';
import { api, getErrorMessage } from '../services/api';
import { DashboardStats as Stats, Task, TaskFormValues } from '../types';

const DashboardPage = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('newest');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const { data } = await api.get('/tasks/dashboard');
      setStats(data.data);
    } catch {
      // Non-fatal: dashboard cards just show placeholders.
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    setTasksLoading(true);
    setLoadError('');
    try {
      const params: Record<string, string> = { sort };
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (priority) params.priority = priority;

      const { data } = await api.get('/tasks', { params });
      setTasks(data.data);
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setTasksLoading(false);
    }
  }, [search, status, priority, sort]);

  // Debounce search so the list doesn't refetch on every keystroke.
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchTasks();
    }, 350);
    return () => clearTimeout(timeout);
  }, [fetchTasks]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const refreshAll = () => {
    fetchTasks();
    fetchStats();
  };

  const handleNewTask = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (values: TaskFormValues) => {
    const payload = {
      title: values.title.trim(),
      description: values.description.trim() || null,
      priority: values.priority,
      status: values.status,
      due_date: values.due_date,
    };

    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      setIsFormOpen(false);
      setEditingTask(null);
      refreshAll();
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTask) return;
    setIsDeleting(true);
    try {
      await api.delete(`/tasks/${deletingTask.id}`);
      setDeletingTask(null);
      refreshAll();
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="page">
      <Navbar />
      <main className="page-content">
        <section className="section">
          <h1 className="section-title">Dashboard</h1>
          <DashboardStats stats={stats} isLoading={statsLoading} />
        </section>

        <section className="section">
          <h2 className="section-title">My Tasks</h2>
          <TaskControls
            search={search}
            onSearchChange={setSearch}
            status={status}
            onStatusChange={setStatus}
            priority={priority}
            onPriorityChange={setPriority}
            sort={sort}
            onSortChange={setSort}
            onNewTask={handleNewTask}
          />

          {loadError && <div className="form-banner-error">{loadError}</div>}

          <TaskList
            tasks={tasks}
            isLoading={tasksLoading}
            onEdit={handleEditTask}
            onDelete={setDeletingTask}
          />
        </section>
      </main>

      {isFormOpen && (
        <TaskForm
          initialTask={editingTask}
          onSubmit={handleFormSubmit}
          onClose={() => {
            setIsFormOpen(false);
            setEditingTask(null);
          }}
        />
      )}

      {deletingTask && (
        <ConfirmDialog
          title="Delete Task"
          message={`Are you sure you want to delete "${deletingTask.title}"? This cannot be undone.`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingTask(null)}
          isProcessing={isDeleting}
        />
      )}
    </div>
  );
};

export default DashboardPage;
