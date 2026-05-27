import axios from 'axios';
import { Platform } from 'react-native';

// Dynamically determine host based on platform
const getBaseUrl = () => {
  // In development, localhost points to the local device. Android uses 10.0.2.2
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000';
  }
  return 'http://localhost:5000';
};

export const API_URL = getBaseUrl();

const apiInstance = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 5000,
});

// Flag to use mock data when backend is offline
let useMockMode = true;

// Mock Local Databases to keep app fully functional offline
let mockUsers = [
  { id: 'usr-admin', name: 'Rajesh Kumar', email: 'admin@test.com', role: 'admin', department: 'Human Resources' },
  { id: 'usr-manager', name: 'Priya Sharma', email: 'manager@test.com', role: 'manager', department: 'Technology' },
  { id: 'usr-employee', name: 'Arjun Patel', email: 'employee@test.com', role: 'employee', department: 'Technology', reportingManagerId: 'usr-manager' },
];

let mockGoals = [
  {
    id: 'g1',
    userId: 'usr-employee',
    thrustArea: 'Technical Excellence',
    goalTitle: 'Reduce System Response Time',
    goalDescription: 'Optimize API endpoints to achieve sub-200ms response time across all critical services',
    uomType: 'numeric',
    higherIsBetter: false,
    target: 200,
    achievement: 165,
    weightage: 25,
    deadline: '2024-12-31',
    status: 'locked',
    isLocked: true,
    progressScore: 82.5,
    createdAt: new Date('2024-01-01').toISOString(),
  },
  {
    id: 'g2',
    userId: 'usr-employee',
    thrustArea: 'Customer Satisfaction',
    goalTitle: 'Improve CSAT Score',
    goalDescription: 'Achieve customer satisfaction score of 90% through improved service delivery',
    uomType: 'percentage',
    higherIsBetter: true,
    target: 90,
    achievement: 87,
    weightage: 20,
    deadline: '2024-12-31',
    status: 'approved',
    isLocked: true,
    progressScore: 96.67,
    createdAt: new Date('2024-01-02').toISOString(),
  },
  {
    id: 'g3',
    userId: 'usr-employee',
    thrustArea: 'Process Improvement',
    goalTitle: 'Complete Digital Transformation Roadmap',
    goalDescription: 'Deliver all milestones of the Q4 digital transformation project within timeline',
    uomType: 'timeline',
    higherIsBetter: true,
    target: 100,
    achievement: 75,
    weightage: 20,
    deadline: '2024-12-31',
    status: 'locked',
    isLocked: true,
    progressScore: 75,
    createdAt: new Date('2024-01-03').toISOString(),
  },
  {
    id: 'g4',
    userId: 'usr-employee',
    thrustArea: 'Learning & Development',
    goalTitle: 'Complete Cloud Certification',
    goalDescription: 'Achieve AWS Solutions Architect certification by Q3 2024',
    uomType: 'zero-based',
    higherIsBetter: true,
    target: 1,
    achievement: 1,
    weightage: 15,
    deadline: '2024-09-30',
    status: 'locked',
    isLocked: true,
    progressScore: 100,
    createdAt: new Date('2024-01-04').toISOString(),
  },
  {
    id: 'g5',
    userId: 'usr-employee',
    thrustArea: 'Team Collaboration',
    goalTitle: 'Knowledge Sharing Sessions',
    goalDescription: 'Conduct minimum 6 technical knowledge sharing sessions with the team',
    uomType: 'numeric',
    higherIsBetter: true,
    target: 6,
    achievement: 4,
    weightage: 20,
    deadline: '2024-12-31',
    status: 'submitted',
    isLocked: false,
    progressScore: 66.67,
    createdAt: new Date('2024-01-05').toISOString(),
  }
];

let mockNotifications = [
  { id: 'n1', userId: 'usr-employee', title: '🎉 Welcome to GoalSync!', message: 'Your mobile dashboard is ready. Track and check-in on the go.', type: 'success', status: 'unread', createdAt: new Date().toISOString() },
  { id: 'n2', userId: 'usr-manager', title: '📋 Team Goal Submitted', message: 'Arjun Patel has submitted a goal for review: "Knowledge Sharing Sessions"', type: 'warning', status: 'unread', createdAt: new Date().toISOString() },
  { id: 'n3', userId: 'usr-admin', title: '🚨 Escalation Alert', message: 'Vikram Mehta has an overdue goal submission (14 days). Escalation level 2 triggered.', type: 'error', status: 'unread', createdAt: new Date().toISOString() },
];

let mockEscalations = [
  { id: 'esc-1', type: 'OVERDUE_SUBMISSION', severity: 'high', employee: 'Vikram Mehta', email: 'vikram@test.com', department: 'Finance', goalTitle: 'Goal sheet not submitted', daysOverdue: 14, escalationLevel: 2, status: 'open', reason: 'Goal sheet not submitted within SLA — 14 days overdue', label: 'Goal Not Submitted' }
];

// Helper to calculate progress score locally
const calculateLocalProgress = (uomType: string, higherIsBetter: boolean, target: number, achievement: number) => {
  if (!achievement || !target) return 0;
  if (uomType === 'zero-based') return achievement === 0 ? 100 : 0;
  if (uomType === 'numeric' || uomType === 'percentage') {
    const raw = higherIsBetter ? (achievement / target) * 100 : (target / achievement) * 100;
    return Math.round(Math.min(raw, 100) * 100) / 100;
  }
  if (uomType === 'timeline') return Math.round(Math.min((achievement / target) * 100, 100) * 100) / 100;
  return 0;
};

