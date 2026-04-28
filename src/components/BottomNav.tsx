'use client';

import { motion } from 'framer-motion';
import { Home, CheckCircle, Folder, BarChart2, Settings } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { name: '首页', href: '/home', icon: Home },
  { name: '任务', href: '/tasks', icon: CheckCircle },
  { name: '分类', href: '/categories', icon: Folder },
  { name: '统计', href: '/stats', icon: BarChart2 },
  { name: '设置', href: '/settings', icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card-bg border-t border-card-border safe-bottom z-50">
      <div className="max-w-[480px] mx-auto flex justify-around items-center h-14">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/');
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex flex-col items-center justify-center w-16 tap-highlight"
            >
              <motion.div
                whileTap={{ scale: 0.9 }}
                className={`flex flex-col items-center ${isActive ? 'text-primary' : 'text-text-muted'}`}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
                <span className="text-xs mt-1">{tab.name}</span>
              </motion.div>
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute -top-1 w-8 h-1 rounded-full gradient-primary"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}