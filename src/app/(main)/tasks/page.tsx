'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, X, CheckCircle, Clock, Archive, Inbox, Calendar } from 'lucide-react';
import { useAuthStore, useTasksStore, useCategoriesStore } from '@/lib/store';
import { BottomNav, FAB, TaskCard } from '@/components';
import { Card, Input, Button } from '@/components/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const statusTabs = [
  { key: '', label: '全部', icon: Inbox },
  { key: 'pending', label: '待办', icon: Clock },
  { key: 'completed', label: '已完成', icon: CheckCircle },
  { key: 'archived', label: '已归档', icon: Archive },
];

export default function TasksPage() {
  const router = useRouter();
  const { isAuthenticated, checkAuth } = useAuthStore();
  const { tasks, fetchTasks, completeTask, uncompleteTask, filter, setFilter, isLoading } = useTasksStore();
  const { categories, fetchCategories } = useCategoriesStore();

  const [search, setSearch] = useState('');
  const [activeStatus, setActiveStatus] = useState('');

  useEffect(() => {
    checkAuth();
    if (isAuthenticated) {
      fetchCategories();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks({ status: activeStatus, search });
    }
  }, [activeStatus, search, isAuthenticated]);

  const handleComplete = (task: any) => {
    if (task.status === 'completed') {
      uncompleteTask(task.id);
    } else {
      completeTask(task.id);
    }
  };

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
      <div className="gradient-primary px-6 pt-6 pb-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-xl font-bold text-white mb-4">任务列表</h1>

          {/* Search */}
          <div className="relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60" />
            <input
              type="text"
              placeholder="搜索任务..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/20 text-white placeholder:text-white/60 rounded-xl pl-12 pr-4 py-3 outline-none"
            />
            {search && (
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2"
                onClick={() => setSearch('')}
              >
                <X size={18} className="text-white/60" />
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Status tabs */}
      <div className="px-6 py-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex gap-2 overflow-x-auto scrollbar-hide"
        >
          {statusTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeStatus === tab.key;

            return (
              <button
                key={tab.key}
                onClick={() => setActiveStatus(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  isActive ? 'gradient-primary text-white' : 'bg-gray-100 text-text-secondary'
                }`}
              >
                <Icon size={16} />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </motion.div>
      </div>

      {/* Tasks list */}
      <div className="flex-1 px-6 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-text-muted">加载中...</p>
          </div>
        ) : tasks.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12 text-text-muted">
            <Calendar size={48} className="mb-4 opacity-50" />
            <p>没有找到任务</p>
            <Link href="/tasks/new" className="text-primary mt-2">添加新任务</Link>
          </Card>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {tasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/tasks/${task.id}`}>
                  <TaskCard
                    task={task}
                    onComplete={() => handleComplete(task)}
                  />
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <FAB href="/tasks/new" />
      <BottomNav />
    </div>
  );
}