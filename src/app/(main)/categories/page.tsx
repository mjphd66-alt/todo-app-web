'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Folder, Trash2, X } from 'lucide-react';
import { Card, Button } from '@/components/ui';
import { BottomNav } from '@/components';
import { useCategoriesStore } from '@/lib/store';
import { COLORS } from '@/lib/theme';

const presetColors = [
  COLORS.category.work,
  COLORS.category.study,
  COLORS.category.life,
  COLORS.category.health,
  '#EC4899',
  '#14B8A6',
  '#F97316',
  '#6B7280',
];

export default function CategoriesPage() {
  const { categories, fetchCategories, createCategory, updateCategory, deleteCategory, isLoading } = useCategoriesStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(presetColors[0]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async () => {
    if (!newName.trim()) {
      alert('请输入分类名称');
      return;
    }

    await createCategory({ name: newName, color: newColor });
    setShowCreateModal(false);
    setNewName('');
    setNewColor(presetColors[0]);
  };

  const handleDelete = async (id: string) => {
    if (confirm('确认删除此分类?')) {
      await deleteCategory(id);
    }
  };

  return (
    <div className="flex-1 flex flex-col pb-20">
      {/* Header */}
      <div className="gradient-primary px-6 pt-6 pb-4 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-xl font-bold text-white">分类管理</h1>
        </motion.div>
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-xl text-white tap-highlight"
        >
          <Plus size={18} />
          <span className="font-medium">新建</span>
        </motion.button>
      </div>

      {/* Categories list */}
      <div className="flex-1 px-6 py-4 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-text-muted">加载中...</p>
          </div>
        ) : categories.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-12 text-text-muted">
            <Folder size={48} className="mb-4 opacity-50" />
            <p>暂无分类</p>
            <p className="text-sm mt-2">点击上方按钮创建分类</p>
          </Card>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            {categories.map((cat, index) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: cat.color }}
                    >
                      <Folder size={20} color="#fff" />
                    </span>
                    <div>
                      <h3 className="font-medium text-text-primary">{cat.name}</h3>
                      <p className="text-sm text-text-muted">
                        {cat.task_count || 0} 个任务
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="p-2 tap-highlight text-error"
                  >
                    <Trash2 size={18} />
                  </button>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <BottomNav />

      {/* Create modal */}
      {showCreateModal && (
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
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">新建分类</h3>
              <button onClick={() => setShowCreateModal(false)} className="tap-highlight">
                <X size={24} className="text-text-muted" />
              </button>
            </div>

            {/* Name input */}
            <input
              type="text"
              placeholder="分类名称"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-gray-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary mb-4"
            />

            {/* Color picker */}
            <div className="mb-6">
              <p className="text-sm text-text-secondary mb-2">选择颜色</p>
              <div className="flex gap-2">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setNewColor(color)}
                    className={`w-8 h-8 rounded-full tap-highlight ${
                      newColor === color ? 'ring-2 ring-offset-2 ring-primary' : ''
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <Button variant="secondary" fullWidth onClick={() => setShowCreateModal(false)}>
                取消
              </Button>
              <Button fullWidth onClick={handleCreate} loading={isLoading}>
                创建
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}