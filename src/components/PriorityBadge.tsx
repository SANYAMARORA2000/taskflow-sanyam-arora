import type { Task } from '../types';

interface PriorityBadgeProps {
  priority: Task['priority'];
}

const priorityConfig = {
  low: { label: 'Low', className: 'badge badge-green' },
  medium: { label: 'Medium', className: 'badge badge-yellow' },
  high: { label: 'High', className: 'badge badge-red' },
} as const;

export default function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  return <span className={config.className}>{config.label}</span>;
}
