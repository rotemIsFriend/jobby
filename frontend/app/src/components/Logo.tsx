import React from 'react';
import { Box, useTheme } from '@mui/material';

interface LogoProps {
  size?: number;
  variant?: 'full' | 'icon';
}

const Logo: React.FC<LogoProps> = ({ size = 200, variant = 'full' }) => {
  const theme = useTheme();

  if (variant === 'icon') {
    return (
      <Box
        component="svg"
        viewBox="0 0 64 64"
        sx={{
          width: size,
          height: size,
          flexShrink: 0,
        }}
      >
        <defs>
          <linearGradient id={`bgGradient-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{stopColor: theme.palette.primary.main, stopOpacity: 1}} />
            <stop offset="50%" style={{stopColor: theme.palette.primary.light, stopOpacity: 1}} />
            <stop offset="100%" style={{stopColor: theme.palette.secondary.main, stopOpacity: 1}} />
          </linearGradient>
          
          <linearGradient id={`accentGradient-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{stopColor: '#ff9800', stopOpacity: 1}} />
            <stop offset="100%" style={{stopColor: '#ffc107', stopOpacity: 1}} />
          </linearGradient>
          
          <filter id={`iconShadow-${size}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="1" dy="2" stdDeviation="1" floodOpacity="0.4"/>
          </filter>
        </defs>
        
        {/* Background */}
        <rect width="64" height="64" rx="16" fill={`url(#bgGradient-${size})`} filter={`url(#iconShadow-${size})`}/>
        
        {/* Briefcase Icon */}
        <g transform="translate(32, 32)">
          {/* Main briefcase body */}
          <rect x="-14" y="-4" width="28" height="18" rx="3" fill="white" opacity="0.95"/>
          
          {/* Briefcase handle */}
          <rect x="-8" y="-10" width="16" height="4" rx="2" fill="none" stroke="white" strokeWidth="2.5" opacity="0.9"/>
          
          {/* Briefcase clasp */}
          <rect x="-1.5" y="-4" width="3" height="5" rx="1.5" fill={`url(#accentGradient-${size})`}/>
          
          {/* Briefcase details */}
          <line x1="-10" y1="2" x2="10" y2="2" stroke="white" strokeWidth="1" opacity="0.6"/>
          <line x1="-10" y1="7" x2="10" y2="7" stroke="white" strokeWidth="1" opacity="0.6"/>
          
          {/* Side details */}
          <circle cx="-8" cy="5" r="1" fill="white" opacity="0.4"/>
          <circle cx="8" cy="5" r="1" fill="white" opacity="0.4"/>
        </g>
        
        {/* Corner accent */}
        <circle cx="52" cy="12" r="3" fill={`url(#accentGradient-${size})`} opacity="0.7"/>
      </Box>
    );
  }

  return (
    <Box
      component="svg"
      viewBox="0 0 200 80"
      sx={{
        width: size,
        height: size * 0.4, // Maintain aspect ratio
        flexShrink: 0,
      }}
    >
      <defs>
        <linearGradient id={`logoGradient-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{stopColor: theme.palette.primary.main, stopOpacity: 1}} />
          <stop offset="50%" style={{stopColor: theme.palette.primary.light, stopOpacity: 1}} />
          <stop offset="100%" style={{stopColor: theme.palette.secondary.main, stopOpacity: 1}} />
        </linearGradient>
        
        <linearGradient id={`iconGradientFull-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{stopColor: '#ff9800', stopOpacity: 1}} />
          <stop offset="100%" style={{stopColor: '#ffc107', stopOpacity: 1}} />
        </linearGradient>
        
        <filter id={`shadow-${size}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="3" stdDeviation="2" floodOpacity="0.3"/>
        </filter>
      </defs>
      
      {/* Background Circle */}
      <circle cx="35" cy="40" r="25" fill={`url(#logoGradient-${size})`} filter={`url(#shadow-${size})`}/>
      
      {/* Briefcase Icon */}
      <g transform="translate(35, 40)">
        {/* Main briefcase body */}
        <rect x="-12" y="-3" width="24" height="15" rx="2" fill="white" opacity="0.95"/>
        
        {/* Briefcase handle */}
        <rect x="-6" y="-8" width="12" height="3" rx="1.5" fill="none" stroke="white" strokeWidth="2" opacity="0.9"/>
        
        {/* Briefcase clasp */}
        <rect x="-1" y="-3" width="2" height="4" rx="1" fill={`url(#iconGradientFull-${size})`}/>
        
        {/* Briefcase details */}
        <line x1="-8" y1="2" x2="8" y2="2" stroke="white" strokeWidth="0.5" opacity="0.6"/>
        <line x1="-8" y1="6" x2="8" y2="6" stroke="white" strokeWidth="0.5" opacity="0.6"/>
      </g>
      
      {/* Company Name */}
      <text x="75" y="35" fontFamily="Inter, system-ui, -apple-system, sans-serif" fontSize="28" fontWeight="800" fill={`url(#logoGradient-${size})`}>
        Jobby
      </text>
      
      {/* Tagline */}
      <text x="75" y="52" fontFamily="Inter, system-ui, -apple-system, sans-serif" fontSize="11" fontWeight="500" fill={theme.palette.text.secondary} opacity="0.8">
        Your Dream Job Awaits
      </text>
      
      {/* Decorative elements */}
      <circle cx="175" cy="25" r="2" fill={`url(#iconGradientFull-${size})`} opacity="0.6">
        <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite"/>
      </circle>
      <circle cx="185" cy="35" r="1.5" fill={`url(#logoGradient-${size})`} opacity="0.4">
        <animate attributeName="opacity" values="0.4;0.8;0.4" dur="3s" repeatCount="indefinite"/>
      </circle>
      <circle cx="180" cy="45" r="1" fill={`url(#iconGradientFull-${size})`} opacity="0.5">
        <animate attributeName="opacity" values="0.5;0.9;0.5" dur="2.5s" repeatCount="indefinite"/>
      </circle>
    </Box>
  );
};

export default Logo;