'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User, Bell, Shield, HelpCircle, Info, ChevronRight, LogOut, Moon, Globe } from 'lucide-react';
import { Card, Button } from '@/components/ui';
import { BottomNav } from '@/components';
import { useAuthStore } from '@/lib/store';

interface SettingItemProps {
  icon: React.ReactNode;
  title: string;
  value?: string;
  onClick?: () => void;
}

function SettingItem({ icon, title, value, onClick }: SettingItemProps) {
  return (
    <div
      className="flex items-center justify-between py-3 tap-highlight cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
          {icon}
        </span>
        <span className="text-text-primary">{title}</span>
      </div>
      <div className="flex items-center gap-2">
        {value && <span className="text-text-muted">{value}</span>}
        <ChevronRight size={20} className="text-text-muted" />
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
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
      {/* Profile header */}
      <div className="gradient-primary px-6 pt-8 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
            <User size={32} color="#fff" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user?.nickname || '用户'}</h2>
            <p className="text-white/80">
              {user?.phone || user?.email || '未设置联系方式'}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Settings sections */}
      <div className="flex-1 px-6 py-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          {/* Account */}
          <Card padding="none" className="divide-y divide-card-border">
            <div className="px-4 py-2">
              <h3 className="text-sm font-medium text-text-secondary">账号设置</h3>
            </div>
            <div className="px-4">
              <SettingItem
                icon={<User size={18} className="text-primary" />}
                title="修改资料"
                onClick={() => alert('功能开发中')}
              />
              <SettingItem
                icon={<Shield size={18} className="text-primary" />}
                title="修改密码"
                onClick={() => alert('功能开发中')}
              />
              <SettingItem
                icon={<Bell size={18} className="text-primary" />}
                title="绑定手机/邮箱"
                onClick={() => alert('功能开发中')}
              />
            </div>
          </Card>

          {/* Notifications */}
          <Card padding="none" className="divide-y divide-card-border">
            <div className="px-4 py-2">
              <h3 className="text-sm font-medium text-text-secondary">通知设置</h3>
            </div>
            <div className="px-4">
              <SettingItem
                icon={<Bell size={18} className="text-warning" />}
                title="任务提醒"
                value="已开启"
                onClick={() => alert('功能开发中')}
              />
              <SettingItem
                icon={<Bell size={18} className="text-error" />}
                title="逾期提醒"
                value="已开启"
                onClick={() => alert('功能开发中')}
              />
              <SettingItem
                icon={<Bell size={18} className="text-primary" />}
                title="每日汇总"
                value="已关闭"
                onClick={() => alert('功能开发中')}
              />
            </div>
          </Card>

          {/* Other */}
          <Card padding="none" className="divide-y divide-card-border">
            <div className="px-4 py-2">
              <h3 className="text-sm font-medium text-text-secondary">其他设置</h3>
            </div>
            <div className="px-4">
              <SettingItem
                icon={<Moon size={18} className="text-primary" />}
                title="主题"
                value="跟随系统"
                onClick={() => alert('功能开发中')}
              />
              <SettingItem
                icon={<Globe size={18} className="text-primary" />}
                title="语言"
                value="简体中文"
                onClick={() => alert('功能开发中')}
              />
              <SettingItem
                icon={<Info size={18} className="text-primary" />}
                title="关于"
                onClick={() => alert('Todo App v1.0.0')}
              />
              <SettingItem
                icon={<HelpCircle size={18} className="text-primary" />}
                title="帮助"
                onClick={() => alert('功能开发中')}
              />
            </div>
          </Card>

          {/* Logout */}
          <Button
            variant="outline"
            fullWidth
            className="border-error text-error"
            onClick={handleLogout}
          >
            <LogOut size={18} className="mr-2" />
            退出登录
          </Button>

          {/* Version */}
          <p className="text-center text-text-muted text-sm">
            Todo App v1.0.0
          </p>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
}