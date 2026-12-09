import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { isValidEmail } from '../utils/validators';
import LoadingSpinner from '../components/LoadingSpinner';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API request delay
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
    }, 1200);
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
          <h2 className="text-xl font-bold text-text-primary">Reset password</h2>
          <p className="text-sm text-muted mt-1 font-semibold">We'll help you get back into your account</p>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 text-error rounded-xl text-xs font-semibold flex items-center space-x-2">
            <span>⚠️</span> <span>{error}</span>
          </div>
        )}

        {/* Success Alert */}
        {success ? (
          <div className="text-center space-y-6 py-4">
            <div className="w-16 h-16 rounded-full bg-success/15 text-success border border-success/20 flex items-center justify-center mx-auto text-3xl">
              ✉️
            </div>
            <div>
              <h3 className="text-lg font-bold text-text-primary mb-1">Check your inbox</h3>
              <p className="text-sm text-muted leading-relaxed font-medium">
                We have simulated sending a recovery link to:
                <br />
                <span className="text-text-primary font-bold">{email}</span>
              </p>
            </div>
            <Link
              to="/login"
              className="block w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all duration-200"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col text-left">
              <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Registered Email</label>
              <input
                type="email"
                disabled={isSubmitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@university.edu"
                className="bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-primary/20 flex items-center justify-center disabled:opacity-50"
            >
              {isSubmitting ? <LoadingSpinner size="sm" color="text-white" /> : 'Send Reset Link'}
            </button>
          </form>
        )}

        {!success && (
          <p className="text-sm text-muted text-center mt-8 font-medium">
            Remembered your password?{' '}
            <Link to="/login" className="text-primary hover:text-primary/80 font-bold transition-colors">
              Sign In
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
