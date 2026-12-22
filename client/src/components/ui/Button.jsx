import React from 'react';
import { motion } from 'motion/react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#183B35] text-white hover:bg-[#252925] border border-[#183B35]',
  emerald:
    'bg-[#F7F5EF] text-[#183B35] border border-[#C6A96B] hover:bg-[#183B35] hover:text-white hover:border-[#183B35]',
  secondary:
    'bg-white text-[#252925] border border-[#DFDBD0] hover:border-[#C6A96B] hover:bg-[#F7F5EF]',
  softBlue:
    'bg-[#F7F5EF] text-[#183B35] border border-[#E5E1D8] hover:border-[#C6A96B]',
  ghost:
    'bg-transparent text-[#252925] hover:bg-[#F7F5EF] border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'min-h-[40px] px-4 py-2 text-[0.82rem]',
  md: 'min-h-[44px] px-5 py-2.5 text-[0.84rem]',
  lg: 'min-h-[48px] px-6 py-3 text-[0.88rem]',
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
    'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed select-none tracking-[0.01em]',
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
