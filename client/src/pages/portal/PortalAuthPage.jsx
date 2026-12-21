import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  GraduationCap,
  Building2,
  Briefcase,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { BRAND } from '../../data/siteData';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Button } from '../../components/ui/Button';
import { InputField } from '../../components/ui/FormFields';
import { EASE_PREMIUM } from '../../components/ui/MotionPrimitives';

const ROLES = [
  { key: 'STUDENT', label: 'Student', icon: GraduationCap, activeBg: 'bg-[#EAF3FF] border-[#3b82f6] text-[#123B45]' },
  { key: 'COLLEGE', label: 'College / TPO', icon: Building2, activeBg: 'bg-[#E6F7F2] border-[#19A987] text-[#0F766E]' },
  { key: 'INDUSTRY', label: 'Industry / HR', icon: Briefcase, activeBg: 'bg-[#FCE7F3] border-[#db2777] text-[#9D174D]' },
];

function homePathForRole(role) {
  if (role === 'COLLEGE') return '/portal/college';
  if (role === 'INDUSTRY') return '/portal/industry';
  return '/portal/student';
}

export function PortalAuthPage({ mode = 'login' }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, register } = usePortalAuth();

  const initialRole = ['STUDENT', 'COLLEGE', 'INDUSTRY'].includes(
    (searchParams.get('role') || '').toUpperCase()
  )
    ? searchParams.get('role').toUpperCase()
    : 'STUDENT';

  const [role, setRole] = useState(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [location, setLocation] = useState('');
  const [qualification, setQualification] = useState('');
  const [industry, setIndustry] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }
    if (isRegister && !fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (isRegister && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const user = isRegister
        ? await register({
            role,
            fullName: fullName.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
            organizationName: organizationName.trim(),
            location: location.trim(),
            qualification: qualification.trim(),
            industry: industry.trim(),
          })
        : await login(email.trim(), password);

      navigate(homePathForRole(user.role), { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Unable to authenticate. Please verify your details.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mmcg-dark-scope relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#101321] px-5 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[15%] h-[360px] w-[360px] rounded-full bg-[#19A987]/18 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-60px] left-[12%] h-[320px] w-[320px] rounded-full bg-[#A99BFF]/14 blur-[120px]"
      />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_PREMIUM }}
        className="relative z-10 w-full max-w-[500px] rounded-[22px] border border-white/12 bg-[#151B2E]/90 p-7 backdrop-blur-xl shadow-[0_24px_64px_rgba(0,0,0,0.5)] sm:p-9"
      >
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
          <h1 className="mt-5 font-display text-[1.45rem] font-semibold text-[#123B45]">
            {isRegister ? 'Create Your Portal Account' : 'Sign In to MMCG Portal'}
          </h1>
          <p className="mt-1.5 text-[0.87rem] text-[#718096]">
            {isRegister
              ? 'Access dedicated operations for Students, Colleges, and Corporate HR teams.'
              : 'Dedicated operations workspace for Students, Colleges, and Corporate Partners.'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-[12px] border border-[#E8EDF2] bg-[#F7FAFC] p-1">
          <Link
            to={`/portal/login?role=${role}`}
            className={`flex min-h-[38px] items-center justify-center rounded-[9px] text-[0.85rem] font-semibold transition-colors ${
              !isRegister ? 'bg-white text-[#123B45] shadow-sm' : 'text-[#718096] hover:text-[#123B45]'
            }`}
          >
            Sign In
          </Link>
          <Link
            to={`/portal/register?role=${role}`}
            className={`flex min-h-[38px] items-center justify-center rounded-[9px] text-[0.85rem] font-semibold transition-colors ${
              isRegister ? 'bg-white text-[#123B45] shadow-sm' : 'text-[#718096] hover:text-[#123B45]'
            }`}
          >
            Create Account
          </Link>
        </div>

        {/* Role Selector (highlighted on Register; helpful cue on Login) */}
        <div className="mt-5">
          <p className="mb-2 text-[0.75rem] font-semibold uppercase tracking-[0.07em] text-[#718096]">
            {isRegister ? 'Select Account Type' : 'Portal Tracks'}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map((r) => {
              const Icon = r.icon;
              const active = role === r.key;
              return (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => setRole(r.key)}
                  aria-pressed={active}
                  className={`flex flex-col items-center gap-1.5 rounded-[12px] border px-2 py-3 text-[0.76rem] font-semibold transition-colors ${
                    active
                      ? r.activeBg
                      : 'border-[#E8EDF2] bg-white text-[#718096] hover:bg-[#F7FAFC]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error && (
            <div role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-sm text-[#b91c1c]">
              {error}
            </div>
          )}

          {isRegister && (
            <InputField
              id="portal-name"
              label={role === 'COLLEGE' ? 'Contact Person Name' : role === 'INDUSTRY' ? 'HR / Contact Person Name' : 'Full Name'}
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          )}

          <InputField
            id="portal-email"
            label="Email Address"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="flex flex-col">
            <label htmlFor="portal-password" className="mb-1.5 text-[0.875rem] font-medium text-[#123B45]">
              Password <span className="text-[#b91c1c]" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <input
                id="portal-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[48px] w-full rounded-[10px] border border-[#cbd5e1] bg-white px-3.5 pr-12 text-[#293638] focus:border-[#123B45] focus:outline-none focus:ring-2 focus:ring-[#123B45]/12"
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
            {isRegister && (
              <span className="mt-1 text-[0.75rem] text-[#718096]">Minimum 8 characters.</span>
            )}
          </div>

          {isRegister && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InputField
                  id="portal-phone"
                  label="Mobile / Phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <InputField
                  id="portal-org"
                  label={
                    role === 'COLLEGE'
                      ? 'Institution Name'
                      : role === 'INDUSTRY'
                      ? 'Company Name'
                      : 'College Name'
                  }
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                />
              </div>

              {role === 'STUDENT' && (
                <InputField
                  id="portal-qual"
                  label="Qualification"
                  placeholder="e.g., B.Tech CSE, Final Year"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                />
              )}
              {role === 'COLLEGE' && (
                <InputField
                  id="portal-loc"
                  label="Institution Location"
                  placeholder="City, State"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              )}
              {role === 'INDUSTRY' && (
                <InputField
                  id="portal-ind"
                  label="Industry Sector"
                  placeholder="e.g., Software, Manufacturing, FinTech"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                />
              )}
            </>
          )}

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isRegister ? `Create ${ROLES.find((r) => r.key === role)?.label} Account` : 'Sign In'}
          </Button>
        </form>

        {!isRegister && (
          <div className="mt-5 rounded-[12px] border border-[#E8EDF2] bg-[#F7FAFC] p-3.5">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.07em] text-[#123B45]">
              One-Click Demo Preview
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {[
                ['Student', 'student@demo.mmcg', 'STUDENT'],
                ['College', 'college@demo.mmcg', 'COLLEGE'],
                ['Industry', 'industry@demo.mmcg', 'INDUSTRY'],
              ].map(([label, demoEmail, demoRole]) => (
                <button
                  key={demoEmail}
                  type="button"
                  onClick={async () => {
                    setRole(demoRole);
                    setEmail(demoEmail);
                    setPassword('DemoPass@123');
                    setError('');
                    setSubmitting(true);
                    try {
                      const u = await login(demoEmail, 'DemoPass@123');
                      navigate(homePathForRole(u.role), { replace: true });
                    } catch (err) {
                      setError(err?.response?.data?.message || 'Unable to sign in.');
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  className="rounded-lg border border-[#E8EDF2] bg-white px-2.5 py-1.5 text-[0.75rem] font-semibold text-[#123B45] transition-colors hover:border-[#cbd5e1] hover:text-[#19A987]"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-[#E8EDF2] pt-4 text-[0.8rem]">
          <Link to="/" className="inline-flex items-center gap-1.5 font-medium text-[#718096] hover:text-[#123B45]">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Website
          </Link>
          <Link to="/admin/login" className="font-medium text-[#718096] hover:text-[#123B45]">
            Founder Admin CRM
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
export default PortalAuthPage;
