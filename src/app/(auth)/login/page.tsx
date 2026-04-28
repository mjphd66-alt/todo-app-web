'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Phone, Mail, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { useAuthStore } from '@/lib/store';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, error, clearError, isAuthenticated } = useAuthStore();

  const [loginType, setLoginType] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Redirect if already authenticated
  if (isAuthenticated) {
    router.push('/home');
    return null;
  }

  const handleLogin = async () => {
    const credentials = loginType === 'phone'
      ? { phone, password }
      : { email, password };

    await login(credentials);
    if (useAuthStore.getState().isAuthenticated) {
      router.push('/home');
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="gradient-primary px-6 pt-12 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <CheckCircle2 size={48} color="#fff" className="mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Todo App</h1>
          <p className="text-white/80">让生活井井有条</p>
        </motion.div>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {/* Type toggle */}
          <div className="flex mb-6 bg-gray-100 rounded-xl p-1">
            <button
              className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                loginType === 'phone' ? 'gradient-primary text-white' : 'text-text-secondary'
              }`}
              onClick={() => setLoginType('phone')}
            >
              手机号
            </button>
            <button
              className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                loginType === 'email' ? 'gradient-primary text-white' : 'text-text-secondary'
              }`}
              onClick={() => setLoginType('email')}
            >
              邓箱
            </button>
          </div>

          {/* Input fields */}
          {loginType === 'phone' ? (
            <Input
              label="手机号"
              placeholder="请输入手机号"
              value={phone}
              onChange={setPhone}
              type="tel"
              icon={<Phone size={20} />}
            />
          ) : (
            <Input
              label="邮箱"
              placeholder="请输入邮箱"
              value={email}
              onChange={setEmail}
              type="email"
              icon={<Mail size={20} />}
            />
          )}

          <div className="mt-4">
            <Input
              label="密码"
              placeholder="请输入密码"
              value={password}
              onChange={setPassword}
              type="password"
              icon={<Lock size={20} />}
              showPasswordToggle
            />
          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4"
            >
              <Card variant="filled" className="flex items-center gap-2 text-error bg-error/10">
                <AlertCircle size={18} />
                <span>{error}</span>
              </Card>
            </motion.div>
          )}

          {/* Forgot password */}
          <div className="mt-4 text-right">
            <Link href="/register" className="text-primary text-sm">
              忘记密码?
            </Link>
          </div>

          {/* Login button */}
          <div className="mt-6">
            <Button
              fullWidth
              size="large"
              loading={isLoading}
              onClick={handleLogin}
            >
              登录
            </Button>
          </div>

          {/* Register link */}
          <div className="mt-6 text-center">
            <span className="text-text-secondary">还没有账号? </span>
            <Link href="/register" className="text-primary font-medium">
              立即注册
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}