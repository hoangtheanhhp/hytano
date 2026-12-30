interface HankoBadgeProps {
  label?: string;
}

export function HankoBadge({ label = "HY" }: HankoBadgeProps) {
  return (
    <span
      title="HYTANO — Gia đình Anh & Yến"
      className="hanko-stamp px-1.5 py-0.5 text-[11px] leading-none rounded-[2px]"
    >
      {label}
    </span>
  );
}
