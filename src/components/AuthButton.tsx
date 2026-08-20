import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface AuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  children: ReactNode;
}

export default function AuthButton({ loading, children, disabled, className = '', ...props }: AuthButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`w-full inline-flex items-center justify-center gap-2 bg-white text-gray-950 text-sm font-semibold px-6 py-3.5 rounded-lg transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${className}`}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-gray-400/40 border-t-gray-700 rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}
