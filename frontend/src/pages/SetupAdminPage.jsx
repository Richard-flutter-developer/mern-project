import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, User, Phone, AlertCircle, ArrowLeft } from 'lucide-react';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';

export const SetupAdminPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('Murugan Swaminathan');
  const [email, setEmail] = useState('owner@trichypainting.in');
  const [password, setPassword] = useState('Password@123');
  const [phone, setPhone] = useState('+91 98424 56789');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await authApi.setupAdmin({ name, email, password, phone });
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Failed to setup admin account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex w-14 h-14 rounded-2xl bg-brand-500 items-center justify-center text-slate-950 shadow-xl mb-4">
          <ShieldCheck className="w-8 h-8 stroke-[2.5]" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white">
          Initialize Owner Account
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Set up the primary business administrator credentials for Trichy Royal Painting Contractors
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
              label="Business Owner Full Name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={User}
              required
            />

            <Input
              label="Official Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={Mail}
              required
            />

            <Input
              label="Contact Phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              icon={Phone}
            />

            <Input
              label="Secure Master Password"
              type="password"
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
              Initialize Administrator
            </Button>
          </form>

          <div className="mt-5 text-center">
            <Link
              to="/login"
              className="text-xs text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Already configured? Sign in</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
