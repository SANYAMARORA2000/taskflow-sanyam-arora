import type { User, Project, Task } from '../types';

interface StoredUser extends User {
  password: string;
}

export const users: StoredUser[] = [
  {
    id: 'u1',
    email: 'demo@taskflow.com',
    name: 'Demo User',
    password: 'password123',
    created_at: '2024-01-01T00:00:00Z',
  },
];

export const projects: Project[] = [
  {
    id: 'p1',
    name: 'Website Redesign',
    description: 'Redesign the company website with a modern look and improved UX.',
    owner_id: 'u1',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-02-01T14:30:00Z',
  },
  {
    id: 'p2',
    name: 'Mobile App v2',
    description: 'Build version 2 of the mobile application with new features and performance improvements.',
    owner_id: 'u1',
    created_at: '2024-02-01T09:00:00Z',
    updated_at: '2024-02-20T11:00:00Z',
  },
];

export const tasks: Task[] = [
  {
    id: 't1',
    project_id: 'p1',
    title: 'Create wireframes',
    description: 'Design wireframes for the new homepage and landing pages.',
    status: 'done',
    priority: 'high',
    created_at: '2024-01-16T08:00:00Z',
    updated_at: '2024-01-20T16:00:00Z',
  },
  {
    id: 't2',
    project_id: 'p1',
    title: 'Implement responsive navigation',
    description: 'Build a responsive navigation bar that works across all breakpoints.',
    status: 'in_progress',
    priority: 'high',
    created_at: '2024-01-18T09:00:00Z',
    updated_at: '2024-01-25T12:00:00Z',
  },
  {
    id: 't3',
    project_id: 'p1',
    title: 'Write content for About page',
    description: 'Draft copy for the About Us page including team bios.',
    status: 'todo',
    priority: 'medium',
    created_at: '2024-01-20T10:00:00Z',
    updated_at: '2024-01-20T10:00:00Z',
  },
  {
    id: 't4',
    project_id: 'p1',
    title: 'Set up analytics',
    description: 'Integrate analytics tracking on all pages.',
    status: 'todo',
    priority: 'low',
    created_at: '2024-01-22T11:00:00Z',
    updated_at: '2024-01-22T11:00:00Z',
  },
  {
    id: 't5',
    project_id: 'p2',
    title: 'Design new onboarding flow',
    description: 'Create screens and user flow for the updated onboarding experience.',
    status: 'done',
    priority: 'high',
    created_at: '2024-02-02T08:00:00Z',
    updated_at: '2024-02-10T15:00:00Z',
  },
  {
    id: 't6',
    project_id: 'p2',
    title: 'Implement push notifications',
    description: 'Add push notification support for iOS and Android.',
    status: 'in_progress',
    priority: 'medium',
    created_at: '2024-02-05T09:00:00Z',
    updated_at: '2024-02-15T14:00:00Z',
  },
  {
    id: 't7',
    project_id: 'p2',
    title: 'Optimize app startup time',
    description: 'Reduce cold start time by lazy-loading non-critical modules.',
    status: 'todo',
    priority: 'high',
    created_at: '2024-02-08T10:00:00Z',
    updated_at: '2024-02-08T10:00:00Z',
  },
];
