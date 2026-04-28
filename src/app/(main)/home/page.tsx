'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { BottomNav, FAB } from '@/components';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, TrendingUp, Clock, AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui';
import { TaskCard } from '@/components';
import { useTasksStore, useCategoriesStore } from '@/lib/store';
import Link from 'next/link';

export default function HomePage() {
  const { user, checkAuth, isAuthenticated } = useAuthStore();
  const { tasks, fetchTasks, completeTask, uncompleteTask } = useTasksStore();
  const { categories, fetchCategories } = useCategoriesStore();

  useEffect(() => {
    checkAuth();
    if (isAuthenticated) {
      fetchTasks({ status: 'pending' });
      fetchCategories();
    }
  }, [isAuthenticated]);

  // Get today's tasks
  const today = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter((t) => t.due_date === today);
  const upcomingTasks = tasks.filter((t) => {
    if (!t.due_date) return false;
    const dueDate = new Date(t.due_date);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 3);
    return dueDate <= tomorrow && dueDate > new Date();
  });

  const completedToday = todayTasks.filter((t) => t.status === 'completed').length;
  const completionRate = todayTasks.length > 0
    ? Math.round((completedToday / todayTasks.length) * 100)
    : 0;

  if (!isAuthenticated) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-text-secondary">请先登录</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col pb-20">
      {/* Header */}
      <div className="gradient-primary px-6 pt-8 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold text-white mb-2">
            {user?.nickname ? `你好, ${user.nickname}!` : '你好!'}
          </h1>
          <p className="text-white/80">今天是 {new Date().toLocaleDateString('zh-CN', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </motion.div>
      </div>

      {/* Stats row */}
      <div className="px-6 -mt-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-3"
        >
          <Card className="flex-1 gradient-primary text-white">
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={18} />
              <span className="text-sm opacity-80">今日待办</span>
            </div>
            <p className="text-2xl font-bold">{todayTasks.length}</p>
          </Card>
          <Card className="flex-1 gradient-success text-white">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle size={18} />
              <span className="text-sm opacity-80">本周完成</span>
            </div>
            <p className="text-2xl font-bold">{completedToday}</p>
          </Card>
          <Card className="flex-1 bg-warning text-white">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={18} />
              <span className="text-sm opacity-80">完成率</span>
            </div>
            <p className="text-2xl font-bold">{completionRate}%</p>
          </Card>
        </motion.div>
      </div>

      {/* Today's tasks */}
      <div className="px-6 mt-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={20} className="text-primary" />
            <h2 className="text-lg font-semibold">今日任务</h2>
          </div>

          {todayTasks.length === 0 ? (
            <Card className="flex flex-col items-center justify-center py-8 text-text-muted">
              <CheckCircle size={48} className="mb-3 opacity-50" />
              <p>今日没有待办任务</p>
              <Link href="/tasks/new" className="text-primary mt-2">添加新任务</Link>
            </Card>
          ) : (
            <div className="space-y-2">
              {todayTasks.map((task) => (
                <Link key={task.id} href={`/tasks/${task.id}`}>
                  <TaskCard
                    task={task}
                    onComplete={() => completeTask(task.id)}
                  />
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Upcoming tasks */}
      {upcomingTasks.length > 0 && (
        <div className="px-6 mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={20} className="text-warning" />
              <h2 className="text-lg font-semibold">即将到期</h2>
            </div>

            <div className="space-y-2">
              {upcomingTasks.map((task) => (
                <Link key={task.id} href={`/tasks/${task.id}`}>
                  <TaskCard
                    task={task}
                    onComplete={() => completeTask(task.id)}
                  />
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      <FAB href="/tasks/new" />
      <BottomNav />
    </div>
  );
}