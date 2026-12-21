import React from 'react';
import { motion } from 'motion/react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#19A987] text-[#091916] font-semibold hover:bg-[#22be99] border border-transparent shadow-[0_0_24px_rgba(25,169,135,0.28)]',
  emerald:
    'bg-[#142D28] text-[#9DE8C8] border border-[#19A987]/40 hover:bg-[#19A987] hover:text-[#091916]',
  secondary:
    'bg-white/[0.06] text-[#F5F4EF] border border-white/15 hover:border-[#9DE8C8]/45 hover:bg-white/[0.12] backdrop-blur-md',
  softBlue:
    'bg-[#A99BFF]/15 text-[#E5E0FF] border border-[#A99BFF]/35 hover:bg-[#A99BFF]/25',
  ghost:
    'bg-transparent text-[#F5F4EF]/85 hover:text-[#F5F4EF] hover:bg-white/[0.07] border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'min-h-[40px] px-4 py-2 text-sm',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[50px] px-6 py-3 text-[0.95rem]',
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
    'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed select-none',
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
