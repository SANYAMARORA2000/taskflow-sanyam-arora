import client from './client';
import type { Task } from '../types';

export async function fetchTasks(projectId: string): Promise<Task[]> {
  const response = await client.get<Task[]>(`/projects/${projectId}/tasks`);
  return response.data;
}

export async function createTask(
  projectId: string,
  data: Pick<Task, 'title' | 'description' | 'status' | 'priority'>
): Promise<Task> {
  const response = await client.post<Task>(
    `/projects/${projectId}/tasks`,
    data
  );
  return response.data;
}

export async function updateTask(
  id: string,
  data: Partial<Pick<Task, 'title' | 'description' | 'status' | 'priority'>>
): Promise<Task> {
  const response = await client.put<Task>(`/tasks/${id}`, data);
  return response.data;
}

export async function deleteTask(id: string): Promise<void> {
  await client.delete(`/tasks/${id}`);
}
