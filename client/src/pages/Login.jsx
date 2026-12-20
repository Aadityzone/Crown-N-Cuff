import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

const Login = () => {
  const { login, googleLogin } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);


  /* =====================================================
     GOOGLE LOGIN
  ====================================================== */

  const handleGoogleLogin = async (response) => {
    try {
      setError('');
      setLoading(true);

      if (!response?.credential) {
        setError('No credential received from Google. Please try again.');
        return;
      }

      await googleLogin(response.credential);

      navigate(from, {
        replace: true
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Google sign-in failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };


  /* =====================================================
     GOOGLE IDENTITY SERVICES
  ====================================================== */

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!clientId) {
      setError('Google Sign-In is not configured (missing VITE_GOOGLE_CLIENT_ID).');
      return;
    }

    const renderButton = () => {
      const googleButton = document.getElementById('google-signin');
      if (googleButton && window.google?.accounts?.id) {
        googleButton.innerHTML = '';
        window.google.accounts.id.renderButton(googleButton, {
          theme: 'outline',
          size: 'large',
          width: 350,
          text: 'continue_with',
          shape: 'rectangular'
        });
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

    // Fallback timer in case the script is already cached and loaded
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


  /* =====================================================
     EMAIL / PASSWORD LOGIN
  ====================================================== */

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    try {
      setLoading(true);

      await login(
        email.trim(),
        password
      );

      navigate(from, {
        replace: true
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setForgotMessage('');

    const cleanEmail = forgotEmail.trim();
    if (!cleanEmail) {
      setError('Please enter your registered email address.');
      return;
    }

    try {
      setForgotLoading(true);
      const { data } = await api.post('/api/auth/forgot-password', { email: cleanEmail });
      setForgotMessage(data?.message || 'If an account exists, a password reset link has been sent.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process password reset request.');
    } finally {
      setForgotLoading(false);
    }
  };


  return (
    <main className="min-h-screen bg-black text-white overflow-hidden">

      {/* =================================================
          BACKGROUND
      ================================================== */}

      <div className="fixed inset-0 pointer-events-none">

        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-crimson opacity-5 blur-3xl" />

        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-white opacity-5 blur-3xl" />

      </div>


      {/* =================================================
          MAIN
      ================================================== */}

      <section className="relative min-h-screen flex items-center justify-center px-5 py-16">

        <div className="w-full max-w-6xl mx-auto">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">


            {/* =================================================
                LEFT — BRAND PANEL
            ================================================== */}

            <div className="hidden lg:flex relative min-h-[700px] border border-white/10 bg-[#080808] overflow-hidden">

              {/* Giant text */}

              <div className="absolute inset-0 flex items-center justify-center overflow-hidden">

                <span className="font-playfair text-[15rem] leading-none text-white opacity-5 select-none">
                  C
                </span>

              </div>


              <div className="relative z-10 p-14 flex flex-col justify-between w-full">

                {/* LOGO */}

                <div>

                  <img
                    src="/crown-cuff-logo.png"
                    alt="Crown $ Cuff"
                    className="h-24 w-auto object-contain object-left"
                    onError={(e) => {
                      e.currentTarget.style.display =
                        'none';
                    }}
                  />

                  <div className="h-px w-16 bg-crimson mt-8" />

                </div>


                {/* MESSAGE */}

                <div>

                  <p className="text-crimson text-xs uppercase tracking-widest mb-5">
                    The Crown $ Cuff Experience
                  </p>

                  <h1 className="font-playfair text-5xl xl:text-6xl leading-tight">

                    Enter your
                    <br />

                    <span className="italic text-white/30">
                      world.
                    </span>

                  </h1>

                  <p className="text-white/40 text-sm leading-7 max-w-sm mt-7">
                    Access your orders, saved pieces,
                    personal details, and everything
                    that makes your Crown $ Cuff
                    experience yours.
                  </p>

                </div>


                {/* FEATURES */}

                <div className="space-y-5">

                  <div className="flex items-center gap-4">

                    <div className="w-10 h-10 border border-white/10 flex items-center justify-center text-crimson">
                      <ShieldCheck className="w-4 h-4" />
                    </div>

                    <div>

                      <p className="text-xs uppercase tracking-widest">
                        Secure
                      </p>

                      <p className="text-xs text-white/30 mt-1">
                        Your account stays protected.
                      </p>

                    </div>

                  </div>


                  <div className="flex items-center gap-4">

                    <div className="w-10 h-10 border border-white/10 flex items-center justify-center text-crimson">
                      <Sparkles className="w-4 h-4" />
                    </div>

                    <div>

                      <p className="text-xs uppercase tracking-widest">
                        Personal
                      </p>

                      <p className="text-xs text-white/30 mt-1">
                        Your collection, your preferences.
                      </p>

                    </div>

                  </div>

                </div>

              </div>

            </div>


            {/* =================================================
                RIGHT — LOGIN
            ================================================== */}

            <div className="bg-[#0b0b0b] border border-white/10 p-7 sm:p-10 md:p-14 flex items-center">

              <div className="w-full max-w-md mx-auto">


                {/* MOBILE LOGO */}

                <div className="lg:hidden text-center mb-10">

                  <img
                    src="/crown-cuff-logo.png"
                    alt="Crown $ Cuff"
                    className="h-20 w-auto mx-auto object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display =
                        'none';
                    }}
                  />

                </div>


                {/* HEADER */}

                <div className="mb-9">

                  <p className="text-crimson text-xs uppercase tracking-widest mb-4">
                    Member Access
                  </p>

                  <h2 className="font-playfair text-4xl md:text-5xl">
                    Welcome
                    <span className="italic text-white/30">
                      {' '}back.
                    </span>
                  </h2>

                  <p className="text-white/30 text-sm mt-4">
                    Sign in to continue to your account.
                  </p>

                </div>


                {/* ERROR */}

                {error && (
                  <div className="mb-6 border border-red-900 bg-red-950/30 px-4 py-4 text-xs text-red-400">
                    {error}
                  </div>
                )}


                {forgotMessage && (
                  <div className="mb-6 border border-emerald-900 bg-emerald-950/30 px-4 py-4 text-xs text-emerald-400">
                    {forgotMessage}
                  </div>
                )}

                {forgotMode ? (
                  <form onSubmit={handleForgotSubmit} className="space-y-6">
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-white/40 mb-3">
                        Registered Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                        <input
                          type="email"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          placeholder="you@example.com"
                          autoComplete="email"
                          required
                          className="w-full bg-black border border-white/10 px-4 pl-11 py-4 text-sm text-white placeholder-white/20 outline-none focus:border-crimson transition-colors"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="group w-full bg-crimson text-white py-4 text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-3 hover:bg-white hover:text-black disabled:opacity-50 transition-colors"
                    >
                      {forgotLoading ? 'Sending Link...' : 'Send Reset Link'}
                      {!forgotLoading && <ArrowRight className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(false);
                        setError('');
                        setForgotMessage('');
                      }}
                      className="w-full text-xs uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                    >
                      Back to Sign In
                    </button>
                  </form>
                ) : (
                <>
                {/* LOGIN FORM */}

                <form
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >


                  {/* EMAIL */}

                  <div>

                    <label className="block text-xs uppercase tracking-widest text-white/40 mb-3">
                      Email Address
                    </label>

                    <div className="relative">

                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />

                      <input
                        type="email"
                        name="email"
                        value={email}
                        onChange={(e) =>
                          setEmail(e.target.value)
                        }
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        className="w-full bg-black border border-white/10 px-4 pl-11 py-4 text-sm text-white placeholder-white/20 outline-none focus:border-crimson transition-colors"
                      />

                    </div>

                  </div>


                  {/* PASSWORD */}

                  <div>

                    <div className="flex items-center justify-between mb-3">

                      <label className="text-xs uppercase tracking-widest text-white/40">
                        Password
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(true);
                          setForgotEmail(email);
                          setError('');
                        }}
                        className="text-[11px] uppercase tracking-wider text-crimson hover:text-white transition-colors"
                      >
                        Forgot Password?
                      </button>

                    </div>

                    <div className="relative">

                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />

                      <input
                        type={
                          showPassword
                            ? 'text'
                            : 'password'
                        }
                        name="password"
                        value={password}
                        onChange={(e) =>
                          setPassword(e.target.value)
                        }
                        placeholder="••••••••"
                        autoComplete="current-password"
                        required
                        className="w-full bg-black border border-white/10 px-4 pl-11 pr-12 py-4 text-sm text-white placeholder-white/20 outline-none focus:border-crimson transition-colors"
                      />


                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword(
                            !showPassword
                          )
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                        aria-label={
                          showPassword
                            ? 'Hide password'
                            : 'Show password'
                        }
                      >

                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}

                      </button>

                    </div>

                  </div>


                  {/* SIGN IN */}

                  <button
                    type="submit"
                    disabled={loading}
                    className="group w-full bg-crimson text-white py-4 text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-3 hover:bg-white hover:text-black disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >

                    {loading
                      ? 'Signing In...'
                      : 'Sign In'}

                    {!loading && (
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    )}

                  </button>

                </form>


                {/* DIVIDER */}

                <div className="flex items-center gap-4 my-8">

                  <div className="flex-1 h-px bg-white/10" />

                  <span className="text-[10px] uppercase tracking-widest text-white/20">
                    Or continue with
                  </span>

                  <div className="flex-1 h-px bg-white/10" />

                </div>


                {/* GOOGLE */}

                <div className="w-full flex justify-center overflow-hidden">

                  <div
                    id="google-signin"
                    className="min-h-10"
                  />

                </div>
                </>
                )}


                {/* REGISTER */}

                <div className="border-t border-white/10 mt-9 pt-7 text-center">

                  <p className="text-xs text-white/30">

                    New to Crown $ Cuff?

                    <Link
                      to="/register"
                      className="ml-2 text-crimson hover:text-white transition-colors font-semibold"
                    >
                      Create Account
                    </Link>

                  </p>

                </div>


                {/* SECURITY */}

                <div className="flex items-center justify-center gap-2 mt-7">

                  <Lock className="w-3 h-3 text-white/20" />

                  <span className="text-[9px] uppercase tracking-widest text-white/20">
                    Secure account access
                  </span>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
};

export default Login;