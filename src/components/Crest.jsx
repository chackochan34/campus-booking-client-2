// Placeholder college seal. Replace with your college logo image when you have one.
export default function Crest({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="College seal">
      <circle cx="32" cy="32" r="30" fill="#6b1d2a" />
      <circle cx="32" cy="32" r="26" fill="none" stroke="#c9962b" strokeWidth="1.5" />
      <path d="M18 46V30a14 14 0 0 1 28 0v16z" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M26 46V32a6 6 0 0 1 12 0v14z" fill="#c9962b" />
      <path d="M14 46h36" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
