import React, { useId } from 'react';
import { ConditionArtKind } from './ConditionArt';

const PLUM_DARK = '#3b1640';
const PLUM = '#5b2560';
const PLUM_LIGHT = '#7d3a80';

const Badge: React.FC<{ bx: number; by: number; tx: number; ty: number }> = ({ bx, by, tx, ty }) => {
  const angle = Math.atan2(by - ty, bx - tx);
  const spread = 6;
  const px = Math.cos(angle + Math.PI / 2) * spread;
  const py = Math.sin(angle + Math.PI / 2) * spread;
  return (
    <g>
      <polygon points={`${tx},${ty} ${bx + px},${by + py} ${bx - px},${by - py}`} fill="rgba(35,32,45,0.35)" />
      <circle cx={tx} cy={ty} r={1.6} fill="#262333" />
      <circle cx={bx} cy={by} r={9.5} fill="#fde047" stroke="#ffffff" strokeWidth={2.2} />
      <circle cx={bx} cy={by} r={9.5} fill="none" stroke="#2a2633" strokeWidth={1} />
      <path
        d={`M${bx} ${by - 5} L${bx + 5} ${by + 3.8} L${bx - 5} ${by + 3.8} Z`}
        fill="none"
        stroke="#2a2633"
        strokeWidth={1.25}
        strokeLinejoin="round"
      />
      <line x1={bx} y1={by - 1.8} x2={bx} y2={by + 0.8} stroke="#2a2633" strokeWidth={1.25} strokeLinecap="round" />
      <circle cx={bx} cy={by + 2.4} r={0.7} fill="#2a2633" />
    </g>
  );
};

/* ============================================================================
 * 1. TABLET ART
 * ========================================================================== */

