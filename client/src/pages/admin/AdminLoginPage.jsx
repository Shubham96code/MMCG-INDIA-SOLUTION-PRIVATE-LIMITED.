import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import { BRAND } from '../../data/siteData';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { InputField } from '../../components/ui/FormFields';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { login } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your administrator email and password.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Unable to sign in. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mmcg-dark-scope relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#101321] px-5 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-[18%] h-[360px] w-[360px] rounded-full bg-[#19A987]/18 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-60px] right-[14%] h-[300px] w-[300px] rounded-full bg-[#A99BFF]/14 blur-[110px]"
      />
      <div className="relative z-10 w-full max-w-[440px] rounded-[22px] border border-white/12 bg-[#151B2E]/90 p-8 backdrop-blur-xl shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
        <div className="text-center">
          <Link to="/" className="mmcg-logo-pill inline-flex justify-center rounded-full px-4 py-2" aria-label="Return to MMCG Home">
            <img
              src={BRAND.logoHorizontal}
              alt="MMCG India Solution Private Limited"
              width="1497"
              height="331"
              className="h-9 w-auto object-contain aspect-[1497/331]"
            />
          </Link>
          <div className="mt-5 flex justify-center">
            <Badge tone="emerald">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Founder CRM Portal
            </Badge>
          </div>
          <h1 className="mt-3 text-[1.45rem] font-semibold text-[#123B45]">
            Administrator Sign In
          </h1>
          <p className="mt-1.5 text-[0.86rem] text-[#718096]">
            Role-based access for authorized MMCG founders. No public registration.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[0.85rem] text-[#b91c1c]"
            >
              {error}
            </div>
          )}

          <InputField
            id="admin-email"
            label="Official Email"
            type="email"
            required
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="founder@mmcg.local"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="flex flex-col">
            <label htmlFor="admin-password" className="mb-1.5 text-[0.875rem] font-medium text-[#123B45]">
              Password <span className="text-[#b91c1c]" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[48px] w-full rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 pr-12 text-[#293638] transition-colors hover:border-[#94a3b8] focus:border-[#123B45] focus:outline-none focus:ring-2 focus:ring-[#123B45]/12"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-lg text-[#718096] hover:text-[#123B45]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {submitting ? 'Signing In...' : 'Sign In to CRM'}
          </Button>
        </form>

        {/* Quick Demo Access (only works when backend is in offline demo preview mode) */}
        <div className="mt-5 rounded-[12px] border border-[#d6e6ff] bg-[#EAF3FF]/60 p-3.5">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.07em] text-[#123B45]">
            Quick Demo Preview Access
          </p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {[
              ['Super Admin', 'founder@mmcg.local'],
              ['Training Lead', 'training@mmcg.local'],
              ['Placement Lead', 'placement@mmcg.local'],
              ['Operations Lead', 'operations@mmcg.local'],
            ].map(([label, demoEmail]) => (
              <button
                key={demoEmail}
                type="button"
                onClick={async () => {
                  setEmail(demoEmail);
                  setPassword('FounderPass@123');
                  setError('');
                  setSubmitting(true);
                  try {
                    await login(demoEmail, 'FounderPass@123');
                    navigate('/admin/dashboard', { replace: true });
                  } catch (err) {
                    setError(err?.response?.data?.message || 'Unable to sign in.');
                  } finally {
                    setSubmitting(false);
                  }
                }}
                className="rounded-lg border border-white bg-white/90 px-2.5 py-1.5 text-[0.74rem] font-semibold text-[#123B45] transition-colors hover:bg-white hover:text-[#19A987]"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#E8EDF2] pt-4 text-[0.82rem]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-[#718096] hover:text-[#123B45]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Public Website
          </Link>
          <Link to="/portal/login" className="font-medium text-[#0F766E] hover:text-[#123B45]">
            Student / College / Industry Login
          </Link>
        </div>
      </div>
    </div>
  );
}
export default AdminLoginPage;
