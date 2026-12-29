export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 44" className={className} aria-hidden="true">
      <path d="M2 3h13l10 25L35 3h12L30 41H19z" fill="#F36F21" />
      <path d="M50.4 3h12l-17 38h-12z" fill="currentColor" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-[13px] text-white">
      <Mark className="h-[34px] w-[50px]" />
      <span className="display text-[18px] leading-[1.1]">
        Vijay Veer
        <br />
        Roadmaster
      </span>
    </span>
  );
}
