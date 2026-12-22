import React from 'react';
import { motion } from 'motion/react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#263F35] text-white hover:bg-[#1d3129] border border-[#263F35]',
  emerald:
    'bg-[#FAF8F2] text-[#263F35] border border-[#C6A96B] hover:bg-[#263F35] hover:text-white hover:border-[#263F35]',
  secondary:
    'bg-white text-[#263F35] border border-[#EAE8E2] hover:border-[#C6A96B] hover:bg-[#FAF8F2]',
  softBlue:
    'bg-[#FAF8F2] text-[#263F35] border border-[#EAE8E2] hover:border-[#C6A96B]',
  ghost:
    'bg-transparent text-[#263F35] hover:bg-[#FAF8F2] border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'min-h-[40px] px-4 py-2 text-[0.82rem] tracking-[0.02em]',
  md: 'min-h-[44px] px-5 py-2.5 text-[0.84rem] tracking-[0.02em]',
  lg: 'min-h-[50px] px-7 py-3 text-[0.88rem] tracking-[0.025em]',
};

export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-[3px] font-medium transition-all duration-200 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed select-none',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className,
  ].join(' ');

  if (Component === 'button') {
    return (
      <motion.button
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.16 }}
        className={classes}
        type={props.type || 'button'}
        {...props}
      >
        {children}
      </motion.button>
    );
  }

  return (
    <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.99 }} transition={{ duration: 0.16 }} className="inline-flex">
      <Component className={classes} {...props}>
        {children}
      </Component>
    </motion.div>
  );
}
