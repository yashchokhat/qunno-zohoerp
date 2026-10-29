'use client';

import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export function Logo({ size = 'md', showSubtitle = true, className = '' }: LogoProps) {
  const iconSizes = {
    sm: 30,
    md: 38,
    lg: 56,
  };

  const titleSizes = {
    sm: '15px',
    md: '17px',
    lg: '24px',
  };

  const subtitleSizes = {
    sm: '10px',
    md: '11px',
    lg: '13px',
  };

  const currentIconSize = iconSizes[size];

  return (
    <div
      className={`brand-logo-container ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: size === 'lg' ? 14 : 10,
        userSelect: 'none',
      }}
    >
      <div
        className="brand-logo-emblem"
        style={{
          width: currentIconSize,
          height: currentIconSize,
          borderRadius: size === 'lg' ? 14 : 10,
          overflow: 'hidden',
          position: 'relative',
          flexShrink: 0,
          background: '#FFFFFF',
          boxShadow: '0 2px 8px rgba(37, 99, 235, 0.12), 0 1px 3px rgba(0, 0, 0, 0.06)',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: size === 'lg' ? 6 : 4,
        }}
      >
        {/* Directly referenced to prevent Next.js image cache staling */}
        <img
          src="/brand/apexflow-transparent.png?v=3"
          alt="ApexFlow Logo"
          width={currentIconSize}
          height={currentIconSize}
          style={{
            objectFit: 'contain',
            width: '100%',
            height: '100%',
            display: 'block',
          }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            fontSize: titleSizes[size],
            fontWeight: 800,
            letterSpacing: '-0.025em',
            lineHeight: 1.15,
            color: '#0F172A',
            display: 'flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <span>ApexFlow</span>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '2px 6px',
              borderRadius: 5,
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              color: '#2563EB',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              lineHeight: 1.1,
            }}
          >
            ERP
          </span>
        </div>
        {showSubtitle && (
          <div
            style={{
              fontSize: subtitleSizes[size],
              color: '#64748B',
              fontWeight: 500,
              letterSpacing: '0.01em',
              lineHeight: 1.2,
              marginTop: 2,
            }}
          >
            Enterprise Commerce Cloud
          </div>
        )}
      </div>
    </div>
  );
}
