import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle } from 'lucide-react';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long and include a number or symbol.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post(`/api/auth/reset-password/${token}`, { password });
      setSuccess(data?.message || 'Password reset successfully.');
      setTimeout(() => navigate('/login', { replace: true }), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-6 py-20">
      <div className="w-full max-w-md bg-[#0a0a0a] border border-white/10 p-8 md:p-10">
        <p className="text-crimson text-xs uppercase tracking-widest mb-3">Account Security</p>
        <h1 className="font-playfair text-3xl mb-3">Set New Password</h1>
        <p className="text-xs text-white/40 mb-8 leading-6">
          Choose a strong password with at least 8 characters including a letter and a number or symbol.
        </p>

        {error && (
          <div className="mb-6 border border-red-900 bg-red-950/30 px-4 py-3 text-xs text-red-400">
            {error}
          </div>
        )}

        {success ? (
          <div className="border border-emerald-900 bg-emerald-950/30 p-6 text-center space-y-4">
            <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto" />
            <p className="text-sm text-emerald-300">{success}</p>
            <Link
              to="/login"
              className="inline-block bg-white text-black px-6 py-3 text-xs uppercase tracking-widest font-semibold hover:bg-crimson hover:text-white transition-colors"
            >
              Go to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs uppercase tracking-widest text-white/40 mb-2">
                New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-black border border-white/10 px-4 pl-11 pr-12 py-4 text-sm text-white outline-none focus:border-crimson transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-white/40 mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-black border border-white/10 px-4 pl-11 py-4 text-sm text-white outline-none focus:border-crimson transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-crimson text-white py-4 text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 hover:bg-white hover:text-black disabled:opacity-50 transition-colors"
            >
              {loading ? 'Updating Password...' : 'Update Password'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        )}
      </div>
    </main>
  );
};

export default ResetPassword;
