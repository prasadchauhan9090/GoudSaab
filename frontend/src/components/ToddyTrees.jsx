// Decorative toddy (palmyra) palm silhouettes used as a page background.
// Purely visual: fixed behind content, ignores pointer events and screen readers.

function Palm({ height = 420, lean = 0, crown = 1, className = '', style }) {
  // Trunk drawn as a slightly curved tapered path in a 200 x 600 viewBox.
  const topX = 100 + lean;
  return (
    <svg
      viewBox="0 0 200 600"
      height={height}
      className={`toddy-palm ${className}`}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      {/* Trunk */}
      <path
        d={`M92 600 C 94 420, ${topX - 10} 260, ${topX - 4} 110 L ${topX + 4} 110 C ${topX - 2} 260, 106 420, 110 600 Z`}
        fill="currentColor"
      />
      {/* Trunk rings */}
      {[520, 450, 380, 310, 240, 180].map((y) => (
        <path
          key={y}
          d={`M${94 + (lean * (600 - y)) / 500} ${y} q 6 3 12 0`}
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="2"
          fill="none"
        />
      ))}
      {/* Fan-shaped crown typical of palmyra palms */}
      <g transform={`translate(${topX} 110) scale(${crown})`} fill="currentColor">
        {[-160, -135, -110, -85, -60, -35, -10, 15, 40, 65, 90, 115, 140, 165, 195].map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M0 0 C 12 -10, 22 -40, 8 -78 L 0 -84 L -8 -78 C -22 -40, -12 -10, 0 0 Z"
          />
        ))}
        {/* Fruit cluster / toddy pot */}
        <circle cx="-6" cy="10" r="7" />
        <circle cx="7" cy="12" r="6" />
        <ellipse cx="0" cy="28" rx="9" ry="11" />
      </g>
    </svg>
  );
}

export default function ToddyTrees({ variant = 'home' }) {
  return (
    <div className="toddy-bg" aria-hidden="true">
      <div className="toddy-sun" />
      <div className="toddy-hills" />

      {/* Left grove */}
      <Palm height={520} lean={-18} className="toddy-sway-slow text-emerald-900/25" style={{ left: '-30px' }} />
      <Palm height={380} lean={12} crown={0.85} className="toddy-sway text-emerald-800/20" style={{ left: '90px' }} />
      <Palm height={250} lean={-6} crown={0.7} className="toddy-sway-slow text-emerald-700/15 hidden md:block" style={{ left: '190px' }} />

      {/* Right grove */}
      <Palm height={560} lean={20} className="toddy-sway text-emerald-900/25" style={{ right: '-30px' }} />
      <Palm height={360} lean={-14} crown={0.85} className="toddy-sway-slow text-emerald-800/20" style={{ right: '100px' }} />
      {variant === 'home' && (
        <Palm height={230} lean={8} crown={0.7} className="toddy-sway text-emerald-700/15 hidden md:block" style={{ right: '210px' }} />
      )}
    </div>
  );
}
