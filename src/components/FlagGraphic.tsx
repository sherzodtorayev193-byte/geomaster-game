import React from 'react';

interface FlagGraphicProps {
  iso2: string;
  countryName: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<FlagGraphicProps['size']>, string> = {
  xs: 'w-8 h-6 rounded-[4px]',
  sm: 'w-12 h-9 rounded-md',
  md: 'w-20 h-[60px] rounded-lg',
  lg: 'w-36 h-[108px] sm:w-44 sm:h-[132px] rounded-xl',
  xl: 'w-64 h-48 sm:w-80 sm:h-60 rounded-2xl',
};

export const FlagGraphic: React.FC<FlagGraphicProps> = ({
  iso2,
  countryName,
  size = 'md',
  className = '',
}) => {
  return (
    <span
      role="img"
      aria-label={`Flag of ${countryName}`}
      className={`fi fi-${iso2.toLowerCase()} fi-card relative inline-block overflow-hidden border border-white/25 shadow-md shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    />
  );
};
