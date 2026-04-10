import { useNavigate } from 'react-router-dom';
import type { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export default function ProjectCard({
  project,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  const navigate = useNavigate();

  return (
    <article className="card">
      <h3 className="mb-2">{project.name}</h3>
      {project.description && (
        <p className="text-sm text-muted mb-3 line-clamp-2">{project.description}</p>
      )}
      <p className="text-xs text-muted mb-4">
        Created {new Date(project.created_at).toLocaleDateString()}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate(`/projects/${project.id}`)}
        >
          View
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit(project)}
        >
          Edit
        </button>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onDelete(project)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
