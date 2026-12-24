// Hand-made SVG illustrations (no external images, no copyright issues)

const rays = Array.from({ length: 12 }, (_, i) => {
  const a = (i * 30 * Math.PI) / 180;
  return [540 + 52 * Math.cos(a), 86 + 52 * Math.sin(a), 540 + 70 * Math.cos(a), 86 + 70 * Math.sin(a)];
});
const bunting = ['#f43f5e', '#fbbf24', '#22d3ee', '#a855f7', '#4ade80'];

export function CampusScene({ className = '' }) {
  return (
    <svg viewBox="0 0 640 440" className={className} role="img" aria-label="Colourful school campus illustration" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" /><stop offset=".6" stopColor="#bae6fd" /><stop offset="1" stopColor="#fef9c3" />
        </linearGradient>
        <linearGradient id="cs-roof" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7c3aed" /><stop offset="1" stopColor="#ec4899" /></linearGradient>
        <linearGradient id="cs-hill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#86efac" /><stop offset="1" stopColor="#4ade80" /></linearGradient>
        <linearGradient id="cs-hill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4ade80" /><stop offset="1" stopColor="#16a34a" /></linearGradient>
      </defs>
      <rect width="640" height="440" rx="28" fill="url(#cs-sky)" />

      {/* sun */}
      <circle cx="540" cy="86" r="72" fill="#fde047" opacity=".3" />
      <g stroke="#fbbf24" strokeWidth="4" strokeLinecap="round">
        {rays.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />)}
      </g>
      <circle cx="540" cy="86" r="42" fill="#fbbf24" />
      <circle cx="540" cy="86" r="30" fill="#fde047" />

      {/* clouds + birds */}
      <g fill="#fff" opacity=".95">
        <ellipse cx="112" cy="70" rx="48" ry="15" /><ellipse cx="142" cy="58" rx="30" ry="16" /><ellipse cx="86" cy="62" rx="26" ry="13" />
        <ellipse cx="400" cy="46" rx="40" ry="12" /><ellipse cx="424" cy="36" rx="24" ry="13" />
      </g>
      <path d="M470 150 q8 -9 16 0 q8 -9 16 0" stroke="#334155" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M262 112 q6 -7 12 0 q6 -7 12 0" stroke="#334155" strokeWidth="2.2" fill="none" strokeLinecap="round" />

      {/* hills */}
      <path d="M0 330 Q160 268 320 322 T640 300 V440 H0Z" fill="url(#cs-hill1)" />
      <path d="M0 362 Q200 322 380 358 T640 346 V440 H0Z" fill="url(#cs-hill2)" />

      {/* balloons */}
      <g>
        {[[62, 148, '#f43f5e'], [92, 124, '#fbbf24'], [122, 152, '#22d3ee']].map(([x, y, c]) => (
          <g key={x}><line x1={x} y1={y + 22} x2="92" y2="236" stroke="#64748b" strokeWidth="1.5" /><ellipse cx={x} cy={y} rx="15" ry="19" fill={c} /><ellipse cx={x - 5} cy={y - 6} rx="4" ry="6" fill="#fff" opacity=".45" /></g>
        ))}
      </g>

      {/* side wings */}
      <rect x="90" y="236" width="142" height="14" rx="4" fill="url(#cs-roof)" />
      <rect x="96" y="250" width="130" height="112" fill="#ffedd5" />
      <rect x="408" y="236" width="142" height="14" rx="4" fill="url(#cs-roof)" />
      <rect x="414" y="250" width="130" height="112" fill="#ffedd5" />
      <g fill="#bfdbfe" stroke="#6366f1" strokeWidth="2.5">
        {[112, 150, 188].map((x) => <rect key={`l1${x}`} x={x} y="266" width="24" height="34" rx="4" />)}
        {[112, 150, 188].map((x) => <rect key={`l2${x}`} x={x} y="314" width="24" height="34" rx="4" />)}
        {[430, 468, 506].map((x) => <rect key={`r1${x}`} x={x} y="266" width="24" height="34" rx="4" />)}
        {[430, 468, 506].map((x) => <rect key={`r2${x}`} x={x} y="314" width="24" height="34" rx="4" />)}
      </g>

      {/* main hall */}
      <polygon points="198,230 320,142 442,230" fill="url(#cs-roof)" />
      <polygon points="228,226 320,160 412,226" fill="#fff" opacity=".18" />
      <rect x="206" y="226" width="228" height="14" rx="4" fill="#fde68a" />
      <rect x="216" y="240" width="208" height="122" fill="#fff7ed" />
      {bunting.concat(bunting, bunting).slice(0, 8).map((c, i) => (
        <polygon key={i} points={`${226 + i * 25},240 ${244 + i * 25},240 ${235 + i * 25},256`} fill={c} />
      ))}
      {[232, 262, 378, 408].map((x) => <rect key={x} x={x} y="262" width="14" height="94" rx="3" fill="#fed7aa" />)}
      <rect x="296" y="288" width="48" height="74" rx="22" fill="#7c3aed" />
      <rect x="318" y="302" width="4" height="60" fill="#a78bfa" />
      <circle cx="334" cy="332" r="3" fill="#fbbf24" />
      <circle cx="320" cy="198" r="19" fill="#fff" stroke="#7c3aed" strokeWidth="3.5" />
      <path d="M320 186 V198 L329 203" stroke="#7c3aed" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <line x1="320" y1="142" x2="320" y2="98" stroke="#475569" strokeWidth="3" />
      <polygon points="320,98 358,109 320,122" fill="#ef4444" />

      {/* steps + path */}
      <rect x="282" y="362" width="76" height="8" rx="2" fill="#fcd34d" />
      <rect x="272" y="370" width="96" height="8" rx="2" fill="#fbbf24" />
      <polygon points="284,378 356,378 420,440 220,440" fill="#fde68a" />

      {/* trees with blossoms */}
      <rect x="46" y="296" width="9" height="66" fill="#92400e" />
      <circle cx="50" cy="284" r="36" fill="#22c55e" /><circle cx="28" cy="306" r="22" fill="#16a34a" /><circle cx="72" cy="304" r="20" fill="#16a34a" />
      {[[40, 270], [60, 282], [34, 296], [66, 300], [50, 300]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill="#f472b6" />)}
      <rect x="586" y="296" width="9" height="66" fill="#92400e" />
      <circle cx="590" cy="284" r="36" fill="#22c55e" /><circle cx="612" cy="306" r="22" fill="#16a34a" /><circle cx="568" cy="304" r="20" fill="#16a34a" />
      {[[580, 272], [600, 284], [574, 298], [606, 302], [590, 296]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill="#fb923c" />)}

      {/* school bus */}
      <rect x="436" y="372" width="122" height="40" rx="9" fill="#fbbf24" />
      <rect x="436" y="396" width="122" height="5" fill="#f59e0b" />
      {[446, 472, 498].map((x) => <rect key={x} x={x} y="378" width="20" height="14" rx="3" fill="#bae6fd" />)}
      <rect x="526" y="378" width="24" height="18" rx="4" fill="#e0f2fe" />
      <text x="486" y="409" fontSize="8" fontWeight="700" textAnchor="middle" fill="#1e293b">SCHOOL</text>
      <circle cx="466" cy="414" r="9" fill="#1e293b" /><circle cx="466" cy="414" r="4" fill="#94a3b8" />
      <circle cx="530" cy="414" r="9" fill="#1e293b" /><circle cx="530" cy="414" r="4" fill="#94a3b8" />

      {/* students with backpacks */}
      {[[240, 406, '#6366f1', '#fbbf24', '#1e293b'], [292, 416, '#ec4899', '#22d3ee', '#7c2d12'], [348, 408, '#f59e0b', '#6366f1', '#1e293b'], [398, 418, '#10b981', '#f43f5e', '#7c2d12']].map(([x, y, c, pack, hair]) => (
        <g key={x}>
          <rect x={x - 6} y={y - 6} width="5" height="16" rx="2" fill="#1e293b" />
          <rect x={x + 1} y={y - 6} width="5" height="16" rx="2" fill="#1e293b" />
          <rect x={x - 16} y={y - 30} width="9" height="22" rx="4" fill={pack} />
          <rect x={x - 10} y={y - 32} width="20" height="28" rx="8" fill={c} />
          <circle cx={x} cy={y - 42} r="10" fill="#fcd9b6" />
          <path d={`M${x - 10} ${y - 44} q10 -14 20 0`} fill={hair} />
          <circle cx={x - 3.5} cy={y - 42} r="1.2" fill="#1e293b" /><circle cx={x + 3.5} cy={y - 42} r="1.2" fill="#1e293b" />
        </g>
      ))}
    </svg>
  );
}

