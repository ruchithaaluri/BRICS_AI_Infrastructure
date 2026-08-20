import type { InputHTMLAttributes, ReactNode } from 'react';

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  trailing?: ReactNode;
}

export default function AuthInput({ label, error, trailing, id, ...props }: AuthInputProps) {
  const inputId = id || label.replace(/\s+/g, '-').toLowerCase();
  return (
    <div className="w-full">
      <label htmlFor={inputId} className="block text-xs font-medium text-white/50 tracking-wide mb-2">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          className={`w-full bg-white/[0.04] border rounded-lg px-4 py-3 text-sm text-white placeholder-white/30 transition-all duration-200 focus:outline-none focus:bg-white/[0.06] ${
            error
              ? 'border-red-400/50 focus:border-red-400/70'
              : 'border-white/10 focus:border-cyan-400/50'
          }`}
          {...props}
        />
        {trailing && <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-400/80">{error}</p>}
    </div>
  );
}
