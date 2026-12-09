/**
 * Simple email validation regex.
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Checks password strength and returns a status block:
 * score (0-3), label ('Weak', 'Medium', 'Strong'), and color class
 */
export const checkPasswordStrength = (password) => {
  if (!password) {
    return { score: 0, label: '', color: 'bg-transparent' };
  }
  
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  
  if (score === 1) {
    return { score: 1, label: 'Weak', color: 'bg-error w-1/3' };
  } else if (score === 2) {
    return { score: 2, label: 'Medium', color: 'bg-warning w-2/3' };
  } else if (score === 3) {
    return { score: 3, label: 'Strong', color: 'bg-success w-full' };
  }
  
  return { score: 0, label: 'Very Weak', color: 'bg-error/50 w-1/12' };
};
