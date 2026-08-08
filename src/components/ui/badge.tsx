import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider transition-colors duration-150',
  {
    variants: {
      variant: {
        default: 'bg-[#F4F9FF] text-[#2D69EB] border border-[#2D69EB]/20',
        success: 'bg-[#E8F5E9] text-[#22C55E] border border-[#22C55E]/30',
        warning: 'bg-amber-50 text-amber-700 border border-amber-200',
        destructive: 'bg-red-50 text-red-600 border border-red-200',
        outline: 'border border-[#E2E8F0] text-[#828283]',
        active: 'bg-indigo-50 text-[#2F2B70] border border-[#2F2B70]/20',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  className?: string;
  children?: React.ReactNode;
}

export function Badge({ className, variant, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {children}
    </div>
  );
}

export { badgeVariants };
