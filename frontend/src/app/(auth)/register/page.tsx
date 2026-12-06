'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Layers } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [name, setName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [email, setEmail] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    login(email || 'aarav@worksphere.io');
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

        <h1 className="text-2xl font-bold text-slate-900">Create your organization</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Set up a multi-tenant workspace for your engineering & product teams.
        </p>

        <form onSubmit={handleRegister} className="space-y-4">
          <Input
            label="Full Name"
            required
            placeholder="Arpita Gupta"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Organization Name"
            required
            placeholder="Acme Tech Solutions"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
          />
          <Input
            label="Work Email"
            type="email"
            required
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input label="Password" type="password" required placeholder="••••••••" />

          <Button type="submit" className="w-full">
            Launch Workspace
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-indigo-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}