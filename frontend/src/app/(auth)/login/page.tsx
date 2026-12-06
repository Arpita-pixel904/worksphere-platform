'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Layers } from 'lucide-react';
import { loginSchema, LoginFormValues } from '@/lib/validations';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'aarav@worksphere.io',
      password: 'password123',
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    login(data.email);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-slate-900">WorkSphere</span>
        </div>

        <h1 className="text-2xl font-bold text-slate-900">Sign in to your workspace</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Enter your credentials to access your organization projects.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Work Email"
            type="email"
            placeholder="aarav@worksphere.io"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" className="w-full">
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an organization yet?{' '}
          <Link href="/register" className="font-semibold text-indigo-600 hover:underline">
            Create workspace
          </Link>
        </p>
      </div>
    </div>
  );
}