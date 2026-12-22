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
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F7F5EF] px-5 py-12">
      <div className="w-full max-w-[460px] rounded-[18px] border border-[#E5E1D8] bg-white p-8 shadow-[0_1px_2px_rgba(24,59,53,0.04),0_16px_40px_rgba(24,59,53,0.06)]">
        <div className="text-center">
          <Link to="/" className="inline-flex justify-center" aria-label="Return to MMCG Home">
            <img
              src={BRAND.logoHorizontal}
              alt="MMCG India Solution Private Limited"
              width="1497"
              height="331"
              className="h-9 w-auto object-contain aspect-[1497/331]"
            />
          </Link>
          <div className="mt-5 flex justify-center">
            <Badge tone="gold">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Four Founders · Equal Super Admin
            </Badge>
          </div>
          <h1 className="mt-3 text-[1.45rem] font-semibold text-[#183B35]">
            Administrator Sign In
          </h1>
          <p className="mt-1.5 text-[0.86rem] text-[#5D645F]">
            Four independent founder accounts — identical Super Admin access. No public registration.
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
            label="Official Founder Email"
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
            <label htmlFor="admin-password" className="mb-1.5 text-[0.875rem] font-medium text-[#183B35]">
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
                className="min-h-[48px] w-full rounded-[10px] border border-[#d6d1c6] bg-white px-3.5 pr-12 text-[#252925] transition-colors hover:border-[#C6A96B] focus:border-[#183B35] focus:outline-none focus:ring-2 focus:ring-[#183B35]/12"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-lg text-[#5D645F] hover:text-[#183B35]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {submitting ? 'Signing In...' : 'Sign In to Platform CRM'}
          </Button>
        </form>

        {/* Equal 4-Founder Demo Preview Access */}
        <div className="mt-5 rounded-[12px] border border-[#E4D3AA] bg-[#F6F0E2]/70 p-3.5">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.07em] text-[#7C6330]">
            Quick Demo Preview Access (All Equal SUPER_ADMIN)
          </p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {[
              ['Founder 1 (Super Admin)', 'founder@mmcg.local'],
              ['Founder 2 (Super Admin)', 'training@mmcg.local'],
              ['Founder 3 (Super Admin)', 'placement@mmcg.local'],
              ['Founder 4 (Super Admin)', 'operations@mmcg.local'],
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
                className="rounded-lg border border-[#E5E1D8] bg-white px-2.5 py-2 text-[0.73rem] font-semibold text-[#183B35] transition-colors hover:border-[#C6A96B] hover:bg-[#F7F5EF]"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#E5E1D8] pt-4 text-[0.82rem]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-[#5D645F] hover:text-[#183B35]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Public Website
          </Link>
          <Link to="/portal/login" className="font-medium text-[#7C6330] hover:text-[#183B35]">
            Stakeholder Portals
          </Link>
        </div>
      </div>
    </div>
  );
}
export default AdminLoginPage;
