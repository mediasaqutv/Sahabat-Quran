const VARIANTS = {
  primary:
    'bg-gradient-to-r from-[#37853F] to-[#4FC359] text-white font-semibold hover:brightness-105 shadow-lg shadow-[#37853F]/25',
  gold:
    'bg-[#D0B566] text-[#1D3B1F] font-semibold hover:bg-[#DEC57B] shadow-lg shadow-black/15',
  white:
    'bg-white text-[#37853F] font-semibold hover:bg-[#EEF8EF] shadow-lg shadow-black/10',
  glass:
    'border border-white/35 bg-white/15 text-white backdrop-blur-md hover:bg-white/25',
  outline:
    'border border-[#37853F]/30 text-[#37853F] hover:border-[#37853F] hover:bg-[#EEF8EF]',
};

export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
