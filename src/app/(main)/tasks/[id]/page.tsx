'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Circle, Trash2, Edit2, Calendar, Clock, Repeat, Folder, ChevronRight } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui';
import { PriorityBadge, CategoryBadge } from '@/components/ui';
import { useTasksStore, useCategoriesStore } from '@/lib/store';
import { COLORS } from '@/lib/theme';

const priorityOptions = ['low', 'medium', 'high', 'urgent'] as const;

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params.id as string;

  const { currentTask, fetchTask, updateTask, deleteTask, completeTask, uncompleteTask, isLoading } = useTasksStore();
  const { categories } = useCategoriesStore();

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPriorityPicker, setShowPriorityPicker] = useState(false);

  useEffect(() => {
    fetchTask(taskId);
  }, [taskId]);

  useEffect(() => {
    if (currentTask) {
      setTitle(currentTask.title);
      setDescription(currentTask.description || '');
      setPriority(currentTask.priority);
    }
  }, [currentTask]);

  if (!currentTask && !isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-text-muted">任务不存在</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-text-muted">加载中...</p>
      </div>
    );
  }

  const handleSave = async () => {
    await updateTask(taskId, { title, description, priority });
    setIsEditing(false);
  };

  const handleDelete = async () => {
    await deleteTask(taskId);
    router.push('/tasks');
  };

  const handleComplete = () => {
    if (currentTask!.status === 'completed') {
      uncompleteTask(taskId);
    } else {
      completeTask(taskId);
    }
  };

  const isCompleted = currentTask?.status === 'completed';
  const category = currentTask?.category || categories.find((c) => c.id === currentTask?.category_id);

  return (
    <div className="flex-1 flex flex-col pb-20">
      {/* Header */}
      <div className="px-4 py-4 flex items-center justify-between border-b border-card-border">
        <button onClick={() => router.back()} className="tap-highlight">
          <ArrowLeft size={24} className="text-text-primary" />
        </button>
        <h1 className="text-lg font-semibold">任务详情</h1>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="tap-highlight"
        >
          <Edit2 size={20} className={isEditing ? 'text-primary' : 'text-text-muted'} />
        </button>
      </div>

      {/* Status banner */}
      <div className={`${isCompleted ? 'gradient-success' : 'gradient-primary'} px-6 py-4`}>
        <button
          onClick={handleComplete}
          className="flex items-center gap-3 tap-highlight"
        >
          {isCompleted ? (
            <CheckCircle2 size={24} color="#fff" />
          ) : (
            <Circle size={24} color="#fff" strokeWidth={2} />
          )}
          <span className="text-white font-medium">
            {isCompleted ? '已完成' : '标记为完成'}
          </span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Title */}
          <Card>
            {isEditing ? (
              <Input
                placeholder="任务标题"
                value={title}
                onChange={setTitle}
              />
            ) : (
              <div className="flex items-center gap-2">
                <h2 className={`text-lg font-medium ${isCompleted ? 'text-text-muted line-through' : 'text-text-primary'}`}>
                  {currentTask!.title}
                </h2>
                <PriorityBadge priority={currentTask!.priority} size="small" />
              </div>
            )}
          </Card>

          {/* Description */}
          <Card>
            {isEditing ? (
              <Input
                placeholder="添加描述..."
                value={description}
                onChange={setDescription}
                multiline
                rows={4}
              />
            ) : (
              <p className="text-text-secondary">
                {currentTask!.description || '暂无描述'}
              </p>
            )}
          </Card>

          {/* Details */}
          <Card className="space-y-4">
            {/* Priority */}
            <div
              className="flex items-center justify-between"
              onClick={() => isEditing && setShowPriorityPicker(true)}
            >
              <span className="text-text-secondary">优先级</span>
              {isEditing ? (
                <PriorityBadge priority={priority} />
              ) : (
                <PriorityBadge priority={currentTask!.priority} />
              )}
            </div>

            {/* Due date */}
            {currentTask!.due_date && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar size={18} className="text-primary" />
                  <span className="text-text-secondary">截止日期</span>
                </div>
                <span className="text-text-primary">
                  {new Date(currentTask!.due_date).toLocaleDateString('zh-CN')}
                  {currentTask!.due_time && ` ${currentTask!.due_time}`}
                </span>
              </div>
            )}

            {/* Category */}
            {category && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Folder size={18} className="text-primary" />
                  <span className="text-text-secondary">分类</span>
                </div>
                <CategoryBadge category={category} size="small" />
              </div>
            )}

            {/* Repeat */}
            {currentTask!.repeat_type && currentTask!.repeat_type !== 'none' && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Repeat size={18} className="text-primary" />
                  <span className="text-text-secondary">重复</span>
                </div>
                <span className="text-text-primary">
                  {currentTask!.repeat_type === 'daily' ? '每天' :
                   currentTask!.repeat_type === 'weekly' ? '每周' :
                   currentTask!.repeat_type === 'monthly' ? '每月' : '每年'}
                </span>
              </div>
            )}

            {/* Created time */}
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">创建时间</span>
              <span className="text-text-muted text-sm">
                {new Date(currentTask!.created_at).toLocaleString('zh-CN')}
              </span>
            </div>
          </Card>

          {/* Save button when editing */}
          {isEditing && (
            <Button fullWidth onClick={handleSave} loading={isLoading}>
              保存修改
            </Button>
          )}

          {/* Delete button */}
          <Button
            variant="outline"
            fullWidth
            className="border-error text-error"
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Trash2 size={18} className="mr-2" />
            删除任务
          </Button>
        </motion.div>
      </div>

      {/* Priority picker modal */}
      {showPriorityPicker && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 z-50"
          onClick={() => setShowPriorityPicker(false)}
        >
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="absolute bottom-0 left-0 right-0 bg-card-bg rounded-t-2xl p-6"
          >
            <h3 className="text-lg font-semibold mb-4">选择优先级</h3>
            <div className="flex gap-3">
              {priorityOptions.map((p) => (
                <PriorityBadge
                  key={p}
                  priority={p}
                  selected={priority === p}
                  onClick={() => {
                    setPriority(p);
                    setShowPriorityPicker(false);
                  }}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Delete confirm modal */}
      {showDeleteConfirm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-6"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-card-bg rounded-2xl p-6 w-full max-w-sm"
          >
            <div className="flex items-center justify-center mb-4">
              <Trash2 size={48} className="text-error" />
            </div>
            <h3 className="text-lg font-semibold text-center mb-2">确认删除?</h3>
            <p className="text-text-secondary text-center mb-6">删除后将无法恢复此任务</p>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                fullWidth
                onClick={() => setShowDeleteConfirm(false)}
              >
                取消
              </Button>
              <Button
                fullWidth
                className="gradient-error"
                onClick={handleDelete}
              >
                删除
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}