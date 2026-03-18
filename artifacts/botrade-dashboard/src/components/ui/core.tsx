import * as React from "react"
import { cn } from "@/lib/utils"

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-xl border border-white/[0.06] bg-card text-card-foreground premium-shadow transition-all duration-300",
        className
      )}
      {...props}
    />
  )
)
Card.displayName = "Card"

export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default' | 'outline' | 'ghost' | 'danger' | 'success', size?: 'sm' | 'md' | 'lg' }>(
  ({ className, variant = 'default', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
          {
            'bg-primary text-primary-foreground hover:bg-primary/90 glow-primary-hover': variant === 'default',
            'border border-white/10 bg-transparent hover:bg-white/5 text-foreground': variant === 'outline',
            'hover:bg-white/5 text-muted-foreground hover:text-foreground': variant === 'ghost',
            'bg-destructive/10 text-destructive hover:bg-destructive/20 border border-destructive/20': variant === 'danger',
            'bg-success/10 text-success hover:bg-success/20 border border-success/20': variant === 'success',
            'h-9 px-4 text-sm': size === 'sm',
            'h-11 px-6 text-base': size === 'md',
            'h-12 px-8 text-lg': size === 'lg',
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export const Badge = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { variant?: 'default' | 'active' | 'paused' | 'pending' | 'approved' | 'rejected' | 'vip' | 'success' | 'destructive' | 'info' }>(
  ({ className, variant = 'default', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors border",
          variant === 'default' && 'bg-white/5 text-foreground border-white/10',
          variant === 'active' && 'bg-primary/10 text-primary border-primary/20',
          variant === 'paused' && 'bg-muted text-muted-foreground border-white/5',
          variant === 'pending' && 'bg-orange-500/10 text-orange-400 border-orange-500/30',
          variant === 'approved' && 'bg-success/10 text-success border-success/20',
          variant === 'success' && 'bg-green-500/10 text-green-400 border-green-500/20',
          variant === 'rejected' && 'bg-destructive/10 text-destructive border-destructive/20',
          variant === 'destructive' && 'bg-red-500/10 text-red-400 border-red-500/20',
          variant === 'info' && 'bg-blue-500/10 text-blue-400 border-blue-500/20',
          variant === 'vip' && 'bg-primary/20 text-primary border-primary/30 glow-primary',
          className
        )}
        {...props}
      />
    )
  }
)
Badge.displayName = "Badge"

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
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
        "text-sm font-medium leading-none text-muted-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-1.5 block",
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
          "flex min-h-[80px] w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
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
          "flex h-11 w-full appearance-none rounded-lg border border-primary/30 bg-[#111827] px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary hover:border-primary/60 disabled:cursor-not-allowed disabled:opacity-50 transition-colors [color-scheme:dark]",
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
