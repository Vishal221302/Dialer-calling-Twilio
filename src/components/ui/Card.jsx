import React from 'react';
import { cn } from '../../utils/helpers';
import { motion } from 'framer-motion';

export const Card = React.forwardRef(({ className, glass = false, children, animated = false, ...props }, ref) => {
  const baseStyles = "rounded-2xl p-6 transition-all duration-300";
  const bgStyles = glass 
    ? "glass-panel" 
    : "bg-white dark:bg-gray-900 shadow-lg border border-gray-100 dark:border-gray-800";
  
  const Component = animated ? motion.div : "div";
  const motionProps = animated ? {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3 }
  } : {};

  return (
    <Component
      ref={ref}
      className={cn(baseStyles, bgStyles, className)}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  );
});

Card.displayName = "Card";
