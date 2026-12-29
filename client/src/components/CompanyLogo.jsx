import React, { useEffect, useState } from 'react';
import { assets } from '../assets/assets';

const isValidImageUrl = (url) => {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/')
  );
};

const CompanyLogo = ({ src, name = '', className = 'max-h-full max-w-full object-contain', fallbackClassName = '' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showFallback = failed || !isValidImageUrl(src);

  if (showFallback) {
    const initial = (name || '').trim().charAt(0).toUpperCase();
    if (initial) {
      return (
        <span
          aria-label={name}
          className={`flex h-full w-full select-none items-center justify-center rounded-lg bg-blue-50 font-bold text-[#007AFF] ${fallbackClassName}`}
        >
          {initial}
        </span>
      );
    }
    return <img src={assets.company_icon} alt={name || 'Company logo'} className={className} />;
  }

  return (
    <img
      src={src}
      alt={name || 'Company logo'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export default CompanyLogo;
