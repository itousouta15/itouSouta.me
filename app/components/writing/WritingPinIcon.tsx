export default function WritingPinIcon({ label }: { label: string }) {
  return (
    <svg
      className="writing-pin-icon"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      <path d="M9 3h6l-1 7 4 4v2H6v-2l4-4-1-7zM12 16v5" />
    </svg>
  );
}
