import React from 'react';

type CardTone = 'white' | 'ivory' | 'pale-rose' | 'blush' | 'berry' | 'charcoal';

interface CardProps {
  tone?: CardTone;
  className?: string;
  children: React.ReactNode;
}

const TONE_CLASSES: Record<CardTone, string> = {
  white: 'bg-white border border-charcoal/10 shadow-atlas-soft text-charcoal',
  ivory: 'bg-ivory-warm border border-charcoal/10 text-charcoal',
  'pale-rose': 'bg-pale-rose border border-deep-pink/15 text-charcoal',
  blush: 'bg-blush/75 border border-deep-pink/20 text-charcoal',
  berry: 'bg-berry border border-berry text-ivory shadow-atlas',
  charcoal: 'bg-charcoal border border-charcoal text-ivory shadow-atlas',
};

export const Card: React.FC<CardProps> = ({
  tone = 'white',
  className = '',
  children,
}) => {
  return (
    <div className={`rounded-atlas p-6 transition-colors duration-200 ${TONE_CLASSES[tone]} ${className}`}>
      {children}
    </div>
  );
};
