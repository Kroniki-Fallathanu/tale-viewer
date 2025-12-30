'use client';

import { useState, useEffect } from 'react';

export default function ScrollToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      setShow(scrollTop > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  if (!show) return null;

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-8 right-8 w-12 h-12 cursor-pointer text-2xl flex items-center justify-center transition-all z-50"
      style={{
        background: 'var(--panel-bg)',
        color: 'var(--accent-white)',
        border: '1px solid var(--panel-border)',
        borderRadius: '0',
        boxShadow: 'var(--shadow-soft)',
        backdropFilter: 'blur(10px)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'var(--accent-white)';
        e.currentTarget.style.color = 'var(--bg-primary)';
        e.currentTarget.style.borderColor = 'var(--accent-white)';
        e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 255, 255, 0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'var(--panel-bg)';
        e.currentTarget.style.color = 'var(--accent-white)';
        e.currentTarget.style.borderColor = 'var(--panel-border)';
        e.currentTarget.style.boxShadow = 'var(--shadow-soft)';
      }}
      title="Skocz do góry"
    >
      ↑
    </button>
  );
}

