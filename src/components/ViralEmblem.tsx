export function ViralEmblem({ size = 18 }: { size?: number }) {
  return (
    <span
      className="relative inline-flex items-center justify-center shrink-0 w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 text-white"
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="3" y="9.5" width="2.2" height="5" rx="1.1" fill="currentColor" fillOpacity="0.6" />
        <rect x="7" y="5.5" width="2.2" height="13" rx="1.1" fill="currentColor" fillOpacity="0.88" />
        <rect x="11" y="3" width="2.2" height="18" rx="1.1" fill="currentColor" />
        <rect x="15" y="6.5" width="2.2" height="11" rx="1.1" fill="currentColor" fillOpacity="0.88" />
        <rect x="19" y="10" width="2.2" height="4" rx="1.1" fill="currentColor" fillOpacity="0.6" />
      </svg>
    </span>
  );
}
