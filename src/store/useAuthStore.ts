import { create } from 'zustand';
import { User, Role } from '../types';
import { USER_STUDENT_AVATAR, ADMIN_AVATAR } from '../assets/branding';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  switchRole: (role: Role) => void;
  updateProfile: (data: Partial<User>) => void;
}

// Initial demo user
const DEFAULT_ADMIN: User = {
  id: 'usr-admin-1',
  name: 'Alex Rivera',
  email: 'admin@saylani.org',
  role: 'admin',
  avatar: ADMIN_AVATAR,
};

const DEFAULT_STUDENT: User = {
  id: 'std-1',
  name: 'Marcus Chen',
  email: 'marcus.chen@student.saylani.org',
  role: 'student',
  batch: 'SMIT Batch 12 - Web Dev',
  teamId: 'team-alpha',
  avatar: USER_STUDENT_AVATAR,
};

const savedUser = localStorage.getItem('bms_user');
const savedToken = localStorage.getItem('bms_token');

const initialUser: User | null = savedUser ? JSON.parse(savedUser) : DEFAULT_ADMIN;
const initialToken: string | null = savedToken || 'mock-jwt-token-xyz123';

export const useAuthStore = create<AuthStore>((set) => ({
  user: initialUser,
  token: initialToken,
  isAuthenticated: !!initialUser,

  login: (user: User, token: string) => {
    localStorage.setItem('bms_user', JSON.stringify(user));
    localStorage.setItem('bms_token', token);
    set({ user, token, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('bms_user');
    localStorage.removeItem('bms_token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  switchRole: (role: Role) => {
    const newUser = role === 'admin' ? DEFAULT_ADMIN : DEFAULT_STUDENT;
    localStorage.setItem('bms_user', JSON.stringify(newUser));
    set({ user: newUser });
  },
  updateProfile: (data: Partial<User>) => {
    set((state) => {
      if (!state.user) return state;
      const updatedUser = { ...state.user, ...data };
      localStorage.setItem('bms_user', JSON.stringify(updatedUser));
      return { user: updatedUser };
    });
  },
}));
