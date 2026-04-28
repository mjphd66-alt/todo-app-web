'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Phone, Mail, Lock, User, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { useAuthStore } from '@/lib/store';

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading, error, clearError, isAuthenticated } = useAuthStore();

  const [registerType, setRegisterType] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [codeSending, setCodeSending] = useState(false);

  // Redirect if already authenticated
  if (isAuthenticated) {
    router.push('/home');
    return null;
  }

  const handleSendCode = async () => {
    setCodeSending(true);
    // Simulate sending code
    setTimeout(() => {
      setCodeSending(false);
      alert('验证码已发送');
    }, 1000);
  };

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      useAuthStore.setState({ error: '两次密码不一致' });
      return;
    }

    const data = registerType === 'phone'
      ? { phone, password, nickname, code }
      : { email, password, nickname, code };

    await register(data);
    if (useAuthStore.getState().isAuthenticated) {
      router.push('/home');
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 flex items-center gap-4">
        <button onClick={() => router.back()} className="tap-highlight">
          <ArrowLeft size={24} className="text-text-primary" />
        </button>
        <h1 className="text-lg font-semibold">注册账号</h1>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 py-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Type toggle */}
          <div className="flex mb-6 bg-gray-100 rounded-xl p-1">
            <button
              className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                registerType === 'phone' ? 'gradient-primary text-white' : 'text-text-secondary'
              }`}
              onClick={() => setRegisterType('phone')}
            >
              手机号
            </button>
            <button
              className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                registerType === 'email' ? 'gradient-primary text-white' : 'text-text-secondary'
              }`}
              onClick={() => setRegisterType('email')}
            >
              邮箱
            </button>
          </div>

          {/* Input fields */}
          {registerType === 'phone' ? (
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

          {/* Verification code */}
          <div className="mt-4 flex gap-3">
            <div className="flex-1">
              <Input
                placeholder="验证码"
                value={code}
                onChange={setCode}
                type="number"
                maxLength={6}
              />
            </div>
            <Button
              variant="outline"
              size="small"
              loading={codeSending}
              onClick={handleSendCode}
              className="w-24"
            >
              获取验证码
            </Button>
          </div>

          {/* Nickname */}
          <div className="mt-4">
            <Input
              label="昵称"
              placeholder="请输入昵称"
              value={nickname}
              onChange={setNickname}
              icon={<User size={20} />}
            />
          </div>

          {/* Password */}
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

          <div className="mt-4">
            <Input
              label="确认密码"
              placeholder="请再次输入密码"
              value={confirmPassword}
              onChange={setConfirmPassword}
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

          {/* Register button */}
          <div className="mt-6">
            <Button
              fullWidth
              size="large"
              loading={isLoading}
              onClick={handleRegister}
            >
              注册
            </Button>
          </div>

          {/* Login link */}
          <div className="mt-6 text-center">
            <span className="text-text-secondary">已有账号? </span>
            <Link href="/login" className="text-primary font-medium">
              立即登录
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}