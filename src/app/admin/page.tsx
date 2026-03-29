'use client';
import { useState, useEffect } from 'react';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminShell from '@/components/admin/AdminShell';

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    const ok = sessionStorage.getItem('rareease-admin-auth') === '1';
    setAuthed(ok);
  }, []);

  // Add body class so global CSS can restore native cursor on admin pages
  useEffect(() => {
    document.body.classList.add('is-admin');
    return () => document.body.classList.remove('is-admin');
  }, []);

  const handleAuth   = () => setAuthed(true);
  const handleLogout = () => {
    sessionStorage.removeItem('rareease-admin-auth');
    setAuthed(false);
  };

  if (authed === null) return null;
  if (!authed) return <AdminLogin onAuth={handleAuth} />;
  return <AdminShell onLogout={handleLogout} />;
}
