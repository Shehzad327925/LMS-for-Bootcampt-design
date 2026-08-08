import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D69EB] disabled:pointer-events-none disabled:opacity-50 min-h-[44px] px-4 py-2.5 cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-[#2D69EB] text-white hover:bg-[#0E3B9A] shadow-xs',
        secondary: 'bg-[#F4F9FF] text-[#2D69EB] hover:bg-[#E4F0FF] border border-[#2D69EB]/20',
        outline: 'border border-[#E2E8F0] bg-white text-[#0A0A0A] hover:bg-[#F8FAFA] hover:text-[#2D69EB]',
        ghost: 'text-[#0A0A0A] hover:bg-[#F4F9FF] hover:text-[#2D69EB]',
        destructive: 'bg-red-600 text-white hover:bg-red-700 shadow-xs',
        success: 'bg-[#22C55E] text-white hover:bg-emerald-600 shadow-xs',
      },
      size: {
        default: 'h-11 px-4 py-2.5',
        sm: 'h-9 px-3 text-xs min-h-[36px]',
        lg: 'h-12 px-6 text-base min-h-[48px]',
        icon: 'h-11 w-11 p-2.5 min-h-[44px] min-w-[44px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
