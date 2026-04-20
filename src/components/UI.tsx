import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Button({ 
  className, 
  variant = 'primary', 
  size = 'md', 
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary: 'bg-red-600 text-white hover:bg-red-700 active:scale-95 shadow-sm',
    secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200 active:scale-95',
    outline: 'border border-slate-200 text-slate-600 hover:bg-slate-50 active:scale-95',
    ghost: 'text-slate-600 hover:bg-slate-50 active:scale-95',
    danger: 'bg-red-50 text-red-700 hover:bg-red-100 active:scale-95',
  };
  
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-2.5',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button 
      className={cn(
        'rounded-lg font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export function Input({ 
  className, icon: Icon, label, ...props 
}: React.InputHTMLAttributes<HTMLInputElement> & { 
  icon?: any;
  label?: string;
}) {
  return (
    <div className="w-full space-y-1.5">
      {label && <label className="text-sm font-semibold text-slate-700">{label}</label>}
      <div className="relative group">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-500 transition-colors">
            <Icon size={18} />
          </div>
        )}
        <input 
          className={cn(
            'w-full bg-white border border-slate-200 rounded-lg py-2 px-4 outline-none transition-all focus:border-red-500 focus:ring-4 focus:ring-red-500/10 placeholder:text-slate-400 text-sm',
            Icon && 'pl-10',
            className
          )}
          {...props}
        />
      </div>
    </div>
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div 
      className={cn('bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden p-5', className)}
      {...props}
    />
  );
}

export function Badge({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'success' | 'warning' | 'danger' }) {
    const variants = {
        default: 'bg-slate-100 text-slate-600',
        success: 'bg-green-50 text-green-800',
        warning: 'bg-amber-50 text-amber-800',
        danger: 'bg-red-50 text-red-800'
    };
    return (
        <span className={cn('px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide', variants[variant])}>
            {children}
        </span>
    );
}
