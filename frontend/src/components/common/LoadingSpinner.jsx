import React from 'react';
import { PaintLoader } from './PaintLoader';

/**
 * LoadingSpinner
 * Site-customized loading widget representing Trichy Royal Painting Contractors.
 * Uses the animated paint roller and wet paint stroke.
 */
export const LoadingSpinner = ({
  label = 'Loading...',
  sublabel = 'Trichy Royal Painting Contractors',
  size = 'md',
  className = '',
  theme = 'light',
  fullScreen = false,
}) => {
  return (
    <PaintLoader
      label={label}
      sublabel={sublabel}
      size={size}
      className={className}
      theme={theme}
      fullScreen={fullScreen}
    />
  );
};

export { PaintLoader };
export default LoadingSpinner;
