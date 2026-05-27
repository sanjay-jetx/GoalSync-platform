import { create } from 'zustand';
import { api } from '../services/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'admin';
  department: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  
  // Demo Role Swapping Action
  switchRole: (role: 'employee' | 'manager' | 'admin') => void;
}

// Demo users mapped to respective credentials for instant role-switching
const demoUsers: Record<'employee' | 'manager' | 'admin', User> = {
  admin: { id: 'usr-admin', name: 'Rajesh Kumar', email: 'admin@test.com', role: 'admin', department: 'Human Resources' },
  manager: { id: 'usr-manager', name: 'Priya Sharma', email: 'manager@test.com', role: 'manager', department: 'Technology' },
  employee: { id: 'usr-employee', name: 'Arjun Patel', email: 'employee@test.com', role: 'employee', department: 'Technology' },
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      // Test server availability first
      await api.initialize();
      
      const { token, user } = await api.login(email, password);
      set({ 
        token, 
        user: user as User, 
        isAuthenticated: true, 
        isLoading: false 
      });
    } catch (e: any) {
      set({ 
        isLoading: false, 
        error: e.message || 'Authentication failed' 
      });
      throw e;
    }
  },

  logout: () => {
    set({ user: null, token: null, isAuthenticated: false, error: null });
  },

  clearError: () => {
    set({ error: null });
  },

  switchRole: (role) => {
    const selectedDemoUser = demoUsers[role];
    set({ 
      user: selectedDemoUser, 
      isAuthenticated: true, 
      token: `mock-jwt-token-${role}` 
    });
    console.log(`🛡️ Switched user context to role: ${role.toUpperCase()}`);
  }
}));
