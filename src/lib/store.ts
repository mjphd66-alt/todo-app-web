// Zustand store - replaces Redux from mobile app
import { create } from 'zustand';
import { authAPI, tasksAPI, categoriesAPI, statsAPI } from './api';
import { storage } from './storage';

// Types
interface User {
  id: string;
  phone?: string;
  email?: string;
  nickname?: string;
  avatar_url?: string;
  created_at: string;
}

interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  status: 'pending' | 'completed' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  due_time?: string;
  reminder_at?: string;
  repeat_type?: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  repeat_config?: any;
  category_id?: string;
  parent_task_id?: string;
  order_index: number;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  subtasks?: Task[];
  tags?: { id: string; name: string; color: string }[];
  category?: { id: string; name: string; color: string };
}

interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  icon?: string;
  order_index: number;
  created_at: string;
  task_count?: number;
}

interface Stats {
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  completion_rate: number;
  today_completed: number;
  week_completed: number;
  month_completed: number;
}

// Auth Store
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: { phone?: string; email?: string; password: string }) => Promise<void>;
  register: (data: { phone?: string; email?: string; password: string; nickname?: string; code?: string }) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: storage.getUser(),
  isAuthenticated: !!storage.getToken(),
  isLoading: false,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.login(credentials);
      const { access_token, refresh_token, user } = response.data;
      storage.setToken(access_token);
      storage.setRefreshToken(refresh_token);
      storage.setUser(user);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || '登录失败', isLoading: false });
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authAPI.register(data);
      const { access_token, refresh_token, user } = response.data;
      storage.setToken(access_token);
      storage.setRefreshToken(refresh_token);
      storage.setUser(user);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || '注册失败', isLoading: false });
    }
  },

  logout: async () => {
    try {
      await authAPI.logout();
    } catch {
      // Ignore logout API errors
    }
    storage.clearAuth();
    set({ user: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    const token = storage.getToken();
    if (!token) {
      set({ isAuthenticated: false, user: null });
      return;
    }
    set({ isLoading: true });
    try {
      const response = await authAPI.getProfile();
      storage.setUser(response.data);
      set({ user: response.data, isAuthenticated: true, isLoading: false });
    } catch {
      storage.clearAuth();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

// Tasks Store
interface TasksState {
  tasks: Task[];
  currentTask: Task | null;
  isLoading: boolean;
  error: string | null;
  filter: {
    status?: string;
    category_id?: string;
    priority?: string;
    search?: string;
  };
  fetchTasks: (params?: any) => Promise<void>;
  fetchTask: (id: string) => Promise<void>;
  createTask: (data: any) => Promise<Task>;
  updateTask: (id: string, data: any) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  completeTask: (id: string) => Promise<void>;
  uncompleteTask: (id: string) => Promise<void>;
  setFilter: (filter: any) => void;
  clearCurrentTask: () => void;
  clearError: () => void;
}

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],
  currentTask: null,
  isLoading: false,
  error: null,
  filter: {},

  fetchTasks: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await tasksAPI.getAll({ ...get().filter, ...params });
      set({ tasks: response.data.tasks || response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || '获取任务失败', isLoading: false });
    }
  },

  fetchTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await tasksAPI.getOne(id);
      set({ currentTask: response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || '获取任务详情失败', isLoading: false });
    }
  },

  createTask: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await tasksAPI.create(data);
      const task = response.data;
      set((state) => ({ tasks: [...state.tasks, task], isLoading: false }));
      return task;
    } catch (error: any) {
      set({ error: error.response?.data?.message || '创建任务失败', isLoading: false });
      throw error;
    }
  },

  updateTask: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await tasksAPI.update(id, data);
      const updatedTask = response.data;
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
        currentTask: state.currentTask?.id === id ? updatedTask : state.currentTask,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || '更新任务失败', isLoading: false });
    }
  },

  deleteTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await tasksAPI.delete(id);
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id),
        currentTask: state.currentTask?.id === id ? null : state.currentTask,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || '删除任务失败', isLoading: false });
    }
  },

  completeTask: async (id) => {
    try {
      const response = await tasksAPI.complete(id);
      const updatedTask = response.data;
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
        currentTask: state.currentTask?.id === id ? updatedTask : state.currentTask,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || '完成任务失败' });
    }
  },

  uncompleteTask: async (id) => {
    try {
      const response = await tasksAPI.uncomplete(id);
      const updatedTask = response.data;
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
        currentTask: state.currentTask?.id === id ? updatedTask : state.currentTask,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || '取消完成失败' });
    }
  },

  setFilter: (filter) => set({ filter }),
  clearCurrentTask: () => set({ currentTask: null }),
  clearError: () => set({ error: null }),
}));

// Categories Store
interface CategoriesState {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  fetchCategories: () => Promise<void>;
  createCategory: (data: { name: string; color?: string; icon?: string }) => Promise<void>;
  updateCategory: (id: string, data: Partial<{ name: string; color: string; icon: string }>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useCategoriesStore = create<CategoriesState>((set, get) => ({
  categories: [],
  isLoading: false,
  error: null,

  fetchCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await categoriesAPI.getAll();
      set({ categories: response.data.categories || response.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || '获取分类失败', isLoading: false });
    }
  },

  createCategory: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await categoriesAPI.create(data);
      set((state) => ({ categories: [...state.categories, response.data], isLoading: false }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || '创建分类失败', isLoading: false });
    }
  },

  updateCategory: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await categoriesAPI.update(id, data);
      set((state) => ({
        categories: state.categories.map((c) => (c.id === id ? response.data : c)),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || '更新分类失败', isLoading: false });
    }
  },

  deleteCategory: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await categoriesAPI.delete(id);
      set((state) => ({
        categories: state.categories.filter((c) => c.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || '删除分类失败', isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

// Stats Store
interface StatsState {
  summary: Stats | null;
  daily: any[];
  categoryStats: any[];
  priorityStats: any[];
  isLoading: boolean;
  fetchStats: () => Promise<void>;
}

export const useStatsStore = create<StatsState>((set) => ({
  summary: null,
  daily: [],
  categoryStats: [],
  priorityStats: [],
  isLoading: false,

  fetchStats: async () => {
    set({ isLoading: true });
    try {
      const [summaryRes, dailyRes, categoryRes, priorityRes] = await Promise.all([
        statsAPI.getSummary(),
        statsAPI.getDaily(14),
        statsAPI.getCategory(),
        statsAPI.getPriority(),
      ]);
      set({
        summary: summaryRes.data,
        daily: dailyRes.data,
        categoryStats: categoryRes.data,
        priorityStats: priorityRes.data,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },
}));