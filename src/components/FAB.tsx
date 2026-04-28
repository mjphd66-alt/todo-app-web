'use client';

import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import Link from 'next/link';

interface FABProps {
  href?: string;
  onClick?: () => void;
}

export function FAB({ href = '/tasks/new', onClick }: FABProps) {
  const content = (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center card-shadow-lg tap-highlight"
      onClick={onClick}
    >
      <Plus size={28} color="#fff" strokeWidth={2.5} />
    </motion.button>
  );

  if (onClick) {
    return <div className="fixed bottom-20 right-4 z-40">{content}</div>;
  }

  return (
    <Link href={href} className="fixed bottom-20 right-4 z-40">
      {content}
    </Link>
  );
}