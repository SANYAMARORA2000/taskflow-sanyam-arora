import client from './client';
import type { AuthResponse } from '../types';

export async function loginRequest(
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await client.post<AuthResponse>('/auth/login', {
    email,
    password,
  });
  return response.data;
}

export async function registerRequest(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await client.post<AuthResponse>('/auth/register', {
    name,
    email,
    password,
  });
  return response.data;
}
