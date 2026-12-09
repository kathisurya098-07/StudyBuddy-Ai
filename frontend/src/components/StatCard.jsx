import React, { useEffect, useState } from 'react';

export const StatCard = ({ icon, value, label, gradient = 'from-primary/10 to-secondary/5' }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const endValue = parseInt(value, 10) || 0;
    const duration = 1200; // ms

    if (endValue === 0) {
      setDisplayValue(0);
      return;
    }

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Easing function: easeOutQuad
      const easeProgress = progress * (2 - progress);
      const current = Math.floor(easeProgress * endValue);
      
      setDisplayValue(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setDisplayValue(endValue);
      }
    };

    window.requestAnimationFrame(step);
  }, [value]);

  return (
    <div className={`bg-card border border-border rounded-2xl p-6 flex items-center space-x-5 shadow-lg relative overflow-hidden group hover:border-primary/30 transition-all duration-300`}>
      {/* Decorative Gradient Background overlay */}
      <div className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-20 group-hover:opacity-30 transition-opacity duration-300`} />
      
      {/* Icon Area */}
      <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-card border border-border text-2xl shadow-inner relative z-10">
        {icon}
      </div>

      {/* Info Area */}
      <div className="relative z-10">
        <div className="text-3xl font-extrabold tracking-tight text-text-primary">
          {displayValue}
        </div>
        <div className="text-sm font-semibold text-muted mt-0.5">
          {label}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