// API Client Wrapper Supporting Dual Modes (HTTP / Dynamic Mocking)
export const api = {
  // Test connection to enable/disable mock mode
  initialize: async () => {
    try {
      await axios.get(`${API_URL}/api/health`, { timeout: 1500 });
      useMockMode = false;
      console.log('🔗 Connected to GoalSync backend API. Live mode activated.');
    } catch (e) {
      useMockMode = true;
      console.log('⚠️ Could not connect to GoalSync backend. Mock offline mode activated.');
    }
  },

  // Auth Operations
  login: async (email: string, password: string) => {
    if (useMockMode) {
      const user = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (user && password === '1234') {
        return { token: 'mock-jwt-token-xyz', user };
      }
      throw new Error('Invalid email or password');
    }
    const res = await apiInstance.post('/auth/login', { email, password });
    return res.data;
  },

  // Goal Operations
  getGoals: async (userId: string) => {
    if (useMockMode) {
      return mockGoals.filter(g => g.userId === userId || userId === 'usr-manager' || userId === 'usr-admin');
    }
    const res = await apiInstance.get('/goals');
    return res.data;
  },

  getStats: async (userId: string) => {
    if (useMockMode) {
      const goals = mockGoals.filter(g => g.userId === userId);
      const totalWeight = goals.reduce((s, g) => s + g.weightage, 0);
      const avgProgress = goals.length ? goals.reduce((s, g) => s + g.progressScore, 0) / goals.length : 0;
      return {
        total: goals.length,
        draft: goals.filter(g => g.status === 'draft').length,
        submitted: goals.filter(g => g.status === 'submitted').length,
        approved: goals.filter(g => g.status === 'approved').length,
        locked: goals.filter(g => g.isLocked).length,
        rework: goals.filter(g => g.status === 'rework').length,
        totalWeightage: totalWeight,
        avgProgress: Math.round(avgProgress * 10) / 10,
      };
    }
    const res = await apiInstance.get('/goals/stats');
    return res.data;
  },

  createGoal: async (goalData: any, userId: string) => {
    if (useMockMode) {
      const newGoal = {
        id: `g-${Date.now()}`,
        userId,
        status: 'draft',
        isLocked: false,
        achievement: 0,
        progressScore: 0,
        createdAt: new Date().toISOString(),
        ...goalData,
      };
      mockGoals.unshift(newGoal);
      return newGoal;
    }
    const res = await apiInstance.post('/goals', goalData);
    return res.data;
  },

  submitGoal: async (goalId: string) => {
    if (useMockMode) {
      mockGoals = mockGoals.map(g => g.id === goalId ? { ...g, status: 'submitted' } : g);
      return { success: true };
    }
    const res = await apiInstance.post(`/goals/${goalId}/submit`);
    return res.data;
  },

  submitAllGoals: async () => {
    if (useMockMode) {
      mockGoals = mockGoals.map(g => g.status === 'draft' ? { ...g, status: 'submitted' } : g);
      return { success: true };
    }
    const res = await apiInstance.post('/goals/submit-all');
    return res.data;
  },

  performCheckin: async (goalId: string, quarter: string, actualAchievement: number, progressStatus: string) => {
    if (useMockMode) {
      const goalIndex = mockGoals.findIndex(g => g.id === goalId);
      if (goalIndex === -1) throw new Error('Goal not found');
      
      const goal = mockGoals[goalIndex];
      const progressScore = calculateLocalProgress(goal.uomType, goal.higherIsBetter ?? true, goal.target, actualAchievement);
      
      const updatedGoal = {
        ...goal,
        achievement: actualAchievement,
        progressScore,
      };
      mockGoals[goalIndex] = updatedGoal;
      return updatedGoal;
    }
    const res = await apiInstance.post(`/goals/${goalId}/checkin`, { quarter, actualAchievement, progressStatus });
    return res.data;
  },

  // Notification Operations
  getNotifications: async (userId: string) => {
    if (useMockMode) {
      return mockNotifications.filter(n => n.userId === userId);
    }
    const res = await apiInstance.get('/notifications');
    return res.data;
  },

  markNotificationRead: async (notifId: string) => {
    if (useMockMode) {
      mockNotifications = mockNotifications.map(n => n.id === notifId ? { ...n, status: 'read' } : n);
      return { success: true };
    }
    const res = await apiInstance.put(`/notifications/${notifId}/read`);
    return res.data;
  },

  // Escalation Operations
  getEscalations: async () => {
    if (useMockMode) {
      return { escalations: mockEscalations };
    }
    const res = await apiInstance.get('/escalations');
    return res.data;
  },

  acknowledgeEscalation: async (escId: string) => {
    if (useMockMode) {
      mockEscalations = mockEscalations.map(e => e.id === escId ? { ...e, status: 'acknowledged' } : e);
      return { success: true };
    }
    const res = await apiInstance.put(`/escalations/${escId}/acknowledge`);
    return res.data;
  },

  resolveEscalation: async (escId: string) => {
    if (useMockMode) {
      mockEscalations = mockEscalations.map(e => e.id === escId ? { ...e, status: 'resolved' } : e);
      return { success: true };
    }
    const res = await apiInstance.put(`/escalations/${escId}/resolve`);
    return res.data;
  }
};
