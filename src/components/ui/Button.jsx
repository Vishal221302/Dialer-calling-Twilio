import React from 'react';
import { cn } from '../../utils/helpers';
import { motion } from 'framer-motion';

export const Button = React.forwardRef(({ 
  className, 
  variant = 'primary', 
  size = 'md', 
  children, 
  animated = true,
  ...props 
}, ref) => {
  const baseStyles = "inline-flex items-center justify-center rounded-xl font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  
  const variants = {
    primary: "text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:shadow-lg hover:shadow-purple-500/30",
    secondary: "text-white bg-gradient-to-br from-blue-500 to-cyan-400 hover:shadow-lg hover:shadow-cyan-500/30",
    success: "text-white bg-gradient-to-r from-emerald-500 to-teal-400 hover:shadow-lg hover:shadow-emerald-500/30",
    danger: "text-white bg-gradient-to-r from-rose-500 to-red-500 hover:shadow-lg hover:shadow-red-500/30",
    ghost: "bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300",
    outline: "border-2 border-indigo-500 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
  };

  const sizes = {
    sm: "h-9 px-3 text-sm",
    md: "h-11 px-6 text-base",
    lg: "h-14 px-8 text-lg",
    icon: "h-11 w-11"
  };

  const Component = animated ? motion.button : "button";
  const motionProps = animated ? { whileHover: { scale: 1.05 }, whileTap: { scale: 0.95 } } : {};

  return (
    <Component
      ref={ref}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  );
});

Button.displayName = "Button";
