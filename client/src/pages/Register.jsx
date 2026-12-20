import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';

const Register = () => {
  const { register, googleLogin } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Google login callback
  const handleGoogleLogin = async (response) => {
    try {
      setError('');
      setLoading(true);

      if (!response?.credential) {
        setError('No credential received from Google. Please try again.');
        return;
      }

      await googleLogin(response.credential);

      navigate('/', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Google sign-up failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Load Google Identity Services
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!clientId) {
      setError('Google Sign-In is not configured (missing VITE_GOOGLE_CLIENT_ID).');
      return;
    }

    const renderButton = () => {
      const googleButton = document.getElementById('google-signin-register');
      if (googleButton && window.google?.accounts?.id) {
        googleButton.innerHTML = '';
        window.google.accounts.id.renderButton(
          googleButton,
          {
            theme: 'outline',
            size: 'large',
            width: 350,
            text: 'continue_with',
            shape: 'rectangular'
          }
        );
      }
    };

    const initializeGsi = () => {
      if (!window.google?.accounts?.id) return;
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleLogin,
          auto_select: false,
          cancel_on_tap_outside: true
        });
        renderButton();
      } catch (e) {
        console.error('Google Identity Services initialization error:', e);
      }
    };

    if (window.google?.accounts?.id) {
      initializeGsi();
      return;
    }

    const scriptSrc = 'https://accounts.google.com/gsi/client';
    let script = document.querySelector(`script[src="${scriptSrc}"]`);

    if (!script) {
      script = document.createElement('script');
      script.src = scriptSrc;
      script.async = true;
      script.defer = true;
      script.onerror = () => {
        setError('Failed to load Google Sign-In SDK. Please check your network connection.');
      };
      document.body.appendChild(script);
    }

    const onScriptLoad = () => {
      initializeGsi();
    };

    script.addEventListener('load', onScriptLoad);

    const checkTimer = setInterval(() => {
      if (window.google?.accounts?.id) {
        initializeGsi();
        clearInterval(checkTimer);
      }
    }, 200);

    return () => {
      script?.removeEventListener('load', onScriptLoad);
      clearInterval(checkTimer);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      await register(
        form.name,
        form.email,
        form.password
      );

      navigate('/', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-black flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-10">
          <img
            src="/images/logo.png"
            alt="Crown $ Cuff"
            className="h-12 mx-auto mb-4 object-contain"
          />

          <h1 className="font-playfair text-2xl uppercase tracking-widest text-white">
            Create Account
          </h1>

          <p className="text-white/40 text-xs mt-2">
            Join Crown $ Cuff for an exclusive luxury shopping experience
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#0E0E0E] border border-white/5 rounded-sm p-8 space-y-6"
        >

          {/* Error */}
          {error && (
            <div className="bg-red-950/30 border border-red-900 text-red-400 text-xs px-4 py-3 rounded-sm">
              {error}
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-white/50 mb-2 font-semibold">
              Full Name
            </label>

            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                className="w-full bg-white/5 border border-white/10 rounded pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-crimson"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-white/50 mb-2 font-semibold">
              Email
            </label>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full bg-white/5 border border-white/10 rounded pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-crimson"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-white/50 mb-2 font-semibold">
              Password
            </label>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />

              <input
                type={showPw ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min 6 characters"
                className="w-full bg-white/5 border border-white/10 rounded pl-10 pr-10 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-crimson"
                required
              />

              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
              >
                {showPw ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-white/50 mb-2 font-semibold">
              Confirm Password
            </label>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />

              <input
                type={showPw ? 'text' : 'password'}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                className="w-full bg-white/5 border border-white/10 rounded pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-crimson"
                required
              />
            </div>
          </div>

          {/* Create Account */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-crimson hover:bg-crimson-light text-white uppercase tracking-widest text-xs font-semibold py-3.5 transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-px bg-white/10" />

            <span className="text-[10px] uppercase text-white/30 tracking-widest">
              or
            </span>

            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Google Sign Up */}
          <div className="flex justify-center">
            <div id="google-signin-register"></div>
          </div>

          {/* Login */}
          <p className="text-center text-xs text-white/50">
            Already have an account?{' '}

            <Link
              to="/login"
              className="text-crimson hover:underline font-semibold"
            >
              Sign In
            </Link>
          </p>

        </form>
      </div>
    </div>
  );
};

export default Register;