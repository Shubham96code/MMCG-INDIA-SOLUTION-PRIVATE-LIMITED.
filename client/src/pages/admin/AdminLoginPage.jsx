import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Eye, EyeOff, Loader2, ShieldCheck, ArrowLeft } from 'lucide-react';
import { BRAND } from '../../data/siteData';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Button } from '../../components/ui/Button';
import { InputField } from '../../components/ui/FormFields';
import { EASE_PREMIUM } from '../../components/ui/MotionPrimitives';

const FOUNDER_PRESETS = [
  { label: 'Founder 1', email: 'founder@mmcg.local' },
  { label: 'Founder 2', email: 'founder2@mmcg.local' },
  { label: 'Founder 3', email: 'placement@mmcg.local' },
  { label: 'Founder 4', email: 'operations@mmcg.local' },
];

export function AdminLoginPage() {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your administrator email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#F7F5EF] px-5 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_PREMIUM }}
        className="w-full max-w-[460px] rounded-[20px] border border-[#E5E1D8] bg-white p-8 shadow-[0_18px_48px_rgba(24,59,53,0.08)]"
      >
        <div className="text-center">
          <img
            src={BRAND.logoHorizontal}
            alt="MMCG India Solution Private Limited"
            width="1497"
            height="331"
            className="mx-auto h-9 w-auto object-contain aspect-[1497/331]"
          />
          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#E4D3AA] bg-[#F6F0E2] px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[#7C6330]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private Founder Console
          </div>
          <h1 className="mt-3 font-display text-[1.45rem] font-semibold text-[#183B35]">
            Four Founders — Equal Super Admin
          </h1>
          <p className="mt-1 text-[0.84rem] text-[#5D645F]">
            All four accounts share identical SUPER_ADMIN permissions with individual activity logs. No public registration.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <p role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[0.82rem] text-[#991b1b]">
              {error}
            </p>
          )}
          <InputField id="admin-email" label="Founder Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="founder@mmcg.local" />
          <div>
            <label htmlFor="admin-pass" className="mb-1.5 block text-[0.82rem] font-semibold text-[#183B35]">Password</label>
            <div className="relative">
              <input
                id="admin-pass"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-[10px] border border-[#E5E1D8] bg-white px-3.5 pr-11 text-[0.9rem] focus:border-[#183B35] focus:outline-none"
              />
              <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5D645F] hover:text-[#183B35]">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <Button type="submit" disabled={submitting} size="lg" className="w-full">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In to Super Admin CRM
          </Button>
        </form>

        <div className="mt-6 rounded-xl border border-[#E5E1D8] bg-[#F7F5EF] p-3.5">
          <p className="text-[0.72rem] font-bold uppercase tracking-wider text-[#7C6330]">
            Equal SUPER_ADMIN Accounts (Demo Fill)
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {FOUNDER_PRESETS.map((f) => (
              <button
                key={f.email}
                type="button"
                onClick={() => { setEmail(f.email); setPassword('FounderPass@123'); }}
                className="rounded-lg border border-[#E5E1D8] bg-white px-2.5 py-2 text-left text-[0.74rem] transition-colors hover:border-[#C6A96B]"
              >
                <span className="block font-semibold text-[#183B35]">{f.label}</span>
                <span className="block truncate text-[#5D645F]">{f.email}</span>
              </button>
            ))}
          </div>
        </div>

        <Link to="/" className="mt-5 flex items-center justify-center gap-1.5 text-[0.82rem] font-medium text-[#5D645F] hover:text-[#183B35]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Website
        </Link>
      </motion.div>
    </div>
  );
}
export default AdminLoginPage;
