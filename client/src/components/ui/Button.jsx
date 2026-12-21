import React from 'react';
import { motion } from 'motion/react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#123B45] text-white hover:bg-[#0e2f38] border border-transparent shadow-[0_1px_2px_rgba(18,59,69,0.12)]',
  emerald:
    'bg-[#19A987] text-white hover:bg-[#148e71] border border-transparent shadow-[0_1px_2px_rgba(25,169,135,0.18)]',
  secondary:
    'bg-white text-[#123B45] border border-[#E8EDF2] hover:border-[#cbd5e1] hover:bg-[#F7FAFC]',
  softBlue:
    'bg-[#EAF3FF] text-[#123B45] border border-[#d4e5ff] hover:bg-[#dcebff]',
  ghost:
    'bg-transparent text-[#123B45] hover:bg-[#F7FAFC] border border-transparent',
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
