import {
  INITIAL_STUDENTS,
  INITIAL_TEAMS,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_ATTENDANCE
} from './mockData';
import { Student, Team, Project, Task, AttendanceRecord, DashboardStats } from '../types';

// Storage keys
const KEY_STUDENTS = 'bms_data_students';
const KEY_TEAMS = 'bms_data_teams';
const KEY_PROJECTS = 'bms_data_projects';
const KEY_TASKS = 'bms_data_tasks';
const KEY_ATTENDANCE = 'bms_data_attendance';

function getStored<T>(key: string, initial: T): T {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(data);
  } catch {
    return initial;
  }
}

function setStored<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Simulated network delay
const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

export async function handleMockRequest(method: string, url: string, data?: any, params?: any): Promise<any> {
  await delay(220); // Realistic server response speed

  const cleanUrl = url.replace(/^\/api/, '').split('?')[0];

  // Auth
  if (cleanUrl === '/auth/login' && method === 'POST') {
    const role = data?.role || 'admin';
    return {
      token: 'jwt-mock-token-' + Date.now(),
      user: {
        id: role === 'admin' ? 'usr-admin-1' : 'std-1',
        name: role === 'admin' ? 'Alex Rivera' : 'Marcus Chen',
        email: data?.email || (role === 'admin' ? 'admin@bootcamp.dev' : 'marcus.chen@student.dev'),
        role,
        avatar: role === 'admin'
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        batch: role === 'student' ? 'Batch 12 - Web Dev' : undefined,
      },
    };
  }

  // Dashboard stats
  if (cleanUrl === '/dashboard/stats' && method === 'GET') {
    const students = getStored<Student[]>(KEY_STUDENTS, INITIAL_STUDENTS);
    const teams = getStored<Team[]>(KEY_TEAMS, INITIAL_TEAMS);
    const tasks = getStored<Task[]>(KEY_TASKS, INITIAL_TASKS);
    const projects = getStored<Project[]>(KEY_PROJECTS, INITIAL_PROJECTS);

    const activeStudents = students.filter((s) => s.status === 'active');
    const avgAttendance = activeStudents.length
      ? activeStudents.reduce((acc, curr) => acc + curr.attendanceRate, 0) / activeStudents.length
      : 95;

    const pendingTasks = tasks.filter((t) => t.status !== 'completed').length;
    const completedProj = projects.filter((p) => p.status === 'completed').length;

    const stats: DashboardStats = {
      totalStudents: students.length,
      attendancePercentage: Math.round(avgAttendance * 10) / 10,
      activeTeams: teams.length,
      pendingTasks,
      completedProjects: completedProj,
      studentGrowthTrend: 12.5,
      attendanceTrend: 2.1,
    };
    return stats;
  }

  // Students
  if (cleanUrl === '/students') {
    let students = getStored<Student[]>(KEY_STUDENTS, INITIAL_STUDENTS);

    if (method === 'GET') {
      if (params?.status && params.status !== 'all') {
        students = students.filter((s) => s.status === params.status);
      }
      if (params?.batch && params.batch !== 'all') {
        students = students.filter((s) => s.batch === params.batch);
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        students = students.filter((s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
      }
      return students;
    }

    if (method === 'POST') {
      const newStudent: Student = {
        id: 'std-' + Date.now(),
        name: data.name,
        email: data.email,
        batch: data.batch || 'Batch 12 - Web Dev',
        status: data.status || 'active',
        attendanceRate: 100.0,
        avatar: data.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(data.name)}`,
        teamId: data.teamId || '',
        teamName: data.teamName || 'Unassigned',
        assignedTasksCount: 0,
        completedTasksCount: 0,
        joinedDate: new Date().toISOString().split('T')[0],
      };
      students.unshift(newStudent);
      setStored(KEY_STUDENTS, students);
      return newStudent;
    }
  }

  // Single student endpoints
  const studentMatch = cleanUrl.match(/^\/students\/([^/]+)$/);
  if (studentMatch) {
    const studentId = studentMatch[1];
    let students = getStored<Student[]>(KEY_STUDENTS, INITIAL_STUDENTS);

    if (method === 'PUT') {
      students = students.map((s) => (s.id === studentId ? { ...s, ...data } : s));
      setStored(KEY_STUDENTS, students);
      return students.find((s) => s.id === studentId);
    }

    if (method === 'DELETE') {
      students = students.filter((s) => s.id !== studentId);
      setStored(KEY_STUDENTS, students);
      return { success: true, id: studentId };
    }
  }

  // Attendance
  if (cleanUrl === '/attendance') {
    let records = getStored<AttendanceRecord[]>(KEY_ATTENDANCE, INITIAL_ATTENDANCE);

    if (method === 'GET') {
      if (params?.date) {
        records = records.filter((r) => r.date === params.date);
      }
      if (params?.batch && params.batch !== 'all') {
        records = records.filter((r) => r.batch === params.batch);
      }
      if (params?.studentId) {
        records = records.filter((r) => r.studentId === params.studentId);
      }
      return records;
    }

    if (method === 'POST') {
      if (Array.isArray(data)) {
        // Bulk update/insert
        data.forEach((rec) => {
          const idx = records.findIndex((r) => r.studentId === rec.studentId && r.date === rec.date);
          if (idx >= 0) {
            records[idx] = { ...records[idx], ...rec };
          } else {
            records.push({
              id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
              ...rec,
            });
          }
        });
      } else {
        const idx = records.findIndex((r) => r.studentId === data.studentId && r.date === data.date);
        if (idx >= 0) {
          records[idx] = { ...records[idx], ...data };
        } else {
          records.push({
            id: 'att-' + Date.now(),
            ...data,
          });
        }
      }
      setStored(KEY_ATTENDANCE, records);
      return { success: true };
    }
  }

  // Teams
  if (cleanUrl === '/teams') {
    let teams = getStored<Team[]>(KEY_TEAMS, INITIAL_TEAMS);

    if (method === 'GET') {
      return teams;
    }

    if (method === 'POST') {
      const newTeam: Team = {
        id: 'team-' + Date.now(),
        name: data.name,
        batch: data.batch || 'Batch 12 - Web Dev',
        leaderId: data.leaderId || '',
        leaderName: data.leaderName || 'Unassigned',
        membersCount: data.members ? data.members.length : 1,
        projectTitle: data.projectTitle || 'Unassigned Project',
        members: data.members || [],
      };
      teams.unshift(newTeam);
      setStored(KEY_TEAMS, teams);
      return newTeam;
    }
  }

  const teamMatch = cleanUrl.match(/^\/teams\/([^/]+)$/);
  if (teamMatch) {
    const teamId = teamMatch[1];
    let teams = getStored<Team[]>(KEY_TEAMS, INITIAL_TEAMS);

    if (method === 'PUT') {
      teams = teams.map((t) => (t.id === teamId ? { ...t, ...data } : t));
      setStored(KEY_TEAMS, teams);
      return teams.find((t) => t.id === teamId);
    }

    if (method === 'DELETE') {
      teams = teams.filter((t) => t.id !== teamId);
      setStored(KEY_TEAMS, teams);
      return { success: true, id: teamId };
    }
  }

  // Projects
  if (cleanUrl === '/projects') {
    let projects = getStored<Project[]>(KEY_PROJECTS, INITIAL_PROJECTS);

    if (method === 'GET') {
      return projects;
    }

    if (method === 'POST') {
      const newProj: Project = {
        id: 'proj-' + Date.now(),
        title: data.title,
        description: data.description || '',
        teamId: data.teamId || '',
        teamName: data.teamName || 'Unassigned',
        status: data.status || 'planning',
        startDate: data.startDate || new Date().toISOString().split('T')[0],
        dueDate: data.dueDate || '2026-04-01',
        progress: data.progress || 0,
        totalTasks: 0,
        completedTasks: 0,
      };
      projects.unshift(newProj);
      setStored(KEY_PROJECTS, projects);
      return newProj;
    }
  }

  const projMatch = cleanUrl.match(/^\/projects\/([^/]+)$/);
  if (projMatch) {
    const projId = projMatch[1];
    let projects = getStored<Project[]>(KEY_PROJECTS, INITIAL_PROJECTS);

    if (method === 'PUT') {
      projects = projects.map((p) => (p.id === projId ? { ...p, ...data } : p));
      setStored(KEY_PROJECTS, projects);
      return projects.find((p) => p.id === projId);
    }

    if (method === 'DELETE') {
      projects = projects.filter((p) => p.id !== projId);
      setStored(KEY_PROJECTS, projects);
      return { success: true, id: projId };
    }
  }

  // Tasks
  if (cleanUrl === '/tasks') {
    let tasks = getStored<Task[]>(KEY_TASKS, INITIAL_TASKS);

    if (method === 'GET') {
      if (params?.studentId) {
        tasks = tasks.filter((t) => t.assignedToStudentId === params.studentId);
      }
      if (params?.projectId) {
        tasks = tasks.filter((t) => t.projectId === params.projectId);
      }
      return tasks;
    }

    if (method === 'POST') {
      const newTask: Task = {
        id: 'task-' + Date.now(),
        title: data.title,
        description: data.description || '',
        projectId: data.projectId || '',
        projectTitle: data.projectTitle || 'General',
        assignedToStudentId: data.assignedToStudentId || '',
        assignedToStudentName: data.assignedToStudentName || 'Unassigned',
        status: data.status || 'pending',
        priority: data.priority || 'medium',
        dueDate: data.dueDate || new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
        createdAt: new Date().toISOString().split('T')[0],
      };
      tasks.unshift(newTask);
      setStored(KEY_TASKS, tasks);
      return newTask;
    }
  }

  const taskMatch = cleanUrl.match(/^\/tasks\/([^/]+)$/);
  if (taskMatch) {
    const taskId = taskMatch[1];
    let tasks = getStored<Task[]>(KEY_TASKS, INITIAL_TASKS);

    if (method === 'PUT' || method === 'PATCH') {
      tasks = tasks.map((t) => (t.id === taskId ? { ...t, ...data } : t));
      setStored(KEY_TASKS, tasks);
      return tasks.find((t) => t.id === taskId);
    }

    if (method === 'DELETE') {
      tasks = tasks.filter((t) => t.id !== taskId);
      setStored(KEY_TASKS, tasks);
      return { success: true, id: taskId };
    }
  }

  // Status patch explicitly
  const taskStatusMatch = cleanUrl.match(/^\/tasks\/([^/]+)\/status$/);
  if (taskStatusMatch && (method === 'PATCH' || method === 'PUT')) {
    const taskId = taskStatusMatch[1];
    let tasks = getStored<Task[]>(KEY_TASKS, INITIAL_TASKS);
    tasks = tasks.map((t) => (t.id === taskId ? { ...t, status: data.status } : t));
    setStored(KEY_TASKS, tasks);
    return tasks.find((t) => t.id === taskId);
  }

  // Default fallback
  return [];
}
