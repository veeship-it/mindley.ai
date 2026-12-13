import React from 'react';

type CardTone = 'white' | 'ivory' | 'aubergine' | 'lilac' | 'sage';

interface CardProps {
  tone?: CardTone;
  className?: string;
  children: React.ReactNode;
}

const TONE_CLASSES: Record<CardTone, string> = {
  white: 'bg-white border border-aubergine/10 shadow-atlas-soft text-ink',
  ivory: 'bg-ivory-warm border border-aubergine/10 text-ink',
  aubergine: 'bg-aubergine border border-aubergine text-ivory shadow-atlas',
  lilac: 'bg-lilac-soft/75 border border-lilac text-ink',
  sage: 'bg-sage-soft/75 border border-sage/50 text-ink',
};

export const Card: React.FC<CardProps> = ({
  tone = 'white',
  className = '',
  children,
}) => {
  return (
    <div className={`rounded-atlas p-6 ${TONE_CLASSES[tone]} ${className}`}>
      {children}
    </div>
  );
};
