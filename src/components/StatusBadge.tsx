import type { Task } from '../types';

interface StatusBadgeProps {
  status: Task['status'];
}

const statusConfig = {
  todo: { label: 'To Do', className: 'badge badge-gray' },
  in_progress: { label: 'In Progress', className: 'badge badge-blue' },
  done: { label: 'Done', className: 'badge badge-green' },
} as const;

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return <span className={config.className}>{config.label}</span>;
}
