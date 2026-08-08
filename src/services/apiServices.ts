import { apiClient } from './apiClient';
import { Student, AttendanceRecord, Team, Project, Task, DashboardStats } from '../types';

function ensureArray<T>(data: any, key?: string): T[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    if (key && Array.isArray(data[key])) return data[key];
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.items)) return data.items;
  }
  return [];
}

export const apiServices = {
  // Stats
  getDashboardStats: async (): Promise<DashboardStats> => {
    const res = await apiClient.get('/dashboard/stats');
    return res.data || {
      totalStudents: 0,
      activeBatches: 0,
      todayAttendanceRate: 0,
      activeProjects: 0,
      pendingTasks: 0,
    };
  },

  // Students
  getStudents: async (params?: { status?: string; batch?: string; search?: string }): Promise<Student[]> => {
    const res = await apiClient.get('/students', { params });
    return ensureArray<Student>(res.data, 'students');
  },
  createStudent: async (data: Partial<Student>): Promise<Student> => {
    const res = await apiClient.post('/students', data);
    return res.data;
  },
  updateStudent: async ({ id, data }: { id: string; data: Partial<Student> }): Promise<Student> => {
    const res = await apiClient.put(`/students/${id}`, data);
    return res.data;
  },
  deleteStudent: async (id: string): Promise<{ success: boolean; id: string }> => {
    const res = await apiClient.delete(`/students/${id}`);
    return res.data;
  },

  // Attendance
  getAttendance: async (params?: { date?: string; batch?: string; studentId?: string }): Promise<AttendanceRecord[]> => {
    const res = await apiClient.get('/attendance', { params });
    return ensureArray<AttendanceRecord>(res.data, 'attendance');
  },
  saveAttendance: async (records: Partial<AttendanceRecord>[]): Promise<{ success: boolean }> => {
    const res = await apiClient.post('/attendance', records);
    return res.data;
  },

  // Teams
  getTeams: async (): Promise<Team[]> => {
    const res = await apiClient.get('/teams');
    return ensureArray<Team>(res.data, 'teams');
  },
  createTeam: async (data: Partial<Team>): Promise<Team> => {
    const res = await apiClient.post('/teams', data);
    return res.data;
  },
  updateTeam: async ({ id, data }: { id: string; data: Partial<Team> }): Promise<Team> => {
    const res = await apiClient.put(`/teams/${id}`, data);
    return res.data;
  },
  deleteTeam: async (id: string): Promise<{ success: boolean }> => {
    const res = await apiClient.delete(`/teams/${id}`);
    return res.data;
  },

  // Projects
  getProjects: async (): Promise<Project[]> => {
    const res = await apiClient.get('/projects');
    return ensureArray<Project>(res.data, 'projects');
  },
  createProject: async (data: Partial<Project>): Promise<Project> => {
    const res = await apiClient.post('/projects', data);
    return res.data;
  },
  updateProject: async ({ id, data }: { id: string; data: Partial<Project> }): Promise<Project> => {
    const res = await apiClient.put(`/projects/${id}`, data);
    return res.data;
  },
  deleteProject: async (id: string): Promise<{ success: boolean }> => {
    const res = await apiClient.delete(`/projects/${id}`);
    return res.data;
  },

  // Tasks
  getTasks: async (params?: { studentId?: string; projectId?: string }): Promise<Task[]> => {
    const res = await apiClient.get('/tasks', { params });
    return ensureArray<Task>(res.data, 'tasks');
  },
  createTask: async (data: Partial<Task>): Promise<Task> => {
    const res = await apiClient.post('/tasks', data);
    return res.data;
  },
  updateTask: async ({ id, data }: { id: string; data: Partial<Task> }): Promise<Task> => {
    const res = await apiClient.put(`/tasks/${id}`, data);
    return res.data;
  },
  updateTaskStatus: async ({ id, status }: { id: string; status: Task['status'] }): Promise<Task> => {
    const res = await apiClient.patch(`/tasks/${id}/status`, { status });
    return res.data;
  },
  deleteTask: async (id: string): Promise<{ success: boolean }> => {
    const res = await apiClient.delete(`/tasks/${id}`);
    return res.data;
  },
};
