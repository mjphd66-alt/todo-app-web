'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, TrendingUp, CheckCircle, Clock, PieChart } from 'lucide-react';
import { Card } from '@/components/ui';
import { BottomNav } from '@/components';
import { useStatsStore, useAuthStore } from '@/lib/store';
import { COLORS } from '@/lib/theme';

export default function StatsPage() {
  const { summary, daily, categoryStats, priorityStats, fetchStats, isLoading } = useStatsStore();
  const { isAuthenticated, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
    if (isAuthenticated) {
      fetchStats();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-text-secondary">请先登录</p>
      </div>
    );
  }

  // Mock data for demo
  const mockSummary = summary || {
    total_tasks: 15,
    completed_tasks: 8,
    pending_tasks: 7,
    completion_rate: 53,
    today_completed: 3,
    week_completed: 12,
    month_completed: 45,
  };

  const mockDaily = daily.length > 0 ? daily : [
    { date: '周一', completed: 3 },
    { date: '周二', completed: 5 },
    { date: '周三', completed: 2 },
    { date: '周四', completed: 4 },
    { date: '周五', completed: 6 },
    { date: '周六', completed: 3 },
    { date: '周日', completed: 1 },
  ];

  return (
    <div className="flex-1 flex flex-col pb-20">
      {/* Header */}
      <div className="gradient-primary px-6 pt-6 pb-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-xl font-bold text-white">统计</h1>
        </motion.div>
      </div>

      {/* Summary */}
      <div className="px-6 -mt-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-3"
        >
          <Card className="flex-1 gradient-primary text-white">
            <div className="flex items-center gap-2 mb-2">
              <BarChart2 size={18} />
              <span className="text-sm opacity-80">总任务</span>
            </div>
            <p className="text-2xl font-bold">{mockSummary.total_tasks}</p>
          </Card>
          <Card className="flex-1 gradient-success text-white">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle size={18} />
              <span className="text-sm opacity-80">已完成</span>
            </div>
            <p className="text-2xl font-bold">{mockSummary.completed_tasks}</p>
          </Card>
          <Card className="flex-1 bg-warning text-white">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={18} />
              <span className="text-sm opacity-80">待办</span>
            </div>
            <p className="text-2xl font-bold">{mockSummary.pending_tasks}</p>
          </Card>
        </motion.div>
      </div>

      {/* Completion rate */}
      <div className="px-6 mt-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="gradient-primary text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-2">完成率</h3>
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-sm opacity-80">今日</p>
                    <p className="font-bold">{mockSummary.today_completed}</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-80">本周</p>
                    <p className="font-bold">{mockSummary.week_completed}</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-80">本月</p>
                    <p className="font-bold">{mockSummary.month_completed}</p>
                  </div>
                </div>
              </div>
              <div className="relative w-20 h-20">
                <svg viewBox="0 0 36 36" className="w-full h-full">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="3"
                    strokeDasharray={`${mockSummary.completion_rate}, 100`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-bold">
                  {mockSummary.completion_rate}%
                </span>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Daily chart */}
      <div className="px-6 mt-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp size={20} className="text-primary" />
              近7天趋势
            </h3>
            <div className="h-32 flex items-end gap-2">
              {mockDaily.map((day: any, index: number) => {
                const height = Math.max(20, (day.completed / 10) * 100);
                return (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height }}
                      transition={{ delay: index * 0.1 }}
                      className="w-full gradient-primary rounded-t-lg mb-2"
                    />
                    <span className="text-xs text-text-muted">{day.date}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Priority stats */}
      <div className="px-6 mt-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <PieChart size={20} className="text-primary" />
              优先级分布
            </h3>
            <div className="space-y-3">
              {[
                { label: '紧急', color: COLORS.priority.urgent, percent: 10 },
                { label: '高', color: COLORS.priority.high, percent: 20 },
                { label: '中', color: COLORS.priority.medium, percent: 40 },
                { label: '低', color: COLORS.priority.low, percent: 30 },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className="text-sm text-text-secondary w-12">{item.label}</span>
                  <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percent}%` }}
                      transition={{ delay: 0.5 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                  </div>
                  <span className="text-sm text-text-muted">{item.percent}%</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
}