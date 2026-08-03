export default function BoltMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="Bolt" role="img">
      {/* hard hat brim */}
      <path d="M4 15.5h32" stroke="var(--amber)" strokeWidth="2" strokeLinecap="square" />
      {/* hard hat dome with center rib */}
      <path
        d="M9 15.5a11 11 0 0 1 22 0"
        fill="var(--amber)"
        fillOpacity="0.16"
        stroke="var(--amber)"
        strokeWidth="2"
      />
      <path d="M20 5.2v10.3" stroke="var(--amber)" strokeWidth="1.6" />

      {/* head chassis */}
      <rect x="9.5" y="18" width="21" height="15" stroke="var(--steel)" strokeWidth="1.8" />

      {/* visor */}
      <rect x="12.5" y="21" width="15" height="6" fill="var(--amber)" fillOpacity="0.9" />
      {/* visor scan gap */}
      <path d="M12.5 24h15" stroke="var(--panel)" strokeWidth="1.2" />

      {/* jaw vents */}
      <path d="M14 30h4M22 30h4" stroke="var(--steel)" strokeWidth="1.6" strokeLinecap="square" />

      {/* antenna bolts */}
      <path d="M9.5 22.5H6.5M30.5 22.5h3" stroke="var(--steel)" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}
