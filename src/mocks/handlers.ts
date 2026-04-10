import { http, HttpResponse, delay } from 'msw';
import { users, projects, tasks } from './data';
import type { Project, Task } from '../types';

function generateToken(userId: string): string {
  return btoa(userId);
}

function getUserIdFromToken(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  try {
    const token = authHeader.replace('Bearer ', '');
    const userId = atob(token);
    const user = users.find((u) => u.id === userId);
    return user ? userId : null;
  } catch {
    return null;
  }
}

function requireAuth(request: Request): string {
  const authHeader = request.headers.get('Authorization');
  const userId = getUserIdFromToken(authHeader);
  if (!userId) {
    throw new Error('Unauthorized');
  }
  return userId;
}

export const handlers = [
  // Auth: Login
  http.post('/api/auth/login', async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as { email: string; password: string };
    const user = users.find(
      (u) => u.email === body.email && u.password === body.password
    );
    if (!user) {
      return HttpResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      );
    }
    const { password: _, ...userWithoutPassword } = user;
    return HttpResponse.json({
      token: generateToken(user.id),
      user: userWithoutPassword,
    });
  }),

  // Auth: Register
  http.post('/api/auth/register', async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as {
      name: string;
      email: string;
      password: string;
    };

    if (users.find((u) => u.email === body.email)) {
      return HttpResponse.json(
        { message: 'Email already registered' },
        { status: 409 }
      );
    }

    const newUser = {
      id: crypto.randomUUID(),
      email: body.email,
      name: body.name,
      password: body.password,
      created_at: new Date().toISOString(),
    };
    users.push(newUser);

    const { password: _, ...userWithoutPassword } = newUser;
    return HttpResponse.json({
      token: generateToken(newUser.id),
      user: userWithoutPassword,
    });
  }),

  // Projects: List
  http.get('/api/projects', async ({ request }) => {
    await delay(200);
    let userId: string;
    try {
      userId = requireAuth(request);
    } catch {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const userProjects = projects.filter((p) => p.owner_id === userId);
    return HttpResponse.json(userProjects);
  }),

  // Projects: Create
  http.post('/api/projects', async ({ request }) => {
    await delay(200);
    let userId: string;
    try {
      userId = requireAuth(request);
    } catch {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const body = (await request.json()) as Pick<Project, 'name' | 'description'>;
    const newProject: Project = {
      id: crypto.randomUUID(),
      name: body.name,
      description: body.description,
      owner_id: userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    projects.push(newProject);
    return HttpResponse.json(newProject, { status: 201 });
  }),

  // Projects: Update
  http.put('/api/projects/:id', async ({ request, params }) => {
    await delay(200);
    try {
      requireAuth(request);
    } catch {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const { id } = params;
    const index = projects.findIndex((p) => p.id === id);
    if (index === -1) {
      return HttpResponse.json({ message: 'Project not found' }, { status: 404 });
    }
    const body = (await request.json()) as Partial<Pick<Project, 'name' | 'description'>>;
    projects[index] = {
      ...projects[index],
      ...body,
      updated_at: new Date().toISOString(),
    };
    return HttpResponse.json(projects[index]);
  }),

  // Projects: Delete
  http.delete('/api/projects/:id', async ({ request, params }) => {
    await delay(200);
    try {
      requireAuth(request);
    } catch {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const { id } = params;
    const index = projects.findIndex((p) => p.id === id);
    if (index === -1) {
      return HttpResponse.json({ message: 'Project not found' }, { status: 404 });
    }
    projects.splice(index, 1);
    // Also remove tasks for this project
    for (let i = tasks.length - 1; i >= 0; i--) {
      if (tasks[i].project_id === id) {
        tasks.splice(i, 1);
      }
    }
    return new HttpResponse(null, { status: 204 });
  }),

  // Tasks: List for project
  http.get('/api/projects/:id/tasks', async ({ request, params }) => {
    await delay(200);
    try {
      requireAuth(request);
    } catch {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const { id } = params;
    const projectTasks = tasks.filter((t) => t.project_id === id);
    return HttpResponse.json(projectTasks);
  }),

  // Tasks: Create
  http.post('/api/projects/:id/tasks', async ({ request, params }) => {
    await delay(200);
    try {
      requireAuth(request);
    } catch {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const { id } = params;
    const body = (await request.json()) as Pick<
      Task,
      'title' | 'description' | 'status' | 'priority'
    >;
    const newTask: Task = {
      id: crypto.randomUUID(),
      project_id: id as string,
      title: body.title,
      description: body.description,
      status: body.status,
      priority: body.priority,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    tasks.push(newTask);
    return HttpResponse.json(newTask, { status: 201 });
  }),

  // Tasks: Update
  http.put('/api/tasks/:id', async ({ request, params }) => {
    await delay(200);
    try {
      requireAuth(request);
    } catch {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const { id } = params;
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      return HttpResponse.json({ message: 'Task not found' }, { status: 404 });
    }
    const body = (await request.json()) as Partial<
      Pick<Task, 'title' | 'description' | 'status' | 'priority'>
    >;
    tasks[index] = {
      ...tasks[index],
      ...body,
      updated_at: new Date().toISOString(),
    };
    return HttpResponse.json(tasks[index]);
  }),

  // Tasks: Delete
  http.delete('/api/tasks/:id', async ({ request, params }) => {
    await delay(200);
    try {
      requireAuth(request);
    } catch {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const { id } = params;
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      return HttpResponse.json({ message: 'Task not found' }, { status: 404 });
    }
    tasks.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
