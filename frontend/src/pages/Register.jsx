import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isValidEmail, checkPasswordStrength } from '../utils/validators';
import LoadingSpinner from '../components/LoadingSpinner';

export const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [strength, setStrength] = useState({ score: 0, label: '', color: 'bg-transparent' });

  // Update password strength indicator as user types
  useEffect(() => {
    setStrength(checkPasswordStrength(password));
  }, [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Field Checks
    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all required fields');
      return;
    }

    if (name.length < 2) {
      setError('Name must be at least 2 characters');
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

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!acceptTerms) {
      setError('You must accept the terms and conditions');
      return;
    }

    setIsSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err || 'Registration failed. Try a different email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[600px] h-[600px] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      {/* Card Panel */}
      <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl p-8 z-10 relative">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent inline-block mb-3">
            🎓 StudyBuddy
          </Link>
          <h2 className="text-xl font-bold text-text-primary">Create an account</h2>
          <p className="text-sm text-muted mt-1 font-semibold">Join StudyBuddy and start studying smarter</p>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold flex items-center space-x-2">
            <span>⚠️</span> <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Full Name</label>
            <input
              type="text"
              disabled={isSubmitting}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Smith"
              className="bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Email Address</label>
            <input
              type="email"
              disabled={isSubmitting}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@university.edu"
              className="bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Password</label>
            <input
              type="password"
              disabled={isSubmitting}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 characters"
              className="bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
            />
            {/* Strength Meter */}
            {password && (
              <div className="mt-2">
                <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
                  <div className={`h-full transition-all duration-300 ${strength.color}`} />
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-[10px] text-muted font-bold">Password Strength</span>
                  <span className="text-[10px] text-text-primary font-extrabold">{strength.label}</span>
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col text-left">
            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Confirm Password</label>
            <input
              type="password"
              disabled={isSubmitting}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              className="bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
            />
          </div>

          {/* Terms Acceptance */}
          <div className="flex items-start">
            <label className="flex items-start space-x-2 text-xs text-muted font-medium cursor-pointer select-none text-left leading-relaxed">
              <input
                type="checkbox"
                disabled={isSubmitting}
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="w-4 h-4 rounded bg-surface border-border text-primary focus:ring-primary/50 focus:ring-2 focus:ring-offset-0 mt-0.5"
              />
              <span>
                I agree to the{' '}
                <a href="#terms" className="text-primary hover:underline font-semibold">Terms of Service</a>{' '}
                and{' '}
                <a href="#privacy" className="text-primary hover:underline font-semibold">Privacy Policy</a>
              </span>
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-primary/20 flex items-center justify-center disabled:opacity-50 mt-2"
          >
            {isSubmitting ? <LoadingSpinner size="sm" color="text-white" /> : 'Register'}
          </button>
        </form>

        {/* Footnote Link */}
        <p className="text-sm text-muted text-center mt-8 font-medium">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:text-primary/80 font-bold transition-colors">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
