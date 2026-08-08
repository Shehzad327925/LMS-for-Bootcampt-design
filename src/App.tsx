import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';

import { useAuthStore } from './store/useAuthStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AdminShell } from './components/layout/AdminShell';
import { StudentShell } from './components/layout/StudentShell';

// Auth
import { LoginPage } from './pages/auth/LoginPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { StudentsPage } from './pages/admin/StudentsPage';
import { AttendancePage } from './pages/admin/AttendancePage';
import { TeamsPage } from './pages/admin/TeamsPage';
import { ProjectsPage } from './pages/admin/ProjectsPage';
import { TasksPage } from './pages/admin/TasksPage';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentTasksPage } from './pages/student/StudentTasksPage';
import { StudentAttendancePage } from './pages/student/StudentAttendancePage';
import { StudentTeamPage } from './pages/student/StudentTeamPage';

// Create TanStack Query v5 client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes cache
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Guard Component
function ProtectedRoute({ children, allowedRole }: { children: React.ReactNode; allowedRole?: 'admin' | 'student' }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    return <Navigate to={user?.role === 'admin' ? '/dashboard' : '/student/dashboard'} replace />;
  }

  return <>{children}</>;
}

export default function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="top-right" richColors />
      <ErrorBoundary>
        <BrowserRouter>
          <Routes>
          {/* Public Auth Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Admin Shell Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="teams" element={<TeamsPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="tasks" element={<TasksPage />} />
          </Route>

          {/* Student Shell Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/student/dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="tasks" element={<StudentTasksPage />} />
            <Route path="attendance" element={<StudentAttendancePage />} />
            <Route path="team" element={<StudentTeamPage />} />
          </Route>

          {/* Fallback Catch-all Route */}
          <Route
            path="*"
            element={
              <Navigate
                to={!isAuthenticated ? '/login' : user?.role === 'admin' ? '/dashboard' : '/student/dashboard'}
                replace
              />
            }
          />
        </Routes>
      </BrowserRouter>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}
