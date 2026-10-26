import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Paintbrush, Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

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

  const handleDemoFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex w-14 h-14 rounded-2xl bg-brand-500 items-center justify-center text-slate-950 shadow-xl mb-4">
          <Paintbrush className="w-8 h-8 stroke-[2.5]" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white">
          TRICHY ROYAL
        </h2>
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-400 mt-1">
          Painting Contractors Work Management
        </p>
        <p className="mt-2 text-xs text-slate-400">
          Centralized operations, site monitoring, and financial control
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl shadow-2xl border border-slate-200">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="e.g. owner@trichypainting.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={Mail}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter account password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={Lock}
              required
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              isLoading={isLoading}
            >
              Sign In to Management Panel
            </Button>
          </form>

          {/* Quick Demo Credentials Fillers */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 text-center mb-2.5">
              1-Click Demo Profiles (Trichy Team)
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleDemoFill('owner@trichypainting.in', 'Password@123')}
                className="p-2 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/50 text-left transition-all"
              >
                <span className="font-bold text-slate-900 block">Owner / Admin</span>
                <span className="text-[10px] text-slate-500">Full Business Access</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('supervisor@trichypainting.in', 'Password@123')}
                className="p-2 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/50 text-left transition-all"
              >
                <span className="font-bold text-slate-900 block">Site Supervisor</span>
                <span className="text-[10px] text-slate-500">Daily Reports & Sites</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('accountant@trichypainting.in', 'Password@123')}
                className="p-2 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/50 text-left transition-all"
              >
                <span className="font-bold text-slate-900 block">Accountant</span>
                <span className="text-[10px] text-slate-500">Invoices & Payments</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('worker@trichypainting.in', 'Password@123')}
                className="p-2 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/50 text-left transition-all"
              >
                <span className="font-bold text-slate-900 block">Worker</span>
                <span className="text-[10px] text-slate-500">Assigned Tasks</span>
              </button>
            </div>
          </div>

          <div className="mt-5 text-center">
            <Link
              to="/setup-admin"
              className="text-xs text-brand-600 hover:text-brand-700 font-semibold inline-flex items-center gap-1"
            >
              <span>Setup Fresh Owner Account</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
