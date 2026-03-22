import * as React from "react"
import { cn } from "@/lib/utils"

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-2xl text-card-foreground card-premium",
        className
      )}
      {...props}
    />
  )
)
Card.displayName = "Card"

export const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'default' | 'outline' | 'ghost' | 'danger' | 'success';
    size?: 'sm' | 'md' | 'lg';
  }
>(({ className, variant = 'default', size = 'md', ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-xl font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 tracking-wide",
        variant === 'default'  && 'btn-primary-premium text-black text-sm',
        variant === 'outline'  && 'border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/[0.12] text-foreground/90 backdrop-blur-sm shadow-[0_2px_8px_rgba(0,0,0,0.3)]',
        variant === 'ghost'    && 'hover:bg-white/[0.05] text-muted-foreground hover:text-foreground/90',
        variant === 'danger'   && 'bg-destructive/[0.08] text-destructive hover:bg-destructive/[0.15] border border-destructive/20 shadow-[0_0_0_0_rgba(239,68,68,0)] hover:shadow-[0_0_16px_rgba(239,68,68,0.15)]',
        variant === 'success'  && 'bg-success/[0.08] text-success hover:bg-success/[0.15] border border-success/20 shadow-[0_0_0_0_rgba(16,185,129,0)] hover:shadow-[0_0_16px_rgba(16,185,129,0.15)]',
        size === 'sm' && 'h-9 px-4 text-xs',
        size === 'md' && 'h-11 px-6 text-sm',
        size === 'lg' && 'h-12 px-8 text-base',
        className
      )}
      {...props}
    />
  )
})
Button.displayName = "Button"

export const Badge = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    variant?: 'default' | 'active' | 'paused' | 'pending' | 'approved' | 'rejected' | 'vip' | 'success' | 'destructive' | 'info';
  }
>(({ className, variant = 'default', ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-all duration-300 border whitespace-nowrap",
        variant === 'default'     && 'bg-white/[0.05] text-foreground/70 border-white/[0.07]',
        variant === 'active'      && 'bg-primary/10 text-primary border-primary/20 badge-pulse-pending',
        variant === 'paused'      && 'bg-white/[0.04] text-muted-foreground border-white/[0.06]',
        variant === 'pending'     && 'bg-orange-500/10 text-orange-400 border-orange-500/20 badge-glow-pending',
        variant === 'approved'    && 'bg-success/10 text-success border-success/20 badge-glow-success',
        variant === 'success'     && 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 badge-glow-success',
        variant === 'rejected'    && 'bg-destructive/10 text-destructive border-destructive/20 badge-glow-danger',
        variant === 'destructive' && 'bg-red-500/10 text-red-400 border-red-500/20 badge-glow-danger',
        variant === 'info'        && 'bg-blue-500/10 text-blue-300 border-blue-500/20',
        variant === 'vip'         && 'bg-primary/15 text-primary border-primary/25 badge-glow-primary',
        className
      )}
      {...props}
    />
  )
})
Badge.displayName = "Badge"

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-sm text-foreground/90 ring-offset-background placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:border-primary/55 focus-visible:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 backdrop-blur-sm hover:border-white/[0.13] hover:bg-white/[0.055] input-focus-glow",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "text-xs font-semibold leading-none text-muted-foreground/70 uppercase tracking-widest peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block",
        className
      )}
      {...props}
    />
  )
)
Label.displayName = "Label"

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-foreground/90 ring-offset-background placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:border-primary/60 focus-visible:ring-1 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 resize-none",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => {
    return (
      <select
        className={cn(
          "flex h-11 w-full appearance-none rounded-xl border border-white/[0.08] bg-[#0F1320] px-4 py-2 text-sm text-foreground/90 ring-offset-background focus-visible:outline-none focus-visible:border-primary/60 focus-visible:ring-1 focus-visible:ring-primary/40 hover:border-white/[0.12] disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 [color-scheme:dark]",
          className
        )}
        ref={ref}
        {...props}
      >
        {props.children}
      </select>
    )
  }
)
Select.displayName = "Select"
