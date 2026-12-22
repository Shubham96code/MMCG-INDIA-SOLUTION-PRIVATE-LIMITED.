import React from 'react';
import { motion } from 'motion/react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#183B35] text-white hover:bg-[#122e29] border border-transparent shadow-[0_1px_2px_rgba(24,59,53,0.14)]',
  gold:
    'bg-[#C6A96B] text-[#183B35] hover:bg-[#b89a5c] border border-transparent shadow-[0_1px_2px_rgba(198,169,107,0.22)] font-semibold',
  emerald:
    'bg-[#183B35] text-white hover:bg-[#122e29] border border-[#C6A96B]/40 shadow-[0_1px_2px_rgba(24,59,53,0.14)]',
  secondary:
    'bg-white text-[#183B35] border border-[#E5E1D8] hover:border-[#C6A96B] hover:bg-[#F7F5EF]',
  softBlue:
    'bg-[#F7F5EF] text-[#183B35] border border-[#E5E1D8] hover:bg-[#efeadd]',
  ghost:
    'bg-transparent text-[#183B35] hover:bg-[#F7F5EF] border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'min-h-[40px] px-4 py-2 text-sm',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-[0.95rem]',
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
    'inline-flex items-center justify-center gap-2 rounded-[10px] font-medium transition-colors duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed select-none',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className,
  ].join(' ');

  if (Component === 'button') {
    return (
      <motion.button
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.985 }}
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
    <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.16 }} className="inline-flex">
      <Component className={classes} {...props}>
        {children}
      </Component>
    </motion.div>
  );
}
