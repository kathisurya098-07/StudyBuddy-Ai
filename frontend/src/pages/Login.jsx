import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isValidEmail } from '../utils/validators';
import LoadingSpinner from '../components/LoadingSpinner';

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Input Validation
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      // Success redirect
      navigate(from, { replace: true });
    } catch (err) {
      setError(err || 'Failed to sign in. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4 relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[600px] h-[600px] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      {/* Card Panel */}
      <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl p-8 z-10 relative">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent inline-block mb-3">
            🎓 StudyBuddy
          </Link>
          <h2 className="text-xl font-bold text-text-primary">Welcome back</h2>
          <p className="text-sm text-muted mt-1 font-semibold">Enter credentials to access your study desk</p>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold flex items-center space-x-2">
            <span>⚠️</span> <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Input */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Email Address</label>
            <input
              type="email"
              disabled={isSubmitting}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@university.edu"
              className="bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
            />
          </div>

          {/* Password Input */}
          <div className="flex flex-col text-left">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-muted uppercase tracking-wider">Password</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              disabled={isSubmitting}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
            />
          </div>

          {/* Remember me Option */}
          <div className="flex items-center justify-between">
            <label className="flex items-center space-x-2 text-sm text-muted font-medium cursor-pointer select-none">
              <input
                type="checkbox"
                disabled={isSubmitting}
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded bg-surface border-border text-primary focus:ring-primary/50 focus:ring-2 focus:ring-offset-0"
              />
              <span>Remember me</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-primary/20 flex items-center justify-center disabled:opacity-50"
          >
            {isSubmitting ? <LoadingSpinner size="sm" color="text-white" /> : 'Sign In'}
          </button>
        </form>

        {/* Footnote Link */}
        <p className="text-sm text-muted text-center mt-8 font-medium">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary hover:text-primary/80 font-bold transition-colors">
            Register for Free
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
