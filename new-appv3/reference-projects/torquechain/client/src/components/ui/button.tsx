import type {ComponentProps} from 'react';
import {Slot} from '@radix-ui/react-slot';
import {cva, type VariantProps} from 'class-variance-authority';
import {cn} from '../../lib/utils';
export const buttonVariants=cva('inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2',{variants:{variant:{default:'bg-primary text-primary-foreground hover:opacity-90',outline:'border border-border bg-background text-foreground'},size:{default:'h-10 px-4 py-2',sm:'h-8 px-3'}},defaultVariants:{variant:'default',size:'default'}});
export function Button({className,variant,size,asChild=false,...props}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & {asChild?:boolean}) {const Component=asChild?Slot:'button';return <Component data-slot="button" className={cn(buttonVariants({variant,size,className}))} {...props}/>;}