export function StudyArt({ className = '' }) {
  return (
    <svg viewBox="0 0 260 210" className={className} role="img" aria-label="Graduation cap, books and pencil" xmlns="http://www.w3.org/2000/svg">
      {/* sparkles */}
      <g fill="#fde047">
        <path d="M24 40 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z" />
        <path d="M232 112 l2.5 7 7 2.5 -7 2.5 -2.5 7 -2.5 -7 -7 -2.5 7 -2.5z" />
      </g>
      <path d="M232 28 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="#fff" />
      <circle cx="30" cy="110" r="4" fill="#22d3ee" /><circle cx="226" cy="64" r="3.5" fill="#f472b6" />

      {/* cap */}
      <polygon points="86,62 130,82 174,62 174,92 130,112 86,92" fill="#6d28d9" />
      <polygon points="130,18 220,50 130,82 40,50" fill="#4c1d95" />
      <polygon points="130,18 220,50 130,50" fill="#7c3aed" opacity=".55" />
      <circle cx="130" cy="50" r="5" fill="#fbbf24" />
      <path d="M130 50 L208 56" stroke="#fbbf24" strokeWidth="2.5" />
      <line x1="208" y1="56" x2="208" y2="100" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="208" cy="104" r="7" fill="#fbbf24" />

      {/* books */}
      <rect x="50" y="178" width="160" height="22" rx="5" fill="#ec4899" /><rect x="60" y="185" width="140" height="3" rx="1.5" fill="#fff" opacity=".65" />
      <rect x="60" y="154" width="138" height="22" rx="5" fill="#22d3ee" /><rect x="70" y="161" width="118" height="3" rx="1.5" fill="#fff" opacity=".65" />
      <rect x="70" y="130" width="120" height="22" rx="5" fill="#fbbf24" /><rect x="80" y="137" width="100" height="3" rx="1.5" fill="#fff" opacity=".65" />
      <rect x="80" y="118" width="100" height="14" rx="4" fill="#4ade80" />

      {/* pencil */}
      <g transform="rotate(-28 222 176)">
        <rect x="204" y="166" width="62" height="12" rx="2" fill="#fb923c" /><rect x="204" y="166" width="14" height="12" rx="2" fill="#f472b6" />
        <polygon points="266,166 266,178 282,172" fill="#fde68a" /><polygon points="276,170 276,174 282,172" fill="#1e293b" />
      </g>
    </svg>
  );
}
