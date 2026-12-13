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
    wrapper: 'bg-pale-rose border-blush-deep text-charcoal',
    icon: <Info className="h-5 w-5 shrink-0 text-berry" aria-hidden="true" />,
  },
  success: {
    wrapper: 'bg-blush/65 border-deep-pink/25 text-charcoal',
    icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-deep-pink" aria-hidden="true" />,
  },
  warning: {
    wrapper: 'bg-pale-rose border-deep-pink/40 text-charcoal',
    icon: <ShieldAlert className="h-5 w-5 shrink-0 text-deep-pink" aria-hidden="true" />,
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
          {title && <p className="font-semibold text-charcoal">{title}</p>}
          <p className="leading-relaxed opacity-90">{message}</p>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
