import React from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'blush' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-deep-pink text-white hover:bg-deep-pink-hover border border-deep-pink shadow-pink-glow',
  secondary:
    'bg-berry text-ivory hover:bg-berry-dark border border-berry shadow-atlas-soft',
  blush:
    'bg-blush text-berry hover:bg-blush-deep/70 border border-blush-deep/80',
  outline:
    'bg-white text-charcoal hover:bg-pale-rose hover:border-deep-pink/40 border border-charcoal/15',
  ghost:
    'bg-transparent text-berry hover:bg-pale-rose border border-transparent',
  danger:
    'bg-red-700 text-white hover:bg-red-800 border border-red-700',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-sm sm:text-base',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingText,
      disabled,
      className = '',
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-[-0.01em] transition-all duration-200 active:scale-[0.99] disabled:opacity-55 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        <span>{isLoading && loadingText ? loadingText : children}</span>
      </button>
    );
  },
);

Button.displayName = 'Button';
