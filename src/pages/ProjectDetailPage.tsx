import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import type { Task } from '../types';
import { fetchTasks, createTask, updateTask, deleteTask } from '../api/tasks';
import { fetchProjects } from '../api/projects';
import TaskCard from '../components/TaskCard';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const STATUS_COLUMNS: { key: Task['status']; label: string }[] = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

export default function ProjectDetailPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [projectName, setProjectName] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filterStatus, setFilterStatus] = useState<Task['status'] | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState<Task['status']>('todo');
  const [formPriority, setFormPriority] = useState<Task['priority']>('medium');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError('');
    try {
      const [projectsData, tasksData] = await Promise.all([
        fetchProjects(),
        fetchTasks(projectId),
      ]);
      const project = projectsData.find((p) => p.id === projectId);
      setProjectName(project?.name ?? 'Project');
      setTasks(tasksData);
    } catch {
      setError('Failed to load project data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newStatus = destination.droppableId as Task['status'];
    const task = tasks.find((t) => t.id === draggableId);
    if (!task) return;

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === draggableId ? { ...t, status: newStatus } : t))
    );

    try {
      await updateTask(draggableId, { status: newStatus });
    } catch {
      // Revert on failure
      setTasks((prev) =>
        prev.map((t) => (t.id === draggableId ? { ...t, status: task.status } : t))
      );
      setError('Failed to update task status.');
    }
  }

  function openCreateModal() {
    setEditingTask(null);
    setFormTitle('');
    setFormDescription('');
    setFormStatus('todo');
    setFormPriority('medium');
    setShowModal(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDescription(task.description);
    setFormStatus(task.status);
    setFormPriority(task.priority);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingTask(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formTitle.trim() || !projectId) return;

    setSubmitting(true);
    try {
      if (editingTask) {
        const updated = await updateTask(editingTask.id, {
          title: formTitle.trim(),
          description: formDescription.trim(),
          status: formStatus,
          priority: formPriority,
        });
        setTasks((prev) =>
          prev.map((t) => (t.id === updated.id ? updated : t))
        );
      } else {
        const created = await createTask(projectId, {
          title: formTitle.trim(),
          description: formDescription.trim(),
          status: formStatus,
          priority: formPriority,
        });
        setTasks((prev) => [...prev, created]);
      }
      closeModal();
    } catch {
      setError(editingTask ? 'Failed to update task.' : 'Failed to create task.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch {
      setError('Failed to delete task.');
    }
  }

  return (
    <main className="page">
      <div className="page-header">
        <div className="page-header-left">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/projects')}
            aria-label="Back to projects"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back
          </button>
          <h1>{projectName}</h1>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as Task['status'] | 'all')}
            aria-label="Filter tasks by status"
            style={{ width: 'auto' }}
          >
            <option value="all">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            New Task
          </button>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <div className="page-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="task-columns">
            {STATUS_COLUMNS.filter((col) => filterStatus === 'all' || col.key === filterStatus).map((column) => {
              const columnTasks = tasks.filter((t) => t.status === column.key);
              return (
                <section key={column.key} className="task-column" aria-label={`${column.label} tasks`}>
                  <div className="task-column-header">
                    <h2 className="task-column-title">{column.label}</h2>
                    <span className="task-column-count">{columnTasks.length}</span>
                  </div>
                  <Droppable droppableId={column.key}>
                    {(provided, snapshot) => (
                      <div
                        className={`task-column-list${snapshot.isDraggingOver ? ' task-column-list--over' : ''}`}
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                      >
                        {columnTasks.length === 0 && !snapshot.isDraggingOver ? (
                          <p className="task-column-empty">No tasks</p>
                        ) : (
                          columnTasks.map((task, index) => (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(dragProvided, dragSnapshot) => (
                                <div
                                  ref={dragProvided.innerRef}
                                  {...dragProvided.draggableProps}
                                  {...dragProvided.dragHandleProps}
                                  className={dragSnapshot.isDragging ? 'dragging' : ''}
                                >
                                  <TaskCard
                                    task={task}
                                    onEdit={openEditModal}
                                    onDelete={handleDelete}
                                  />
                                </div>
                              )}
                            </Draggable>
                          ))
                        )}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </section>
              );
            })}
          </div>
        </DragDropContext>
      )}

      {showModal && (
        <Modal title={editingTask ? 'Edit Task' : 'New Task'} onClose={closeModal}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="task-title">Title</label>
              <input
                id="task-title"
                type="text"
                className="input"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                required
                placeholder="Task title"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                className="input textarea"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Describe the task..."
                rows={3}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="task-status">Status</label>
                <select
                  id="task-status"
                  className="input"
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as Task['status'])}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="task-priority">Priority</label>
                <select
                  id="task-priority"
                  className="input"
                  value={formPriority}
                  onChange={(e) => setFormPriority(e.target.value as Task['priority'])}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !formTitle.trim()}
                aria-busy={submitting}
              >
                {submitting ? 'Saving...' : editingTask ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </main>
  );
}
