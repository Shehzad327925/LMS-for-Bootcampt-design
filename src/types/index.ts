export type Role = 'admin' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  batch?: string;
  teamId?: string;
}

export type StudentStatus = 'active' | 'inactive' | 'graduated';

export interface Student {
  id: string;
  name: string;
  email: string;
  avatar: string;
  batch: string;
  status: StudentStatus;
  attendanceRate: number; // e.g., 94.5
  teamId?: string;
  teamName?: string;
  assignedTasksCount: number;
  completedTasksCount: number;
  joinedDate: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  batch: string;
  notes?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  roleInTeam: string;
  avatar: string;
}

export interface Team {
  id: string;
  name: string;
  batch: string;
  leaderId: string;
  leaderName: string;
  membersCount: number;
  members: TeamMember[];
  projectTitle: string;
  projectId?: string;
}

export type ProjectStatus = 'planning' | 'in_progress' | 'under_review' | 'completed';

export interface Project {
  id: string;
  title: string;
  description: string;
  teamId: string;
  teamName: string;
  status: ProjectStatus;
  startDate: string;
  dueDate: string;
  progress: number; // 0 - 100
  totalTasks: number;
  completedTasks: number;
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  projectTitle: string;
  assignedToStudentId: string;
  assignedToStudentName: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  createdAt: string;
}

export interface DashboardStats {
  totalStudents: number;
  attendancePercentage: number;
  activeTeams: number;
  pendingTasks: number;
  completedProjects: number;
  studentGrowthTrend: number;
  attendanceTrend: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
