import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Paintbrush,
  Lock,
  Mail,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  Building2,
  HardHat,
  Calculator,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  const demoRoles = [
    {
      id: 'owner',
      title: 'Business Owner',
      email: 'owner@trichypainting.in',
      password: 'Password@123',
      badge: 'Full Access',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: Building2,
      desc: 'P&L, leads, invoices, team administration & approvals'
    },
    {
      id: 'supervisor',
      title: 'Site Supervisor',
      email: 'supervisor@trichypainting.in',
      password: 'Password@123',
      badge: 'Site Ops',
      badgeColor: 'bg-teal-50 text-teal-700 border-teal-200',
      icon: HardHat,
      desc: 'Daily progress reports, site muster & material requests'
    },
    {
      id: 'accountant',
      title: 'Accountant',
      email: 'accountant@trichypainting.in',
      password: 'Password@123',
      badge: 'Billing',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: Calculator,
      desc: 'GST tax invoices, payment receipts & expense vouchers'
    },
    {
      id: 'worker',
      title: 'Field Worker',
      email: 'worker@trichypainting.in',
      password: 'Password@123',
      badge: 'Field',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: UserCheck,
      desc: 'Assigned site tasks, muster check-in & progress views'
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoFill = (role) => {
    setEmail(role.email);
    setPassword(role.password);
    setSelectedRole(role.id);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-brand-500 selection:text-white">
      {/* Background architectural glow & subtle grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[360px] bg-gradient-to-b from-brand-500/15 via-teal-500/5 to-transparent blur-3xl pointer-events-none" />

      {/* Header & Brand Identity */}
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center relative z-10 mb-6">
        <div className="inline-flex items-center gap-3 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-800 shadow-xl mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-teal-700 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
            <Paintbrush className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div className="text-left">
            <span className="text-xs font-black tracking-widest uppercase text-white block">
              Trichy Royal
            </span>
            <span className="text-[10px] font-semibold tracking-wider uppercase text-brand-400 block">
              Painting Contractors Management
            </span>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Commercial Operations Platform
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          Centralized project monitoring, live workforce tracking, inventory control & GST invoicing.
        </p>
      </div>

      {/* Main Login Card */}
      <div className="sm:mx-auto sm:w-full sm:max-w-lg relative z-10">
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 p-6 sm:p-8">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Work Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSelectedRole(null);
                  }}
                  placeholder="e.g. owner@trichypainting.in"
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all text-slate-900 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Account Password
                </label>
                <span className="text-[11px] text-slate-400">
                  Default demo: <code className="font-mono text-brand-600 font-semibold">Password@123</code>
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setSelectedRole(null);
                  }}
                  placeholder="Enter account password"
                  required
                  className="w-full pl-9 pr-10 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all text-slate-900 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full py-2.5 mt-2 justify-center text-sm shadow-md shadow-brand-500/20"
              isLoading={isLoading}
            >
              Sign In to Management Panel
            </Button>
          </form>

          {/* 1-Click Role Switcher */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Quick Demo Switcher (Trichy Team)
              </span>
              <span className="text-[10px] text-brand-600 font-semibold bg-brand-50 px-2 py-0.5 rounded-md border border-brand-100">
                Click to Auto-Fill
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {demoRoles.map((role) => {
                const IconComponent = role.icon;
                const isSelected = selectedRole === role.id || email === role.email;

                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleDemoFill(role)}
                    className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <div className="flex items-center gap-1.5">
                        <IconComponent className={`w-3.5 h-3.5 ${isSelected ? 'text-brand-600' : 'text-slate-500'}`} />
                        <span className="font-bold text-xs text-slate-900">{role.title}</span>
                      </div>
                      <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border ${role.badgeColor}`}>
                        {role.badge}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 line-clamp-1">
                      {role.desc}
                    </p>
                    {isSelected && (
                      <div className="absolute top-2 right-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Setup fresh owner link */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400 text-[11px]">First time initializing?</span>
            <Link
              to="/setup-admin"
              className="text-brand-600 hover:text-brand-700 font-bold inline-flex items-center gap-1 transition-colors"
            >
              <span>Setup Fresh Owner Account</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Security & Region Footer */}
        <div className="mt-6 text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>256-Bit Encrypted Session • Role-Based Access Control (RBAC)</span>
          </div>
          <p className="text-[10px] text-slate-400">
            Trichy Royal Painting Contractors • Cantonment & Thillai Nagar, Trichy, TN
          </p>
        </div>
      </div>
    </div>
  );
};

