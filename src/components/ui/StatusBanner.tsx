import React from 'react';
import { AlertCircle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';

type BannerKind = 'info' | 'success' | 'warning' | 'error';

interface StatusBannerProps {
  kind: BannerKind;
  title?: string;
  message: string;
  action?: React.ReactNode;
  className?: string;
}

const STYLES: Record<BannerKind, { wrapper: string; icon: React.ReactNode }> = {
  info: {
    wrapper: 'bg-lilac-soft/75 border-lilac text-aubergine',
    icon: <Info className="h-5 w-5 shrink-0 text-aubergine" aria-hidden="true" />,
  },
  success: {
    wrapper: 'bg-sage-soft/80 border-sage text-aubergine',
    icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-sage-dark" aria-hidden="true" />,
  },
  warning: {
    wrapper: 'bg-terracotta/10 border-terracotta/35 text-aubergine',
    icon: <ShieldAlert className="h-5 w-5 shrink-0 text-terracotta-dark" aria-hidden="true" />,
  },
  error: {
    wrapper: 'bg-red-50 border-red-200 text-red-900',
    icon: <AlertCircle className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />,
  },
};

export const StatusBanner: React.FC<StatusBannerProps> = ({
  kind,
  title,
  message,
  action,
  className = '',
}) => {
  const style = STYLES[kind];
  const role = kind === 'error' || kind === 'warning' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-atlas border px-4 py-3.5 text-sm ${style.wrapper} ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{style.icon}</div>
        <div>
          {title && <p className="font-semibold">{title}</p>}
          <p className="leading-relaxed opacity-90">{message}</p>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