export const TabletConditionArt: React.FC<{ kind: ConditionArtKind; className?: string }> = ({ kind, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const body = `tb-${uid}`;
  const wall = `tw-${uid}`;
  const spot = `ts-${uid}`;

  const renderInner = () => {
    // Screen display
    if (kind === 'display-clean' || kind === 'display-minor-spots' || kind === 'display-major-spots') {
      const gray = kind !== 'display-clean';
      return (
        <g>
          <rect x="24" y="14" width="112" height="84" rx="10" fill={`url(#${body})`} />
          <rect x="27" y="17" width="106" height="78" rx="8" fill="#0b0a10" />
          <rect x="31" y="21" width="98" height="70" rx="5" fill={gray ? '#6c6b72' : `url(#${wall})`} />
          {!gray && (
            <>
              <path d="M31 66 C 56 48, 92 78, 129 50 L129 91 L31 91 Z" fill="#ffffff" opacity=".75" />
              <path d="M31 76 C 64 60, 102 88, 129 70 L129 91 L31 91 Z" fill="#dfe3ed" opacity=".9" />
            </>
          )}
          <circle cx="80" cy="19" r="1.4" fill="#2b3448" />
          {kind === 'display-minor-spots' && (
            <>
              <circle cx="64" cy="54" r="5" fill={`url(#${spot})`} />
              <circle cx="96" cy="48" r="3.5" fill={`url(#${spot})`} />
              <Badge bx={110} by={30} tx={96} ty={48} />
            </>
          )}
          {kind === 'display-major-spots' && (
            <>
              <ellipse cx="66" cy="56" rx="14" ry="11" fill={`url(#${spot})`} />
              <line x1="94" y1="21" x2="94" y2="91" stroke="#4ade80" strokeWidth="1.5" />
              <line x1="96.5" y1="21" x2="96.5" y2="91" stroke="#22c55e" strokeWidth="0.9" opacity=".8" />
              <Badge bx={116} by={32} tx={95} ty={52} />
            </>
          )}
        </g>
      );
    }

    // Touch glass
    if (kind === 'glass-clean' || kind === 'glass-minor-scratches' || kind === 'glass-heavy-scratches' || kind === 'glass-cracked') {
      return (
        <g>
          <rect x="24" y="14" width="112" height="84" rx="10" fill={`url(#${body})`} />
          <rect x="27" y="17" width="106" height="78" rx="8" fill="#16151c" />
          <path d="M27 17 L88 17 L27 72 Z" fill="#ffffff" opacity=".06" />
          <circle cx="80" cy="19" r="1.4" fill="#2b3448" />
          {kind === 'glass-minor-scratches' && (
            <>
              <path d="M52 44 L84 34 M68 68 L98 58" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity=".8" />
              <Badge bx={112} by={28} tx={84} ty={34} />
            </>
          )}
          {kind === 'glass-heavy-scratches' && (
            <>
              <path
                d="M42 36 L80 26 M50 56 L96 42 M60 76 L112 62 M48 70 L78 52 M88 34 L116 48"
                stroke="#ffffff"
                strokeWidth="1.1"
                strokeLinecap="round"
                opacity=".85"
              />
              <Badge bx={116} by={30} tx={94} ty={43} />
            </>
          )}
          {kind === 'glass-cracked' && (
            <>
              <g stroke="#ffffff" strokeWidth="1" fill="none" opacity=".95">
                <path d="M92 52 L64 26 M92 52 L118 32 M92 52 L54 66 M92 52 L112 82 M92 52 L82 88" />
                <circle cx="92" cy="52" r="2.8" fill="#ffffff" opacity=".35" />
              </g>
              <Badge bx={118} by={28} tx={93} ty={51} />
            </>
          )}
        </g>
      );
    }

    // Back panel
    if (kind === 'back-clean' || kind === 'back-minor-scratches' || kind === 'back-heavy-scratches' || kind === 'back-broken') {
      return (
        <g>
          <rect x="24" y="14" width="112" height="84" rx="10" fill={`url(#${body})`} />
          <rect x="30" y="20" width="18" height="18" rx="5" fill={PLUM_DARK} opacity=".7" />
          <circle cx="39" cy="29" r="4.5" fill="#14111a" stroke="#473652" strokeWidth="1" />
          <circle cx="39" cy="29" r="2" fill="#23304c" />
          {kind === 'back-minor-scratches' && (
            <>
              <path d="M62 46 L94 36 M74 72 L106 62" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity=".8" />
              <Badge bx={116} by={30} tx={94} ty={36} />
            </>
          )}
          {kind === 'back-heavy-scratches' && (
            <>
              <path d="M54 34 L102 24 M50 56 L112 42 M62 78 L118 66 M68 40 L90 70" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity=".85" />
              <Badge bx={118} by={30} tx={100} ty={45} />
            </>
          )}
          {kind === 'back-broken' && (
            <>
              <path d="M90 54 L58 24 M90 54 L126 36 M90 54 L66 86 M90 54 L118 88" stroke="#ffffff" strokeWidth="1.15" fill="none" />
              <Badge bx={118} by={28} tx={90} ty={54} />
            </>
          )}
        </g>
      );
    }

    // Frame / corners
    if (kind === 'frame-clean' || kind === 'frame-minor' || kind === 'frame-heavy-dent' || kind === 'frame-bent') {
      const bent = kind === 'frame-bent';
      return (
        <g transform={bent ? 'skewX(-6) translate(6, 0)' : undefined}>
          <rect x="20" y="42" width="120" height="22" rx="11" fill={`url(#${body})`} />
          <rect x="20" y="42" width="120" height="8" rx="4" fill="#ffffff" opacity=".14" />
          <rect x="68" y="49" width="24" height="8" rx="4" fill="#0d0a10" />
          <circle cx="46" cy="53" r="1.5" fill="#160f1a" />
          <circle cx="52" cy="53" r="1.5" fill="#160f1a" />
          <circle cx="108" cy="53" r="1.5" fill="#160f1a" />
          <circle cx="114" cy="53" r="1.5" fill="#160f1a" />
          {kind === 'frame-minor' && <Badge bx={124} by={28} tx={118} ty={45} />}
          {kind === 'frame-heavy-dent' && (
            <>
              <path d="M110 42 Q118 50 128 42" fill="#160f1a" />
              <Badge bx={124} by={26} tx={118} ty={45} />
            </>
          )}
          {kind === 'frame-bent' && <Badge bx={120} by={24} tx={96} ty={43} />}
        </g>
      );
    }

    // Accessories
    if (kind === 'charger') {
      return (
        <g>
          <rect x="34" y="34" width="38" height="44" rx="7" fill={`url(#${body})`} />
          <rect x="22" y="46" width="12" height="5" rx="2" fill="#cbd5e1" />
          <rect x="22" y="61" width="12" height="5" rx="2" fill="#cbd5e1" />
          <path d="M72 56 C 102 56, 100 84, 124 80" stroke="#94a3b8" strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="122" y="75" width="14" height="10" rx="2.5" fill={PLUM_LIGHT} />
        </g>
      );
    }
    if (kind === 'box') {
      return (
        <g>
          <rect x="34" y="20" width="92" height="72" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="44" y="28" width="72" height="48" rx="5" fill={`url(#${body})`} />
          <rect x="50" y="34" width="60" height="36" rx="3" fill={`url(#${wall})`} />
          <text x="80" y="86" textAnchor="middle" fontSize="6" fontWeight="700" fill="#64748b">TABLET BOX</text>
        </g>
      );
    }
    if (kind === 'bill') {
      return (
        <g>
          <rect x="48" y="14" width="64" height="84" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="58" y="24" width="44" height="6" rx="2" fill={PLUM} />
          <line x1="58" y1="40" x2="102" y2="40" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="58" y1="50" x2="94" y2="50" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="58" y1="60" x2="100" y2="60" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="96" cy="78" r="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <path d="M91.5 78 L94.5 81 L100.5 75" stroke="#16a34a" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );
    }

    // Functional issues on Tablet
    return (
      <g>
        <rect x="24" y="16" width="112" height="80" rx="10" fill={`url(#${body})`} />
        <rect x="29" y="21" width="102" height="70" rx="7" fill="#181520" />
        {kind === 'battery' && (
          <g stroke="#ffffff" strokeWidth="2.2" fill="none">
            <rect x="64" y="44" width="32" height="22" rx="4" />
            <rect x="96" y="50" width="4" height="10" rx="1.5" fill="#ffffff" stroke="none" />
            <rect x="68" y="48" width="9" height="14" rx="1.5" fill="#f87171" stroke="none" />
          </g>
        )}
        {kind === 'wifi' && (
          <g stroke="#ffffff" strokeWidth="2.6" fill="none" strokeLinecap="round">
            <path d="M62 52 Q80 38 98 52" />
            <path d="M68 60 Q80 50 92 60" />
            <circle cx="80" cy="68" r="2.4" fill="#ffffff" stroke="none" />
          </g>
        )}
        {kind === 'network' && (
          <g fill="#ffffff">
            <rect x="64" y="60" width="5" height="10" rx="1" />
            <rect x="73" y="54" width="5" height="16" rx="1" />
            <rect x="82" y="47" width="5" height="23" rx="1" opacity=".4" />
            <rect x="91" y="40" width="5" height="30" rx="1" opacity=".3" />
          </g>
        )}
        {kind === 'speaker' && (
          <g stroke="#ffffff" strokeWidth="2.2" fill="none" strokeLinecap="round">
            <polygon points="62,51 70,51 80,42 80,70 70,61 62,61" fill="#ffffff" />
            <path d="M87 49 Q93 56 87 63 M93 44 Q102 56 93 68" />
          </g>
        )}
        {kind === 'microphone' && (
          <g stroke="#ffffff" strokeWidth="2.2" fill="none" strokeLinecap="round">
            <rect x="74" y="38" width="12" height="20" rx="6" />
            <path d="M67 52 A13 13 0 0 0 93 52 M80 65 V73 M73 73 H87" />
          </g>
        )}
        {kind === 'biometrics' && (
          <g stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round">
            <path d="M66 48 v-5 a3 3 0 0 1 3-3 h5 M86 40 h5 a3 3 0 0 1 3 3 v5 M94 64 v5 a3 3 0 0 1-3 3 h-5 M74 72 h-5 a3 3 0 0 1-3-3 v-5" />
            <path d="M74 51 v3 M86 51 v3 M75 61 q5 4 10 0" />
          </g>
        )}
        {(kind === 'front-camera' || kind === 'back-camera' || kind === 'camera-glass') && (
          <g>
            <circle cx="80" cy="56" r="14" fill="#2b2136" stroke="#ffffff" strokeWidth="1.8" />
            <circle cx="80" cy="56" r="6" fill="#0d0b12" />
            <circle cx="77.5" cy="53.5" r="2" fill="#ffffff" opacity=".7" />
          </g>
        )}
        {(kind === 'charging-port' || kind === 'power-button' || kind === 'volume-button' || kind === 'vibration' || kind === 'proximity') && (
          <g stroke="#ffffff" strokeWidth="2.2" fill="none" strokeLinecap="round">
            <rect x="64" y="47" width="32" height="18" rx="9" />
            <line x1="72" y1="56" x2="88" y2="56" />
          </g>
        )}
        <Badge bx={118} by={28} tx={92} ty={50} />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 160 112" className={className} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={PLUM_LIGHT} />
          <stop offset="50%" stopColor={PLUM} />
          <stop offset="100%" stopColor={PLUM_DARK} />
        </linearGradient>
        <linearGradient id={wall} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7f7fa" />
          <stop offset="100%" stopColor="#cfd2dc" />
        </linearGradient>
        <radialGradient id={spot}>
          <stop offset="0%" stopColor="#1e1b26" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#1e1b26" stopOpacity="0" />
        </radialGradient>
      </defs>
      {renderInner()}
    </svg>
  );
};

/* ============================================================================
 * 2. LAPTOP ART
 * ========================================================================== */

export const LaptopConditionArt: React.FC<{ kind: ConditionArtKind; className?: string }> = ({ kind, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const body = `lb-${uid}`;
  const wall = `lw-${uid}`;
  const spot = `ls-${uid}`;

  const LaptopShell: React.FC<{ screenFill: string; children?: React.ReactNode; off?: boolean }> = ({ screenFill, children, off }) => (
    <g>
      {/* Screen lid */}
      <rect x="28" y="12" width="104" height="64" rx="6" fill={`url(#${body})`} />
      <rect x="31" y="15" width="98" height="58" rx="4" fill="#0b0a10" />
      <rect x="34" y="18" width="92" height="52" rx="2.5" fill={screenFill} />
      {!off && screenFill === `url(#${wall})` && (
        <path d="M34 52 C 62 36, 94 64, 126 42 L126 70 L34 70 Z" fill="#ffffff" opacity=".75" />
      )}
      <circle cx="80" cy="16.5" r="1.2" fill="#334155" />
      {children}
      {/* Hinge & Keyboard base */}
      <rect x="52" y="75" width="56" height="3" rx="1.5" fill="#1e1b26" />
      <polygon points="24,78 136,78 148,98 12,98" fill={`url(#${body})`} />
      <polygon points="32,81 128,81 132,89 28,89" fill="#1e1624" opacity=".65" />
      <rect x="64" y="91" width="32" height="5" rx="1.5" fill="#1e1624" opacity=".45" />
    </g>
  );

  const renderInner = () => {
    if (kind === 'display-clean') return <LaptopShell screenFill={`url(#${wall})`} />;
    if (kind === 'display-minor-spots') {
      return (
        <LaptopShell screenFill="#6c6b72">
          <circle cx="62" cy="42" r="5.5" fill={`url(#${spot})`} />
          <circle cx="96" cy="48" r="4" fill={`url(#${spot})`} />
          <Badge bx={116} by={26} tx={96} ty={48} />
        </LaptopShell>
      );
    }
    if (kind === 'display-major-spots') {
      return (
        <LaptopShell screenFill="#6c6b72">
          <ellipse cx="64" cy="46" rx="13" ry="9" fill={`url(#${spot})`} />
          <line x1="96" y1="18" x2="96" y2="70" stroke="#4ade80" strokeWidth="1.6" />
          <line x1="98.5" y1="18" x2="98.5" y2="70" stroke="#22c55e" strokeWidth="0.9" />
          <Badge bx={118} by={26} tx={96} ty={44} />
        </LaptopShell>
      );
    }
    if (kind === 'glass-clean' || kind === 'glass-minor-scratches' || kind === 'glass-heavy-scratches' || kind === 'glass-cracked') {
      return (
        <LaptopShell screenFill="#16151c" off>
          {kind === 'glass-minor-scratches' && (
            <>
              <path d="M52 38 L86 30 M64 56 L100 48" stroke="#ffffff" strokeWidth=".9" strokeLinecap="round" opacity=".8" />
              <Badge bx={116} by={26} tx={86} ty={30} />
            </>
          )}
          {kind === 'glass-heavy-scratches' && (
            <>
              <path d="M44 30 L94 24 M48 44 L106 36 M54 58 L112 50" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity=".85" />
              <Badge bx={118} by={26} tx={98} ty={37} />
            </>
          )}
          {kind === 'glass-cracked' && (
            <>
              <path d="M90 42 L60 22 M90 42 L118 26 M90 42 L56 60 M90 42 L112 66" stroke="#ffffff" strokeWidth="1" fill="none" />
              <Badge bx={118} by={24} tx={90} ty={42} />
            </>
          )}
        </LaptopShell>
      );
    }
    if (kind === 'back-clean' || kind === 'back-minor-scratches' || kind === 'back-heavy-scratches' || kind === 'back-broken') {
      return (
        <g>
          {/* Closed laptop lid */}
          <rect x="26" y="20" width="108" height="70" rx="8" fill={`url(#${body})`} />
          <circle cx="80" cy="55" r="7" fill="#ffffff" opacity=".2" />
          {kind === 'back-minor-scratches' && (
            <>
              <path d="M46 42 L80 34 M66 68 L104 60" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity=".8" />
              <Badge bx={116} by={30} tx={80} ty={34} />
            </>
          )}
          {kind === 'back-heavy-scratches' && (
            <>
              <path d="M40 34 L102 26 M44 54 L116 42 M54 74 L112 64" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity=".85" />
              <Badge bx={118} by={28} tx={98} ty={44} />
            </>
          )}
          {kind === 'back-broken' && (
            <>
              <path d="M96 50 L62 24 M96 50 L126 34 M96 50 L74 84" stroke="#ffffff" strokeWidth="1.15" fill="none" />
              <Badge bx={118} by={28} tx={96} ty={50} />
            </>
          )}
        </g>
      );
    }
    if (kind === 'frame-clean' || kind === 'frame-minor' || kind === 'frame-heavy-dent' || kind === 'frame-bent') {
      return (
        <LaptopShell screenFill={`url(#${wall})`}>
          {kind === 'frame-minor' && <Badge bx={124} by={74} tx={134} ty={86} />}
          {kind === 'frame-heavy-dent' && <Badge bx={112} by={66} tx={104} ty={76} />}
          {kind === 'frame-bent' && (
            <>
              <line x1="48" y1="76" x2="60" y2="73" stroke="#ef4444" strokeWidth="2.5" />
              <Badge bx={64} by={62} tx={54} ty={75} />
            </>
          )}
        </LaptopShell>
      );
    }
    if (kind === 'charger') {
      return (
        <g>
          <rect x="34" y="34" width="46" height="42" rx="6" fill={`url(#${body})`} />
          <rect x="20" y="50" width="14" height="10" rx="2" fill="#cbd5e1" />
          <path d="M80 55 C 106 55, 102 80, 126 78" stroke="#94a3b8" strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="124" y="73" width="14" height="9" rx="2" fill={PLUM_LIGHT} />
        </g>
      );
    }
    if (kind === 'box') {
      return (
        <g>
          <rect x="26" y="22" width="108" height="68" rx="7" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="38" y="30" width="84" height="42" rx="4" fill={`url(#${body})`} />
          <polygon points="34,74 126,74 130,80 30,80" fill={PLUM_DARK} />
          <text x="80" y="88" textAnchor="middle" fontSize="6" fontWeight="700" fill="#64748b">LAPTOP BOX</text>
        </g>
      );
    }
    if (kind === 'bill') {
      return (
        <g>
          <rect x="48" y="14" width="64" height="84" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="58" y="24" width="44" height="6" rx="2" fill={PLUM} />
          <line x1="58" y1="40" x2="102" y2="40" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="58" y1="50" x2="94" y2="50" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="96" cy="78" r="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <path d="M91.5 78 L94.5 81 L100.5 75" stroke="#16a34a" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );
    }

    // Laptop functional issues
    return (
      <LaptopShell screenFill="#181520" off>
        {kind === 'battery' && (
          <g stroke="#ffffff" strokeWidth="2" fill="none">
            <rect x="64" y="34" width="30" height="18" rx="3" />
            <rect x="94" y="39" width="3" height="8" rx="1" fill="#ffffff" stroke="none" />
            <rect x="67" y="37" width="8" height="12" rx="1" fill="#f87171" stroke="none" />
          </g>
        )}
        {kind === 'power-button' && <Badge bx={114} by={66} tx={88} ty={84} />}
        {kind === 'volume-button' && <Badge bx={114} by={72} tx={80} ty={93} />}
        {kind === 'front-camera' && <Badge bx={106} by={24} tx={80} ty={17} />}
        {kind === 'charging-port' && <Badge bx={122} by={68} tx={138} ty={86} />}
        {kind === 'network' && <Badge bx={38} by={68} tx={20} ty={86} />}
        {kind !== 'power-button' && kind !== 'volume-button' && kind !== 'front-camera' && kind !== 'charging-port' && kind !== 'network' && (
          <Badge bx={114} by={28} tx={84} ty={44} />
        )}
      </LaptopShell>
    );
  };

  return (
    <svg viewBox="0 0 160 112" className={className} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={PLUM_LIGHT} />
          <stop offset="50%" stopColor={PLUM} />
          <stop offset="100%" stopColor={PLUM_DARK} />
        </linearGradient>
        <linearGradient id={wall} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7f7fa" />
          <stop offset="100%" stopColor="#cfd2dc" />
        </linearGradient>
        <radialGradient id={spot}>
          <stop offset="0%" stopColor="#1e1b26" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#1e1b26" stopOpacity="0" />
        </radialGradient>
      </defs>
      {renderInner()}
    </svg>
  );
};

/* ============================================================================
 * 3. SMART TV ART
 * ========================================================================== */

export const TvConditionArt: React.FC<{ kind: ConditionArtKind; className?: string }> = ({ kind, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const body = `tvb-${uid}`;
  const wall = `tvw-${uid}`;
  const spot = `tvs-${uid}`;

  const TvFrame: React.FC<{ screenFill: string; off?: boolean; children?: React.ReactNode }> = ({ screenFill, off, children }) => (
    <g>
      {/* Connected sleek center pedestal stand */}
      <path d="M73 85 H87 L90 96 H70 Z" fill={PLUM_DARK} />
      <rect x="54" y="95" width="52" height="5" rx="2.5" fill={PLUM_DARK} />
      <rect x="18" y="12" width="124" height="74" rx="5" fill={`url(#${body})`} />
      <rect x="21" y="15" width="118" height="68" rx="3" fill="#0b0a10" />
      <rect x="24" y="18" width="112" height="62" rx="2" fill={screenFill} />
      {!off && screenFill === `url(#${wall})` && (
        <path d="M24 62 C 58 42, 98 72, 136 46 L136 80 L24 80 Z" fill="#ffffff" opacity=".75" />
      )}
      {children}
    </g>
  );

  const renderInner = () => {
    if (kind === 'display-clean') return <TvFrame screenFill={`url(#${wall})`} />;
    if (kind === 'display-minor-spots') {
      return (
        <TvFrame screenFill="#6c6b72">
          <circle cx="62" cy="48" r="6" fill={`url(#${spot})`} />
          <circle cx="100" cy="44" r="4" fill={`url(#${spot})`} />
          <Badge bx={118} by={26} tx={100} ty={44} />
        </TvFrame>
      );
    }
    if (kind === 'display-major-spots') {
      return (
        <TvFrame screenFill="#6c6b72">
          <ellipse cx="62" cy="52" rx="14" ry="10" fill={`url(#${spot})`} />
          <line x1="98" y1="20" x2="98" y2="80" stroke="#4ade80" strokeWidth="1.8" />
          <line x1="101" y1="20" x2="101" y2="80" stroke="#22c55e" strokeWidth="1" />
          <Badge bx={120} by={26} tx={99} ty={48} />
        </TvFrame>
      );
    }
    if (kind === 'glass-clean' || kind === 'glass-minor-scratches' || kind === 'glass-heavy-scratches' || kind === 'glass-cracked') {
      return (
        <TvFrame screenFill="#16151c" off>
          {kind === 'glass-minor-scratches' && (
            <>
              <path d="M46 42 L82 32 M70 64 L106 54" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity=".8" />
              <Badge bx={120} by={26} tx={82} ty={32} />
            </>
          )}
          {kind === 'glass-heavy-scratches' && (
            <>
              <path d="M38 32 L98 24 M44 50 L114 40 M52 68 L118 58" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity=".85" />
              <Badge bx={120} by={26} tx={104} ty={41} />
            </>
          )}
          {kind === 'glass-cracked' && (
            <>
              <path d="M96 48 L60 22 M96 48 L130 28 M96 48 L56 72 M96 48 L124 76" stroke="#ffffff" strokeWidth="1.1" fill="none" />
              <Badge bx={122} by={24} tx={96} ty={48} />
            </>
          )}
        </TvFrame>
      );
    }
    if (kind === 'back-clean' || kind === 'back-minor-scratches' || kind === 'back-heavy-scratches' || kind === 'back-broken') {
      return (
        <g>
          <rect x="20" y="16" width="120" height="72" rx="6" fill={`url(#${body})`} />
          <rect x="64" y="34" width="32" height="32" rx="3" fill={PLUM_DARK} opacity=".55" />
          {[68, 92].map((cx) =>
            [38, 62].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill="#0f172a" />)
          )}
          {kind === 'back-minor-scratches' && <Badge bx={120} by={28} tx={96} ty={38} />}
          {kind === 'back-heavy-scratches' && (
            <>
              <path d="M40 34 L102 24 M44 64 L116 54" stroke="#ffffff" strokeWidth="1.1" strokeLinecap="round" opacity=".8" />
              <Badge bx={120} by={28} tx={100} ty={56} />
            </>
          )}
          {kind === 'back-broken' && (
            <>
              <path d="M100 50 L70 22 M100 50 L132 34 M100 50 L78 82" stroke="#ffffff" strokeWidth="1.1" fill="none" />
              <Badge bx={122} by={26} tx={100} ty={50} />
            </>
          )}
        </g>
      );
    }
    if (kind === 'frame-clean' || kind === 'frame-minor' || kind === 'frame-heavy-dent' || kind === 'frame-bent') {
      return (
        <TvFrame screenFill={`url(#${wall})`}>
          {kind !== 'frame-clean' && <Badge bx={126} by={24} tx={138} ty={38} />}
        </TvFrame>
      );
    }
    if (kind === 'charger') {
      return (
        <g>
          {/* TV Remote */}
          <rect x="64" y="12" width="32" height="88" rx="8" fill={`url(#${body})`} />
          <circle cx="74" cy="22" r="3" fill="#ef4444" />
          <circle cx="80" cy="40" r="8" fill="#1e1624" stroke="#94a3b8" strokeWidth="1.2" />
          <circle cx="80" cy="40" r="3" fill="#e2e8f0" />
          {[58, 68, 78].map((y) => (
            <g key={y} fill="#cbd5e1">
              <circle cx="73" cy={y} r="2.2" />
              <circle cx="80" cy={y} r="2.2" />
              <circle cx="87" cy={y} r="2.2" />
            </g>
          ))}
        </g>
      );
    }
    if (kind === 'box') {
      return (
        <g>
          <rect x="22" y="20" width="116" height="72" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="34" y="28" width="92" height="48" rx="4" fill={`url(#${body})`} />
          <text x="80" y="87" textAnchor="middle" fontSize="6" fontWeight="700" fill="#64748b">SMART TV BOX</text>
        </g>
      );
    }
    if (kind === 'bill') {
      return (
        <g>
          <rect x="48" y="14" width="64" height="84" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="58" y="24" width="44" height="6" rx="2" fill={PLUM} />
          <line x1="58" y1="40" x2="102" y2="40" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="96" cy="78" r="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <path d="M91.5 78 L94.5 81 L100.5 75" stroke="#16a34a" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    return (
      <TvFrame screenFill="#181520" off>
        <Badge bx={118} by={28} tx={86} ty={50} />
      </TvFrame>
    );
  };

  return (
    <svg viewBox="0 0 160 112" className={className} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={PLUM_LIGHT} />
          <stop offset="50%" stopColor={PLUM} />
          <stop offset="100%" stopColor={PLUM_DARK} />
        </linearGradient>
        <linearGradient id={wall} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7f7fa" />
          <stop offset="100%" stopColor="#cfd2dc" />
        </linearGradient>
        <radialGradient id={spot}>
          <stop offset="0%" stopColor="#1e1b26" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#1e1b26" stopOpacity="0" />
        </radialGradient>
      </defs>
      {renderInner()}
    </svg>
  );
};

/* ============================================================================
 * 4. BIKE / MOTORCYCLE ART
 * ========================================================================== */

export type BikeArtKind =
  | 'tyre-good'
  | 'tyre-average'
  | 'tyre-worn'
  | 'body-clean'
  | 'body-scratches'
  | 'body-dents'
  | 'body-accident'
  | 'lights-ok'
  | 'lights-partial'
  | 'lights-broken'
  | 'engine'
  | 'battery'
  | 'brakes'
  | 'chain'
  | 'suspension'
  | 'clutch'
  | 'speedometer'
  | 'horn'
  | 'key';

export const BikeConditionArt: React.FC<{ kind: BikeArtKind; className?: string }> = ({ kind, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const body = `bkb-${uid}`;

  const MotorcycleSilhouette: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
    <g>
      {/* Wheels */}
      <circle cx="42" cy="76" r="19" fill="none" stroke="#1e1b26" strokeWidth="6" />
      <circle cx="42" cy="76" r="12" fill="none" stroke="#94a3b8" strokeWidth="1.8" />
      <circle cx="118" cy="76" r="19" fill="none" stroke="#1e1b26" strokeWidth="6" />
      <circle cx="118" cy="76" r="12" fill="none" stroke="#94a3b8" strokeWidth="1.8" />
      {/* Swingarm, frame & exhaust */}
      <path d="M42 76 L72 72 L96 44 L118 76" stroke="#334155" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M36 78 L72 78 L80 74" stroke="#64748b" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* Tank & Seat */}
      <path d="M34 52 Q52 54 68 48 L72 38 Q92 34 104 44 L86 58 L46 58 Z" fill={`url(#${body})`} />
      {/* Engine block */}
      <rect x="68" y="56" width="22" height="18" rx="4" fill="#2a2234" />
      {/* Handlebar & headlight */}
      <path d="M96 44 L106 30 L114 30" stroke="#1e1b26" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="111" cy="40" rx="5" ry="6" fill="#334155" />
      {children}
    </g>
  );

  const renderInner = () => {
    // Tyres
    if (kind === 'tyre-good' || kind === 'tyre-average' || kind === 'tyre-worn') {
      const worn = kind === 'tyre-worn';
      const avg = kind === 'tyre-average';
      return (
        <g>
          <circle cx="80" cy="56" r="36" fill="#1e1b26" />
          <circle cx="80" cy="56" r="24" fill="#e2e8f0" stroke={`url(#${body})`} strokeWidth="4" />
          <circle cx="80" cy="56" r="8" fill={`url(#${body})`} />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1="80"
              y1="56"
              x2={80 + 20 * Math.cos((deg * Math.PI) / 180)}
              y2={56 + 20 * Math.sin((deg * Math.PI) / 180)}
              stroke={PLUM_DARK}
              strokeWidth="2.5"
            />
          ))}
          {!worn &&
            [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={`t-${deg}`}
                x1={80 + 31 * Math.cos((deg * Math.PI) / 180)}
                y1={56 + 31 * Math.sin((deg * Math.PI) / 180)}
                x2={80 + 36 * Math.cos((deg * Math.PI) / 180)}
                y2={56 + 36 * Math.sin((deg * Math.PI) / 180)}
                stroke="#ffffff"
                strokeWidth={avg ? '1' : '1.8'}
                opacity={avg ? '.45' : '.85'}
              />
            ))}
          {avg && <Badge bx={118} by={28} tx={104} ty={42} />}
          {worn && <Badge bx={118} by={28} tx={106} ty={40} />}
        </g>
      );
    }

    // Body, tank & paint
    if (kind === 'body-clean') return <MotorcycleSilhouette />;
    if (kind === 'body-scratches') {
      return (
        <MotorcycleSilhouette>
          <path d="M78 44 L94 40 M82 49 L96 46" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
          <Badge bx={114} by={22} tx={90} ty={43} />
        </MotorcycleSilhouette>
      );
    }
    if (kind === 'body-dents') {
      return (
        <MotorcycleSilhouette>
          <ellipse cx="88" cy="45" rx="6" ry="4" fill="#1e1b26" opacity=".65" />
          <Badge bx={114} by={22} tx={88} ty={45} />
        </MotorcycleSilhouette>
      );
    }
    if (kind === 'body-accident') {
      return (
        <MotorcycleSilhouette>
          <path d="M84 44 L74 36 M84 44 L96 38 M84 44 L78 54" stroke="#ffffff" strokeWidth="1.2" />
          <Badge bx={116} by={22} tx={84} ty={44} />
        </MotorcycleSilhouette>
      );
    }

    // Lights (front motorcycle headlight cowl, handlebars, mirrors & turn indicators)
    if (kind === 'lights-ok' || kind === 'lights-partial' || kind === 'lights-broken') {
      const ok = kind === 'lights-ok';
      const partial = kind === 'lights-partial';
      const broken = kind === 'lights-broken';
      return (
        <g>
          {/* Rearview mirrors */}
          <path d="M58 34 L46 20 M102 34 L114 20" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="42" cy="18" rx="9" ry="5.5" fill={PLUM_DARK} />
          <ellipse cx="118" cy="18" rx="9" ry="5.5" fill={PLUM_DARK} />
          {/* Handlebars & grips */}
          <path d="M30 38 L60 34 H100 L130 38" stroke="#1e1b26" strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="26" y="34" width="14" height="7" rx="3" fill="#334155" />
          <rect x="120" y="34" width="14" height="7" rx="3" fill="#334155" />
          {/* Front fork tubes */}
          <rect x="61" y="42" width="5" height="54" rx="2" fill="#475569" />
          <rect x="94" y="42" width="5" height="54" rx="2" fill="#475569" />
          {/* Left & Right Turn Indicators */}
          <rect x="44" y="54" width="13" height="8" rx="3" fill={ok ? '#fbbf24' : '#475569'} stroke="#1e1b26" strokeWidth="1.5" />
          <rect x="103" y="54" width="13" height="8" rx="3" fill={ok || partial ? '#fbbf24' : '#475569'} stroke="#1e1b26" strokeWidth="1.5" />
          {/* Headlight cowl & lens */}
          <circle cx="80" cy="60" r="21" fill={`url(#${body})`} stroke="#1e1b26" strokeWidth="2" />
          <circle cx="80" cy="60" r="15.5" fill={ok ? '#fef08a' : partial ? '#fde68a' : '#334155'} stroke="#1e1b26" strokeWidth="1.5" />
          {ok && (
            <>
              <circle cx="80" cy="60" r="19" fill="none" stroke="#fef08a" strokeWidth="2" opacity=".55" />
              <path d="M68 56 Q80 50 92 56" stroke="#ffffff" strokeWidth="2" fill="none" opacity=".8" strokeLinecap="round" />
            </>
          )}
          {partial && <Badge bx={34} by={72} tx={49} ty={60} />}
          {broken && (
            <>
              <path d="M80 60 L69 49 M80 60 L92 51 M80 60 L71 71 M80 60 L90 72" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
              <Badge bx={114} by={74} tx={86} ty={62} />
            </>
          )}
        </g>
      );
    }

    // Mechanical & Electrical Faults
    if (kind === 'engine') {
      return (
        <g>
          {/* Cylinder head with cooling fins */}
          <rect x="52" y="24" width="52" height="32" rx="5" fill={`url(#${body})`} stroke="#1e1b26" strokeWidth="1.5" />
          {[31, 38, 45, 52].map((y) => (
            <line key={y} x1="50" y1={y} x2="106" y2={y} stroke="#ffffff" strokeWidth="1.8" opacity=".6" />
          ))}
          {/* Spark plug */}
          <rect x="74" y="14" width="8" height="10" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
          {/* Crankcase */}
          <rect x="44" y="54" width="70" height="36" rx="14" fill="#2a2234" stroke="#1e1b26" strokeWidth="1.8" />
          <circle cx="64" cy="72" r="11" fill={`url(#${body})`} stroke="#94a3b8" strokeWidth="1.5" />
          <circle cx="96" cy="72" r="7" fill="#1e1b26" stroke="#94a3b8" strokeWidth="1.2" />
          {/* Oil drip */}
          <path d="M78 90 Q74 99 78 102 Q82 99 78 90 Z" fill="#f59e0b" />
          <Badge bx={122} by={28} tx={98} ty={48} />
        </g>
      );
    }
    if (kind === 'battery') {
      return (
        <g>
          <rect x="42" y="34" width="76" height="52" rx="7" fill={`url(#${body})`} stroke="#1e1b26" strokeWidth="1.5" />
          <rect x="42" y="34" width="76" height="11" rx="4" fill="#1e1b26" />
          <rect x="52" y="26" width="12" height="8" rx="2" fill="#ef4444" />
          <rect x="96" y="26" width="12" height="8" rx="2" fill="#475569" />
          <text x="58" y="42" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">+</text>
          <text x="102" y="42" textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">-</text>
          <path d="M82 50 L74 63 H83 L77 77 L91 59 H82 Z" fill="#fde047" />
          <Badge bx={122} by={26} tx={102} ty={42} />
        </g>
      );
    }
    if (kind === 'brakes') {
      return (
        <g>
          <circle cx="78" cy="56" r="34" fill="#cbd5e1" stroke="#475569" strokeWidth="2.5" />
          <circle cx="78" cy="56" r="24" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 5" />
          <circle cx="78" cy="56" r="12" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx={78 + 16 * Math.cos((deg * Math.PI) / 180)}
              cy={56 + 16 * Math.sin((deg * Math.PI) / 180)}
              r="2"
              fill="#475569"
            />
          ))}
          <path d="M48 30 Q68 18 86 26 L78 44 L54 44 Z" fill={`url(#${body})`} stroke="#1e1b26" strokeWidth="1.5" />
          <Badge bx={120} by={26} tx={80} ty={34} />
        </g>
      );
    }
    if (kind === 'chain') {
      return (
        <g>
          <circle cx="46" cy="58" r="14" fill="#e2e8f0" stroke={`url(#${body})`} strokeWidth="5" strokeDasharray="4 3" />
          <circle cx="46" cy="58" r="5" fill="#334155" />
          <circle cx="110" cy="58" r="24" fill="#e2e8f0" stroke={`url(#${body})`} strokeWidth="6" strokeDasharray="5 3" />
          <circle cx="110" cy="58" r="9" fill="#334155" />
          <line x1="46" y1="43" x2="108" y2="33" stroke="#1e1b26" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="46" y1="73" x2="108" y2="83" stroke="#1e1b26" strokeWidth="4.5" strokeLinecap="round" />
          <Badge bx={118} by={22} tx={82} ty={38} />
        </g>
      );
    }
    if (kind === 'suspension') {
      return (
        <g>
          {/* Twin front forks with triple clamp */}
          <rect x="52" y="20" width="56" height="8" rx="3" fill="#1e1b26" />
          <rect x="60" y="16" width="8" height="44" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
          <rect x="92" y="16" width="8" height="44" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
          <rect x="58" y="54" width="12" height="42" rx="4" fill={`url(#${body})`} />
          <rect x="90" y="54" width="12" height="42" rx="4" fill={`url(#${body})`} />
          {/* Oil seal leak */}
          <path d="M64 56 Q60 66 64 70 Q68 66 64 56 Z" fill="#f59e0b" />
          <Badge bx={120} by={28} tx={98} ty={54} />
        </g>
      );
    }
    if (kind === 'clutch') {
      return (
        <g>
          <circle cx="80" cy="56" r="30" fill={`url(#${body})`} stroke="#1e1b26" strokeWidth="2" />
          <circle cx="80" cy="56" r="20" fill="#1e1b26" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 3" />
          {[0, 90, 180, 270].map((deg) => (
            <circle
              key={deg}
              cx={80 + 11 * Math.cos((deg * Math.PI) / 180)}
              cy={56 + 11 * Math.sin((deg * Math.PI) / 180)}
              r="3"
              fill="#94a3b8"
            />
          ))}
          <Badge bx={120} by={26} tx={96} ty={44} />
        </g>
      );
    }
    if (kind === 'speedometer') {
      return (
        <g>
          <rect x="36" y="22" width="88" height="64" rx="16" fill={`url(#${body})`} stroke="#1e1b26" strokeWidth="2" />
          <rect x="44" y="30" width="72" height="48" rx="10" fill="#0f172a" />
          <path d="M56 62 A24 24 0 0 1 104 62" stroke="#38bdf8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <line x1="80" y1="62" x2="96" y2="44" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="80" cy="62" r="3.5" fill="#ffffff" />
          <rect x="66" y="67" width="28" height="6" rx="2" fill="#1e293b" />
          <Badge bx={122} by={22} tx={96} ty={44} />
        </g>
      );
    }
    if (kind === 'horn') {
      return (
        <g>
          {/* Handlebar switch cube + horn */}
          <rect x="40" y="30" width="44" height="52" rx="10" fill={`url(#${body})`} stroke="#1e1b26" strokeWidth="1.8" />
          <rect x="52" y="38" width="20" height="10" rx="3" fill="#ef4444" />
          <circle cx="62" cy="64" r="7" fill="#fde047" stroke="#1e1b26" strokeWidth="1.5" />
          <path d="M94 42 Q104 56 94 70 M103 34 Q115 56 103 78" stroke={PLUM} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <Badge bx={120} by={24} tx={70} ty={60} />
        </g>
      );
    }
    // key
    return (
      <g>
        <rect x="34" y="38" width="32" height="36" rx="10" fill={`url(#${body})`} stroke="#1e1b26" strokeWidth="1.8" />
        <circle cx="50" cy="56" r="5" fill="#ffffff" opacity=".85" />
        <rect x="66" y="52" width="50" height="8" rx="2" fill="#64748b" />
        <rect x="92" y="60" width="6" height="8" fill="#64748b" />
        <rect x="104" y="60" width="6" height="10" fill="#64748b" />
        <Badge bx={120} by={26} tx={96} ty={52} />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 160 112" className={className} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={PLUM_LIGHT} />
          <stop offset="50%" stopColor={PLUM} />
          <stop offset="100%" stopColor={PLUM_DARK} />
        </linearGradient>
      </defs>
      {renderInner()}
    </svg>
  );
};
