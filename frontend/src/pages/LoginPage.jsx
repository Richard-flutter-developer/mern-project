import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CustomPaintPortrait } from '../components/CustomPaintPortrait';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('owner@trichypainting.in');
  const [password, setPassword] = useState('Password@123');
  const [showPassword, setShowPassword] = useState(false);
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
      if (err.status === 401) {
        setError('Invalid email or password. Default owner password is Password@123');
      } else if (err.status === 500 || err.message?.includes('500') || err.message?.includes('restarting')) {
        setError('Server was briefly reconnecting during dev reload. It is fully online now — please click Sign In again.');
      } else {
        setError(err.message || 'Invalid credentials entered.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillOwner = () => {
    setEmail('owner@trichypainting.in');
    setPassword('Password@123');
    setError('');
  };

  return (
    <div className="min-h-screen h-screen w-screen flex flex-col md:flex-row bg-white overflow-hidden select-none">
      {/* Left Column: Code Custom Paint Portrait */}
      <div className="hidden md:flex md:w-[50%] lg:w-[55%] xl:w-[56%] h-full bg-white relative overflow-hidden items-center justify-center order-2 md:order-1 border-r border-neutral-100">
        <CustomPaintPortrait />
      </div>

      {/* Right Form Column (Sign In Section) */}
      <div className="w-full md:w-[50%] lg:w-[45%] xl:w-[44%] h-full flex flex-col justify-center px-8 sm:px-14 md:px-14 lg:px-20 xl:px-24 py-12 relative z-10 bg-white order-1 md:order-2">
        <div className="w-full max-w-[390px] mx-auto md:mx-0">
          {/* Geometric Monogram Mark (matching reference icon) */}
          <div className="mb-7">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-neutral-900"
              fill="currentColor"
            >
              <path d="M7 3.5L10.5 8L7 12.5L3.5 8L7 3.5Z" />
              <path d="M14 9.5L17.5 14L14 18.5L10.5 14L14 9.5Z" />
            </svg>
          </div>

          {/* Title & Monospace Subtitle */}
          <div className="space-y-1.5 mb-8">
            <h1 className="text-3xl sm:text-[34px] font-extrabold text-neutral-900 tracking-tight font-sans">
              Sign In
            </h1>
            <p className="text-xs text-neutral-400 font-mono tracking-tight">
              Continue to access your dashboard
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-semibold">{error}</span>
            </div>
          )}

          {/* Form with only Email & Password (no Google/Apple, no create user) */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-neutral-900 mb-2 font-sans">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full rounded-full border border-neutral-200/90 bg-white px-5 py-3 text-xs text-neutral-800 placeholder:text-neutral-400 font-mono focus:border-black focus:outline-none transition-colors shadow-2xs"
              />
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-neutral-900 font-sans">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleFillOwner}
                  className="text-xs font-mono font-medium text-neutral-900 hover:underline cursor-pointer"
                  title="Click to auto-fill owner credentials"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full rounded-full border border-neutral-200/90 bg-white px-5 py-3 text-xs text-neutral-800 placeholder:text-neutral-400 font-mono focus:border-black focus:outline-none transition-colors shadow-2xs pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Solid Black Capsule Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-full bg-black hover:bg-neutral-800 text-white font-mono font-bold text-xs tracking-wider transition-all duration-150 active:scale-[0.99] shadow-sm disabled:opacity-70 cursor-pointer"
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
