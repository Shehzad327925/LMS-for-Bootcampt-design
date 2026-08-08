import React from 'react';

interface BootcampLogoProps {
  className?: string;
  variant?: 'full' | 'icon' | 'stacked';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function BootcampLogo({ className = '', variant = 'full', size = 'md' }: BootcampLogoProps) {
  const iconSizeMap = {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
    xl: 'h-14 w-14',
  };

  const textGradMap = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
    xl: 'text-2xl',
  };

  const currentIconSize = iconSizeMap[size] || 'h-9 w-9';
  const currentTextSize = textGradMap[size] || 'text-base';

  const logoIcon = (
    <div className={`relative shrink-0 rounded-xl bg-gradient-to-br from-[#294683] via-[#0277BD] to-[#1E3A8A] p-2 flex items-center justify-center text-white shadow-xs ${currentIconSize}`}>
      {/* Custom Icon: Mortarboard Cap integrated with Code Brackets */}
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* Cap Top */}
        <path d="M22 10L12 5L2 10L12 15L22 10Z" />
        <path d="M6 12V16.5C6 16.5 9 19 12 19C15 19 18 16.5 18 16.5V12" />
        <path d="M22 10V16" strokeWidth="1.5" />
        {/* Tech Code Dot accent */}
        <circle cx="12" cy="10" r="1.5" fill="#60A5FA" stroke="none" />
      </svg>
    </div>
  );

  if (variant === 'icon') {
    return <div className={`inline-flex items-center ${className}`}>{logoIcon}</div>;
  }

  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center text-center gap-2 ${className}`}>
        {logoIcon}
        <div>
          <h1 className={`font-medium text-[#294683] leading-tight tracking-tight ${currentTextSize}`}>
            Bootcamp <span className="text-[#0277BD]">Management System</span>
          </h1>
          <p className="text-[11px] font-medium text-[#474B53] tracking-wide uppercase mt-0.5">
            Learning Management System
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      {logoIcon}
      <div className="flex flex-col justify-center">
        <span className={`font-extrabold text-[#294683] leading-none tracking-tight ${currentTextSize}`}>
          Bootcamp <span className="text-[#0277BD]">LMS</span>
        </span>
        <span className="text-[10px] font-medium text-[#474B53] uppercase tracking-wider mt-1">
          Management System
        </span>
      </div>
    </div>
  );
}
