// Zustand store with localStorage - no backend required
import { create } from 'zustand';
import { storage } from './storage';
import { COLORS } from './theme';

// Helper to generate IDs
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

// Helper to get current date string
const todayStr = () => new Date().toISOString().split('T')[0];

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

// Local storage keys
const LOCAL_KEYS = {
  users: 'todo_local_users',
  tasks: 'todo_local_tasks',
  categories: 'todo_local_categories',
};

// Helper functions for localStorage
const getLocalData = (key: string) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const setLocalData = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Default categories
const defaultCategories: Category[] = [
  { id: 'cat_work', user_id: 'local', name: '工作', color: COLORS.category.work, order_index: 0, created_at: todayStr() },
  { id: 'cat_study', user_id: 'local', name: '学习', color: COLORS.category.study, order_index: 1, created_at: todayStr() },
  { id: 'cat_life', user_id: 'local', name: '生活', color: COLORS.category.life, order_index: 2, created_at: todayStr() },
  { id: 'cat_health', user_id: 'local', name: '健康', color: COLORS.category.health, order_index: 3, created_at: todayStr() },
  { id: 'cat_other', user_id: 'local', name: '其他', color: COLORS.category.other, order_index: 4, created_at: todayStr() },
];

// Auth Store
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: { phone?: string; email?: string; password: string }) => Promise<void>;
  register: (data: { phone?: string; email?: string; password: string; nickname?: string }) => Promise<void>;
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
    // Simulate network delay
    await new Promise(r => setTimeout(r, 500));

    const users = getLocalData(LOCAL_KEYS.users);
    const identifier = credentials.phone || credentials.email;

    const user = users.find((u: any) =>
      (u.phone === identifier || u.email === identifier) && u.password === credentials.password
    );

    if (user) {
      const token = 'local_token_' + generateId();
      storage.setToken(token);
      storage.setUser(user);
      set({ user, isAuthenticated: true, isLoading: false });
    } else {
      set({ error: '账号或密码错误', isLoading: false });
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    await new Promise(r => setTimeout(r, 500));

    const users = getLocalData(LOCAL_KEYS.users);
    const identifier = data.phone || data.email;

    // Check if user exists
    if (users.find((u: any) => u.phone === identifier || u.email === identifier)) {
      set({ error: '该账号已存在', isLoading: false });
      return;
    }

    const newUser: User = {
      id: generateId(),
      phone: data.phone,
      email: data.email,
      nickname: data.nickname || data.phone?.slice(-4) || data.email?.split('@')[0] || '用户',
      created_at: new Date().toISOString(),
    };

    // Store user with password (in local mode)
    const userWithPassword = { ...newUser, password: data.password };
    users.push(userWithPassword);
    setLocalData(LOCAL_KEYS.users, users);

    const token = 'local_token_' + generateId();
    storage.setToken(token);
    storage.setUser(newUser);

    // Initialize default categories for new user
    const userCategories = defaultCategories.map(c => ({ ...c, user_id: newUser.id }));
    setLocalData(LOCAL_KEYS.categories + '_' + newUser.id, userCategories);

    set({ user: newUser, isAuthenticated: true, isLoading: false });
  },

  logout: async () => {
    storage.clearAuth();
    set({ user: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    const token = storage.getToken();
    const user = storage.getUser();
    if (!token || !user) {
      set({ isAuthenticated: false, user: null });
      return;
    }
    set({ isAuthenticated: true, user });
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
    await new Promise(r => setTimeout(r, 200));

    const user = storage.getUser();
    if (!user) {
      set({ tasks: [], isLoading: false });
      return;
    }

    const tasks = getLocalData(LOCAL_KEYS.tasks + '_' + user.id);
    const categories = getLocalData(LOCAL_KEYS.categories + '_' + user.id);

    // Attach category info
    const tasksWithCategory = tasks.map((t: Task) => ({
      ...t,
      category: categories.find((c: Category) => c.id === t.category_id),
    }));

    // Apply filters
    let filtered = tasksWithCategory;
    const { status, search } = { ...get().filter, ...params };

    if (status) {
      filtered = filtered.filter((t: Task) => t.status === status);
    }
    if (search) {
      filtered = filtered.filter((t: Task) =>
        t.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    set({ tasks: filtered, isLoading: false });
  },

  fetchTask: async (id) => {
    set({ isLoading: true, error: null });
    await new Promise(r => setTimeout(r, 200));

    const user = storage.getUser();
    if (!user) {
      set({ currentTask: null, isLoading: false });
      return;
    }

    const tasks = getLocalData(LOCAL_KEYS.tasks + '_' + user.id);
    const categories = getLocalData(LOCAL_KEYS.categories + '_' + user.id);

    const task = tasks.find((t: Task) => t.id === id);
    if (task) {
      const taskWithCategory = {
        ...task,
        category: categories.find((c: Category) => c.id === task.category_id),
      };
      set({ currentTask: taskWithCategory, isLoading: false });
    } else {
      set({ currentTask: null, isLoading: false });
    }
  },

  createTask: async (data) => {
    const user = storage.getUser();
    if (!user) throw new Error('请先登录');

    const tasks = getLocalData(LOCAL_KEYS.tasks + '_' + user.id);

    const newTask: Task = {
      id: generateId(),
      user_id: user.id,
      title: data.title,
      description: data.description,
      status: 'pending',
      priority: data.priority || 'medium',
      due_date: data.due_date,
      due_time: data.due_time,
      repeat_type: data.repeat_type || 'none',
      category_id: data.category_id,
      order_index: tasks.length,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    tasks.push(newTask);
    setLocalData(LOCAL_KEYS.tasks + '_' + user.id, tasks);

    set((state) => ({ tasks: [...state.tasks, newTask] }));
    return newTask;
  },

  updateTask: async (id, data) => {
    const user = storage.getUser();
    if (!user) return;

    const tasks = getLocalData(LOCAL_KEYS.tasks + '_' + user.id);
    const index = tasks.findIndex((t: Task) => t.id === id);

    if (index >= 0) {
      tasks[index] = {
        ...tasks[index],
        ...data,
        updated_at: new Date().toISOString(),
      };
      setLocalData(LOCAL_KEYS.tasks + '_' + user.id, tasks);

      const categories = getLocalData(LOCAL_KEYS.categories + '_' + user.id);
      const updatedTask = {
        ...tasks[index],
        category: categories.find((c: Category) => c.id === tasks[index].category_id),
      };

      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
        currentTask: state.currentTask?.id === id ? updatedTask : state.currentTask,
      }));
    }
  },

  deleteTask: async (id) => {
    const user = storage.getUser();
    if (!user) return;

    const tasks = getLocalData(LOCAL_KEYS.tasks + '_' + user.id);
    const filtered = tasks.filter((t: Task) => t.id !== id);
    setLocalData(LOCAL_KEYS.tasks + '_' + user.id, filtered);

    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
      currentTask: state.currentTask?.id === id ? null : state.currentTask,
    }));
  },

  completeTask: async (id) => {
    const user = storage.getUser();
    if (!user) return;

    const tasks = getLocalData(LOCAL_KEYS.tasks + '_' + user.id);
    const index = tasks.findIndex((t: Task) => t.id === id);

    if (index >= 0) {
      tasks[index] = {
        ...tasks[index],
        status: 'completed',
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setLocalData(LOCAL_KEYS.tasks + '_' + user.id, tasks);

      const categories = getLocalData(LOCAL_KEYS.categories + '_' + user.id);
      const updatedTask = {
        ...tasks[index],
        category: categories.find((c: Category) => c.id === tasks[index].category_id),
      };

      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
        currentTask: state.currentTask?.id === id ? updatedTask : state.currentTask,
      }));
    }
  },

  uncompleteTask: async (id) => {
    const user = storage.getUser();
    if (!user) return;

    const tasks = getLocalData(LOCAL_KEYS.tasks + '_' + user.id);
    const index = tasks.findIndex((t: Task) => t.id === id);

    if (index >= 0) {
      tasks[index] = {
        ...tasks[index],
        status: 'pending',
        completed_at: undefined,
        updated_at: new Date().toISOString(),
      };
      setLocalData(LOCAL_KEYS.tasks + '_' + user.id, tasks);

      const categories = getLocalData(LOCAL_KEYS.categories + '_' + user.id);
      const updatedTask = {
        ...tasks[index],
        category: categories.find((c: Category) => c.id === tasks[index].category_id),
      };

      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
        currentTask: state.currentTask?.id === id ? updatedTask : state.currentTask,
      }));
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

