import client from './client';
import type { Project } from '../types';

export async function fetchProjects(): Promise<Project[]> {
  const response = await client.get<Project[]>('/projects');
  return response.data;
}

export async function createProject(
  data: Pick<Project, 'name' | 'description'>
): Promise<Project> {
  const response = await client.post<Project>('/projects', data);
  return response.data;
}

export async function updateProject(
  id: string,
  data: Partial<Pick<Project, 'name' | 'description'>>
): Promise<Project> {
  const response = await client.put<Project>(`/projects/${id}`, data);
  return response.data;
}

export async function deleteProject(id: string): Promise<void> {
  await client.delete(`/projects/${id}`);
}
