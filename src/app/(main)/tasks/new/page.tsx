'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { X, Calendar, Clock, Repeat, Folder, ChevronRight, Save } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { PriorityBadge } from '@/components/ui';
import { useTasksStore, useCategoriesStore } from '@/lib/store';
import { COLORS } from '@/lib/theme';

const priorityOptions = ['low', 'medium', 'high', 'urgent'] as const;
const repeatOptions = [
  { key: 'none', label: '不重复' },
  { key: 'daily', label: '每天' },
  { key: 'weekly', label: '每周' },
  { key: 'monthly', label: '每月' },
  { key: 'yearly', label: '每年' },
];

export default function NewTaskPage() {
  const router = useRouter();
  const { createTask, isLoading } = useTasksStore();
  const { categories } = useCategoriesStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [repeatType, setRepeatType] = useState('none');
  const [categoryId, setCategoryId] = useState('');

  const [showPriorityPicker, setShowPriorityPicker] = useState(false);
  const [showRepeatPicker, setShowRepeatPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      alert('请输入任务标题');
      return;
    }

    const task = await createTask({
      title,
      description,
      priority,
      due_date: dueDate,
      due_time: dueTime,
      repeat_type: repeatType,
      category_id: categoryId,
    });

    router.push('/tasks');
  };

  const selectedCategory = categories.find((c) => c.id === categoryId);

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 flex items-center justify-between border-b border-card-border">
        <button onClick={() => router.back()} className="tap-highlight">
          <X size={24} className="text-text-primary" />
        </button>
        <h1 className="text-lg font-semibold">新建任务</h1>
        <button
          onClick={handleSave}
          disabled={isLoading}
          className="text-primary font-medium tap-highlight"
        >
          {isLoading ? '保存中...' : '保存'}
        </button>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 py-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Title */}
          <Input
            placeholder="任务标题"
            value={title}
            onChange={setTitle}
          />

          {/* Description */}
          <Input
            placeholder="添加描述..."
            value={description}
            onChange={setDescription}
            multiline
            rows={3}
          />

          {/* Priority */}
          <Card
            variant="outlined"
            className="flex items-center justify-between"
            onClick={() => setShowPriorityPicker(true)}
          >
            <div className="flex items-center gap-3">
              <PriorityBadge priority={priority} />
              <span className="text-text-secondary">优先级</span>
            </div>
            <ChevronRight size={20} className="text-text-muted" />
          </Card>

          {/* Due date/time */}
          <div className="flex gap-3">
            <Card variant="outlined" className="flex-1 flex items-center gap-3">
              <Calendar size={20} className="text-primary" />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="bg-transparent outline-none text-text-primary w-full"
              />
            </Card>
            <Card variant="outlined" className="flex-1 flex items-center gap-3">
              <Clock size={20} className="text-primary" />
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="bg-transparent outline-none text-text-primary w-full"
              />
            </Card>
          </div>

          {/* Repeat */}
          <Card
            variant="outlined"
            className="flex items-center justify-between"
            onClick={() => setShowRepeatPicker(true)}
          >
            <div className="flex items-center gap-3">
              <Repeat size={20} className="text-primary" />
              <span className="text-text-secondary">
                {repeatOptions.find((r) => r.key === repeatType)?.label}
              </span>
            </div>
            <ChevronRight size={20} className="text-text-muted" />
          </Card>

          {/* Category */}
          <Card
            variant="outlined"
            className="flex items-center justify-between"
            onClick={() => setShowCategoryPicker(true)}
          >
            <div className="flex items-center gap-3">
              <Folder size={20} className="text-primary" />
              <span className="text-text-secondary">
                {selectedCategory?.name || '选择分类'}
              </span>
            </div>
            <ChevronRight size={20} className="text-text-muted" />
          </Card>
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
            onClick={(e) => e.stopPropagation()}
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

      {/* Repeat picker modal */}
      {showRepeatPicker && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 z-50"
          onClick={() => setShowRepeatPicker(false)}
        >
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="absolute bottom-0 left-0 right-0 bg-card-bg rounded-t-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-4">选择重复方式</h3>
            <div className="space-y-2">
              {repeatOptions.map((opt) => (
                <button
                  key={opt.key}
                  className={`w-full py-3 px-4 rounded-xl text-left ${
                    repeatType === opt.key ? 'bg-primary text-white' : 'bg-gray-100 text-text-primary'
                  }`}
                  onClick={() => {
                    setRepeatType(opt.key);
                    setShowRepeatPicker(false);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Category picker modal */}
      {showCategoryPicker && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 z-50"
          onClick={() => setShowCategoryPicker(false)}
        >
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="absolute bottom-0 left-0 right-0 bg-card-bg rounded-t-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-4">选择分类</h3>
            <div className="space-y-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`w-full py-3 px-4 rounded-xl flex items-center gap-3 ${
                    categoryId === cat.id ? 'bg-gray-200' : 'bg-gray-100'
                  }`}
                  onClick={() => {
                    setCategoryId(cat.id);
                    setShowCategoryPicker(false);
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}