export const useCategoriesStore = create<CategoriesState>((set) => ({
  categories: [],
  isLoading: false,
  error: null,

  fetchCategories: async () => {
    set({ isLoading: true, error: null });
    await new Promise(r => setTimeout(r, 200));

    const user = storage.getUser();
    if (!user) {
      set({ categories: [], isLoading: false });
      return;
    }

    const categories = getLocalData(LOCAL_KEYS.categories + '_' + user.id);

    // Count tasks for each category
    const tasks = getLocalData(LOCAL_KEYS.tasks + '_' + user.id);
    const categoriesWithCount = categories.map((c: Category) => ({
      ...c,
      task_count: tasks.filter((t: Task) => t.category_id === c.id).length,
    }));

    set({ categories: categoriesWithCount, isLoading: false });
  },

  createCategory: async (data) => {
    const user = storage.getUser();
    if (!user) return;

    const categories = getLocalData(LOCAL_KEYS.categories + '_' + user.id);

    const newCategory: Category = {
      id: generateId(),
      user_id: user.id,
      name: data.name,
      color: data.color || COLORS.category.other,
      icon: data.icon,
      order_index: categories.length,
      created_at: new Date().toISOString(),
    };

    categories.push(newCategory);
    setLocalData(LOCAL_KEYS.categories + '_' + user.id, categories);

    set((state) => ({ categories: [...state.categories, newCategory] }));
  },

  updateCategory: async (id, data) => {
    const user = storage.getUser();
    if (!user) return;

    const categories = getLocalData(LOCAL_KEYS.categories + '_' + user.id);
    const index = categories.findIndex((c: Category) => c.id === id);

    if (index >= 0) {
      categories[index] = { ...categories[index], ...data };
      setLocalData(LOCAL_KEYS.categories + '_' + user.id, categories);

      set((state) => ({
        categories: state.categories.map((c) => (c.id === id ? categories[index] : c)),
      }));
    }
  },

  deleteCategory: async (id) => {
    const user = storage.getUser();
    if (!user) return;

    const categories = getLocalData(LOCAL_KEYS.categories + '_' + user.id);
    const filtered = categories.filter((c: Category) => c.id !== id);
    setLocalData(LOCAL_KEYS.categories + '_' + user.id, filtered);

    set((state) => ({
      categories: state.categories.filter((c) => c.id !== id),
    }));
  },

  clearError: () => set({ error: null }),
}));

