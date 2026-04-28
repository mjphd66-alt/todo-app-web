'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Calendar, ChevronRight } from 'lucide-react';
import { PriorityBadge } from './ui/PriorityBadge';
import { CategoryBadge } from './ui/CategoryBadge';
import { COLORS } from '@/lib/theme';

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    description?: string;
    status: 'pending' | 'completed' | 'archived';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    due_date?: string;
    due_time?: string;
    category?: { id: string; name: string; color: string };
    subtasks?: any[];
    tags?: any[];
  };
  onComplete?: () => void;
  onClick?: () => void;
}

export function TaskCard({ task, onComplete, onClick }: TaskCardProps) {
  const isCompleted = task.status === 'completed';
  const hasSubtasks = task.subtasks && task.subtasks.length > 0;
  const completedSubtasks = task.subtasks?.filter((s: any) => s.status === 'completed').length || 0;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return '今天';
    if (date.toDateString() === tomorrow.toDateString()) return '明天';
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && !isCompleted;

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      className="bg-card-bg rounded-xl p-4 card-shadow mb-3 tap-highlight cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        {/* Complete button */}
        <button
          className="mt-0.5 tap-highlight"
          onClick={(e) => {
            e.stopPropagation();
            onComplete?.();
          }}
        >
          {isCompleted ? (
            <CheckCircle2 size={22} color={COLORS.success} />
          ) : (
            <Circle size={22} color={COLORS.text.muted} strokeWidth={1.5} />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3
              className={`font-medium truncate ${
                isCompleted ? 'text-text-muted line-through' : 'text-text-primary'
              }`}
            >
              {task.title}
            </h3>
            <PriorityBadge priority={task.priority} size="small" />
          </div>

          {/* Due date */}
          {task.due_date && (
            <div className={`flex items-center gap-1 text-sm ${isOverdue ? 'text-error' : 'text-text-secondary'}`}>
              <Calendar size={14} />
              <span>{formatDate(task.due_date)}</span>
              {task.due_time && <span>{task.due_time}</span>}
            </div>
          )}

          {/* Category and subtasks */}
          <div className="flex items-center gap-2 mt-2">
            {task.category && <CategoryBadge category={task.category} size="small" />}
            {hasSubtasks && (
              <span className="text-xs text-text-muted">
                {completedSubtasks}/{task.subtasks!.length} 子任务
              </span>
            )}
          </div>
        </div>

        {/* Arrow */}
        <ChevronRight size={20} color={COLORS.text.muted} />
      </div>
    </motion.div>
  );
}