import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { UserCheck, Building2, Eye, EyeOff, Loader2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { BRAND } from '../../data/siteData';
import { usePortalAuth } from '../../context/PortalAuthContext';
import { Button } from '../../components/ui/Button';
import { InputField } from '../../components/ui/FormFields';
import { EASE_PREMIUM } from '../../components/ui/MotionPrimitives';

const ROLES = [
  { key: 'CANDIDATE', label: 'Candidate (Free)', icon: UserCheck },
  { key: 'EMPLOYER', label: 'Employer / HR', icon: Building2 },
];

function homePathForRole(role) {
  if (role === 'EMPLOYER' || role === 'INDUSTRY' || role === 'COLLEGE') return '/portal/employer';
  return '/portal/candidate';
}

export function PortalAuthPage({ mode = 'login' }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, register } = usePortalAuth();

  const rawRole = (searchParams.get('role') || '').toUpperCase();
  const initialRole = ['EMPLOYER', 'INDUSTRY', 'COLLEGE'].includes(rawRole) ? 'EMPLOYER' : 'CANDIDATE';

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
      setError(err?.response?.data?.message || 'Unable to sign in. Please verify your details.');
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
        className="w-full max-w-[490px] rounded-[18px] border border-[#E5E1D8] bg-white p-7 shadow-[0_16px_40px_rgba(24,59,53,0.06)] sm:p-9"
      >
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
          <h1 className="mt-5 font-display text-[1.45rem] font-semibold text-[#183B35]">
            {isRegister ? 'Create Your Portal Account' : 'Sign In to MMCG Portal'}
          </h1>
          <p className="mt-1.5 text-[0.87rem] text-[#5D645F]">
            Dedicated portals for Candidates (100% Free) and Hiring Employers.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-1 rounded-[12px] border border-[#E5E1D8] bg-[#F7F5EF] p-1">
          <Link
            to={`/portal/login?role=${role}`}
            className={`flex min-h-[38px] items-center justify-center rounded-[9px] text-[0.85rem] font-semibold transition-colors ${
              !isRegister ? 'bg-white text-[#183B35] shadow-sm' : 'text-[#5D645F]'
            }`}
          >
            Sign In
          </Link>
          <Link
            to={`/portal/register?role=${role}`}
            className={`flex min-h-[38px] items-center justify-center rounded-[9px] text-[0.85rem] font-semibold transition-colors ${
              isRegister ? 'bg-white text-[#183B35] shadow-sm' : 'text-[#5D645F]'
            }`}
          >
            Create Account
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {ROLES.map((r) => {
            const Icon = r.icon;
            const active = role === r.key;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => setRole(r.key)}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-[11px] border text-[0.84rem] font-semibold transition-colors ${
                  active
                    ? 'border-[#183B35] bg-[#183B35] text-white'
                    : 'border-[#E5E1D8] bg-white text-[#5D645F] hover:border-[#C6A96B] hover:text-[#183B35]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {r.label}
              </button>
            );
          })}
        </div>

        {role === 'CANDIDATE' && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#C6E2DA] bg-[#E6F4F0] px-3.5 py-2.5 text-[0.78rem] font-semibold text-[#183B35]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Candidates never pay to register, upload resumes, or apply for jobs.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[0.82rem] text-[#991b1b]">
              {error}
            </p>
          )}
          {isRegister && (
            <InputField id="portal-name" label="Full Name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          )}
          <InputField id="portal-email" label="Email Address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={role === 'EMPLOYER' ? 'employer@demo.mmcg' : 'candidate@demo.mmcg'} />
          <div>
            <label htmlFor="portal-pass" className="mb-1.5 block text-[0.82rem] font-semibold text-[#183B35]">
              Password
            </label>
            <div className="relative">
              <input
                id="portal-pass"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-[10px] border border-[#E5E1D8] bg-white px-3.5 pr-11 text-[0.9rem] text-[#252925] focus:border-[#183B35] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#5D645F] hover:text-[#183B35]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {isRegister && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InputField id="portal-phone" label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <InputField id="portal-loc" label="City / Location" value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
              {role === 'EMPLOYER' ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InputField id="portal-org" label="Company Name" required value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} />
                  <InputField id="portal-ind" label="Industry" value={industry} onChange={(e) => setIndustry(e.target.value)} />
                </div>
              ) : (
                <InputField id="portal-qual" label="Highest Qualification" placeholder="e.g., B.Tech CS, MBA" value={qualification} onChange={(e) => setQualification(e.target.value)} />
              )}
            </>
          )}

          <Button type="submit" disabled={submitting} size="lg" className="w-full">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isRegister ? (role === 'CANDIDATE' ? 'Create Free Candidate Account' : 'Create Employer Account') : 'Sign In'}
          </Button>
        </form>

        <div className="mt-5 rounded-xl bg-[#F7F5EF] p-3 text-center text-[0.76rem] text-[#5D645F]">
          <p className="font-semibold text-[#183B35]">Interactive Demo Accounts</p>
          <p className="mt-0.5">Candidate: <code>candidate@demo.mmcg</code> · Employer: <code>employer@demo.mmcg</code></p>
        </div>

        <Link to="/" className="mt-5 flex items-center justify-center gap-1.5 text-[0.82rem] font-medium text-[#5D645F] hover:text-[#183B35]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Website
        </Link>
      </motion.div>
    </div>
  );
}
export default PortalAuthPage;