// Stats Store - computed from local data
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
    await new Promise(r => setTimeout(r, 200));

    const user = storage.getUser();
    if (!user) {
      set({ isLoading: false });
      return;
    }

    const tasks = getLocalData(LOCAL_KEYS.tasks + '_' + user.id);
    const categories = getLocalData(LOCAL_KEYS.categories + '_' + user.id);

    const today = todayStr();
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const total = tasks.length;
    const completed = tasks.filter((t: Task) => t.status === 'completed').length;
    const pending = tasks.filter((t: Task) => t.status === 'pending').length;
    const todayCompleted = tasks.filter((t: Task) =>
      t.status === 'completed' && t.completed_at?.split('T')[0] === today
    ).length;
    const weekCompleted = tasks.filter((t: Task) =>
      t.status === 'completed' && t.completed_at && t.completed_at >= weekAgo
    ).length;
    const monthCompleted = tasks.filter((t: Task) =>
      t.status === 'completed' && t.completed_at && t.completed_at >= monthAgo
    ).length;

    // Priority stats
    const priorityStats = ['urgent', 'high', 'medium', 'low'].map(p => ({
      priority: p,
      count: tasks.filter((t: Task) => t.priority === p).length,
      percent: total > 0 ? Math.round((tasks.filter((t: Task) => t.priority === p).length / total) * 100) : 0,
    }));

    // Category stats
    const categoryStats = categories.map((c: Category) => ({
      category: c,
      count: tasks.filter((t: Task) => t.category_id === c.id).length,
    }));

    // Daily stats (last 7 days)
    const daily = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
      daily.push({
        date: dayNames[date.getDay()],
        completed: tasks.filter((t: Task) =>
          t.status === 'completed' && t.completed_at?.split('T')[0] === dateStr
        ).length,
      });
    }

    set({
      summary: {
        total_tasks: total,
        completed_tasks: completed,
        pending_tasks: pending,
        completion_rate: total > 0 ? Math.round((completed / total) * 100) : 0,
        today_completed: todayCompleted,
        week_completed: weekCompleted,
        month_completed: monthCompleted,
      },
      daily,
      categoryStats,
      priorityStats,
      isLoading: false,
    });
  },
}));