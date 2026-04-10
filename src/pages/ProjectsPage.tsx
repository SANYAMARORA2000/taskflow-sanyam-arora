import { useState, useEffect, useCallback } from 'react';
import type { Project } from '../types';
import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../api/projects';
import ProjectCard from '../components/ProjectCard';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProjects();
      setProjects(data);
    } catch {
      setError('Failed to load projects. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  function openCreateModal() {
    setEditingProject(null);
    setFormName('');
    setFormDescription('');
    setShowModal(true);
  }

  function openEditModal(project: Project) {
    setEditingProject(project);
    setFormName(project.name);
    setFormDescription(project.description);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingProject(null);
    setFormName('');
    setFormDescription('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim()) return;

    setSubmitting(true);
    try {
      if (editingProject) {
        const updated = await updateProject(editingProject.id, {
          name: formName.trim(),
          description: formDescription.trim(),
        });
        setProjects((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p))
        );
      } else {
        const created = await createProject({
          name: formName.trim(),
          description: formDescription.trim(),
        });
        setProjects((prev) => [...prev, created]);
      }
      closeModal();
    } catch {
      setError(
        editingProject
          ? 'Failed to update project.'
          : 'Failed to create project.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) {
      return;
    }
    try {
      await deleteProject(project.id);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
    } catch {
      setError('Failed to delete project.');
    }
  }

  return (
    <main className="page">
      <div className="page-header">
        <h1>Projects</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateModal}
        >
          New Project
        </button>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <div className="page-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : projects.length === 0 ? (
        <div className="page-empty">
          <p>No projects yet. Create your first project to get started.</p>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {showModal && (
        <Modal
          title={editingProject ? 'Edit Project' : 'New Project'}
          onClose={closeModal}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="project-name">Name</label>
              <input
                id="project-name"
                type="text"
                className="input"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                placeholder="Project name"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label htmlFor="project-description">Description</label>
              <textarea
                id="project-description"
                className="input textarea"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="What is this project about?"
                rows={3}
              />
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeModal}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !formName.trim()}
                aria-busy={submitting}
              >
                {submitting
                  ? 'Saving...'
                  : editingProject
                    ? 'Update'
                    : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </main>
  );
}
