import React from 'react';

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

export const Icons = {
  AiNeural: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <circle cx="6" cy="6" r="2" />
      <circle cx="18" cy="6" r="2" />
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
      <path d="M7.6 7.4L10.2 10.2M16.4 7.4L13.8 10.2M7.6 16.6L10.2 13.8M16.4 16.6L13.8 13.8" />
    </svg>
  ),
  Atom: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <ellipse cx="12" cy="12" rx="9" ry="3.6" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" />
      <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
    </svg>
  ),
  AiScreen: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <rect x="3" y="5" width="18" height="12" rx="2" />
      <path d="M6 13l2.5-4 2 3 2.5-5 2 3.5 2.5-2" />
      <circle cx="18" cy="8.3" r="1" fill="currentColor" stroke="none" />
      <path d="M9 21h6M12 17v4" />
    </svg>
  ),
  Target: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <circle cx="12" cy="12" r="8.3" />
      <circle cx="12" cy="12" r="4.6" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  Spiral: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M12 3a9 9 0 100 18 7 7 0 100-14 5 5 0 100 10 3 3 0 100-6" />
    </svg>
  ),
  BarsGrid: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <rect x="3.2" y="13.5" width="4" height="7.5" rx=".8" />
      <rect x="10" y="8" width="4" height="13" rx=".8" />
      <rect x="16.8" y="3" width="4" height="18" rx=".8" />
    </svg>
  ),
  Scope: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M11 4v2.6M11 15.4V18M4 11h2.6M15.4 11H18" />
      <path d="M16.2 16.2L21 21" />
    </svg>
  ),
  ZoneBlock: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1" />
      <rect x="13" y="3.5" width="7.5" height="7.5" rx="1" />
      <rect x="3.5" y="13" width="7.5" height="7.5" rx="1" />
      <rect x="13" y="13" width="7.5" height="7.5" rx="1" fill="currentColor" fillOpacity=".22" />
    </svg>
  ),
  Bolt: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M13 2L4.5 14h6L9.5 22 19.5 9h-6L13 2z" />
    </svg>
  ),
  Crown: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M4 18h16M4 18l-1.4-9.3L8 12l4-7.5 4 7.5 5.4-3.3L20 18" />
      <circle cx="4" cy="7" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="20" cy="7" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="12" cy="3.6" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  ),
  Rocket: ({ size = 20, className = '', ...props }: IconProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M12 2.3c2.8 2 4.2 5.4 4.2 9.2 0 2-.5 3.8-1.4 5.3l-2.8-1.4-2.8 1.4c-.9-1.5-1.4-3.3-1.4-5.3 0-3.8 1.4-7.2 4.2-9.2z" />
      <path d="M9.4 15.8l-2.1 1.6.5 2.9 2.5-2M14.6 15.8l2.1 1.6-.5 2.9-2.5-2" />
      <circle cx="12" cy="10.8" r="1.5" />
    </svg>
  )
};

export function renderBotIcon(icoName: string, size = 22, className = '') {
  switch (icoName) {
    case 'ai_neural': return <Icons.AiNeural size={size} className={className} />;
    case 'atom': return <Icons.Atom size={size} className={className} />;
    case 'ai_screen': return <Icons.AiScreen size={size} className={className} />;
    case 'target': return <Icons.Target size={size} className={className} />;
    case 'spiral': return <Icons.Spiral size={size} className={className} />;
    case 'bars_grid': return <Icons.BarsGrid size={size} className={className} />;
    case 'scope': return <Icons.Scope size={size} className={className} />;
    case 'zone_block': return <Icons.ZoneBlock size={size} className={className} />;
    case 'bolt': return <Icons.Bolt size={size} className={className} />;
    case 'crown': return <Icons.Crown size={size} className={className} />;
    default: return <Icons.Rocket size={size} className={className} />;
  }
}
