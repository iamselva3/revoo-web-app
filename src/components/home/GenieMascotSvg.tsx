import React, { useId } from 'react';

interface GenieMascotSvgProps {
  className?: string;
}

/**
 * Richly shaded, multi-layer vector illustration of the Genie mascot holding a smartphone
 * displaying the Genie `G` mark. Designed with separate `<g>` sublayers so CSS can animate
 * the smoky tail glow, welcoming open hand, and crown feather independently.
 */
export const GenieMascotSvg: React.FC<GenieMascotSvgProps> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `gm-${name}-${uid}`;

  return (
    <svg
      viewBox="0 0 420 390"
      className={className}
      role="img"
      aria-label="Genie mascot holding smartphone"
    >
      <defs>
        <radialGradient id={id('skinMain')} cx="42%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#8ae6ff" />
          <stop offset="45%" stopColor="#2ea6ff" />
          <stop offset="85%" stopColor="#0f6ad8" />
          <stop offset="100%" stopColor="#0a46a3" />
        </radialGradient>
        <radialGradient id={id('skinShadow')} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#5ccbff" />
          <stop offset="65%" stopColor="#1479e6" />
          <stop offset="100%" stopColor="#083a8f" />
        </radialGradient>
        <linearGradient id={id('tailGrad')} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#1982e8" />
          <stop offset="45%" stopColor="#38b6ff" />
          <stop offset="82%" stopColor="#7ce0ff" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#c4f3ff" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={id('turbanMain')} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="45%" stopColor="#7e22ce" />
          <stop offset="100%" stopColor="#3b0764" />
        </linearGradient>
        <linearGradient id={id('turbanFold')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="50%" stopColor="#9333ea" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>
        <linearGradient id={id('vestPurple')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7e22ce" />
          <stop offset="55%" stopColor="#581c87" />
          <stop offset="100%" stopColor="#2e1065" />
        </linearGradient>
        <linearGradient id={id('goldMetal')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="42%" stopColor="#f59e0b" />
          <stop offset="75%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id={id('featherGrad')} x1="20%" y1="100%" x2="80%" y2="0%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="55%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
        <radialGradient id={id('rubyGem')} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ff8a8a" />
          <stop offset="40%" stopColor="#ef4444" />
          <stop offset="85%" stopColor="#991b1b" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        <linearGradient id={id('phoneFrame')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="45%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={id('phoneScreen')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4c1d95" />
          <stop offset="55%" stopColor="#1e0542" />
          <stop offset="100%" stopColor="#090118" />
        </linearGradient>
        <linearGradient id={id('backRibbon')} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#facc15" stopOpacity="0" />
          <stop offset="35%" stopColor="#fde047" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#fb923c" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </linearGradient>
        <filter id={id('softGlow')} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={id('drop')} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#10002b" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* Back Magic Orbit Ribbon (passes behind waist & chest for 3D depth) */}
      <path
        className="ms-magic-ribbon-back"
        pathLength={1}
        d="M 358 190 C 378 232, 118 250, 74 202 C 42 165, 118 128, 176 144"
        fill="none"
        stroke={`url(#${id('backRibbon')})`}
        strokeWidth="7"
        strokeLinecap="round"
        filter={`url(#${id('softGlow')})`}
      />

      {/* Smoky Flowing Genie Tail */}
      <g filter={`url(#${id('drop')})`}>
        <path
          d="M 184 228
             C 188 272, 214 304, 244 328
             C 266 346, 258 368, 222 368
             C 206 368, 196 361, 198 353
             C 186 366, 202 384, 240 383
             C 294 381, 312 344, 286 308
             C 268 282, 254 256, 251 228 Z"
          fill={`url(#${id('tailGrad')})`}
        />
        <path
          d="M 212 244 C 224 282, 266 312, 274 342 C 279 360, 254 374, 222 371"
          fill="none"
          stroke="#b3f0ff"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeOpacity="0.48"
          filter={`url(#${id('softGlow')})`}
        />
        <ellipse cx="242" cy="368" rx="52" ry="15" fill="#67e8f9" opacity="0.24" filter={`url(#${id('softGlow')})`} />
      </g>

      {/* Torso, Vest & Arms */}
      <g filter={`url(#${id('drop')})`}>
        {/* Welcoming Right Arm + Open Palm */}
        <g className="ms-genie-wave" style={{ transformOrigin: '164px 190px' }}>
          <path
            d="M 166 174 C 138 178, 118 194, 96 204 L 112 232 C 134 222, 152 212, 170 201 Z"
            fill={`url(#${id('skinShadow')})`}
          />
          <path
            d="M 103 200
               C 92 197, 81 196, 73 197
               C 68 198, 69 205, 76 207
               L 86 209
               C 68 209, 53 211, 50 216
               C 47 221, 54 224, 70 222
               L 80 221
               C 62 225, 50 230, 50 236
               C 51 242, 62 240, 79 233
               L 86 231
               C 71 239, 64 247, 68 252
               C 72 257, 82 251, 95 241
               C 90 250, 91 257, 96 258
               C 103 259, 110 245, 114 230 Z"
            fill={`url(#${id('skinMain')})`}
            stroke="#0f64cc"
            strokeWidth="0.7"
            strokeLinejoin="round"
          />
          <path d="M 88 219 Q 97 224 94 234" fill="none" stroke="#9ce8ff" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
          <path
            d="M 100 198 C 107 203, 113 218, 114 233 L 126 227 C 124 213, 118 197, 111 193 Z"
            fill={`url(#${id('goldMetal')})`}
            stroke="#b45309"
            strokeWidth="1"
          />
        </g>

        {/* Left Arm Reaching behind Phone */}
        <path
          d="M 262 173 C 288 184, 312 194, 336 184 L 340 198 C 320 218, 286 216, 256 202 Z"
          fill={`url(#${id('skinShadow')})`}
        />

        {/* Broad Chest */}
        <path d="M 164 168 C 185 156, 244 156, 266 170 L 254 236 C 234 246, 198 246, 180 236 Z" fill={`url(#${id('skinMain')})`} />
        <path d="M 185 194 Q 204 204 216 196 Q 230 204 247 194" fill="none" stroke="#0b55b5" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />

        {/* Purple Velvet Vest with Gold Trim */}
        <path
          d="M 162 169 C 176 164, 188 164, 195 168 C 194 195, 200 220, 210 239 L 178 237 C 170 218, 165 194, 162 169 Z"
          fill={`url(#${id('vestPurple')})`}
          stroke={`url(#${id('goldMetal')})`}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M 268 170 C 254 164, 241 164, 235 168 C 236 196, 230 220, 222 239 L 254 236 C 262 218, 266 194, 268 170 Z"
          fill={`url(#${id('vestPurple')})`}
          stroke={`url(#${id('goldMetal')})`}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M 178 232 Q 216 246 254 231 L 252 243 Q 216 257 180 243 Z" fill={`url(#${id('goldMetal')})`} />

        {/* Sleek Phone in Left Hand */}
        <g transform="translate(314, 72) rotate(11)">
          <rect x="0" y="0" width="66" height="114" rx="12" fill={`url(#${id('phoneFrame')})`} stroke="#94a3b8" strokeWidth="1.4" />
          <rect x="3.5" y="3.5" width="59" height="107" rx="9.5" fill={`url(#${id('phoneScreen')})`} />
          <rect x="21" y="7" width="24" height="5" rx="2.5" fill="#090314" />
          <g className="ms-phone-g-glow" style={{ transformOrigin: '34px 55px' }}>
            <path d="M 42 44 A 15 15 0 1 0 45 60 L 45 53 L 33 53" fill="none" stroke="#facc15" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 45 37 L 46.8 41.2 L 51 43 L 46.8 44.8 L 45 49 L 43.2 44.8 L 39 43 L 43.2 41.2 Z" fill="#fef08a" />
          </g>
          <path d="M 5 10 L 36 4 L 18 108 L 5 102 Z" fill="#ffffff" opacity="0.09" />
        </g>

        {/* Left Wrist Gold Cuff */}
        <path
          d="M 296 188 C 304 193, 308 206, 304 218 L 316 216 C 320 204, 316 191, 308 186 Z"
          fill={`url(#${id('goldMetal')})`}
          stroke="#b45309"
          strokeWidth="1"
        />

        {/* Left Hand Fingers Gripping Phone */}
        <g fill={`url(#${id('skinMain')})`} stroke="#0d53b8" strokeWidth="0.8">
          <rect x="357" y="118" width="16" height="10" rx="5" transform="rotate(-12 365 123)" />
          <rect x="355" y="132" width="17" height="10" rx="5" transform="rotate(-10 363 137)" />
          <rect x="352" y="146" width="16" height="10" rx="5" transform="rotate(-8 360 151)" />
          <rect x="294" y="130" width="16" height="10" rx="5" transform="rotate(24 302 135)" />
        </g>
      </g>

      {/* Head & Smiling Expression */}
      <g filter={`url(#${id('drop')})`}>
        <path d="M 199 150 L 233 150 L 237 170 Q 216 178 195 170 Z" fill={`url(#${id('skinShadow')})`} />

        <ellipse cx="172" cy="121" rx="9.5" ry="14" transform="rotate(-14 172 121)" fill={`url(#${id('skinShadow')})`} />
        <path d="M 168 133 A 6.5 6.5 0 1 0 178 136" fill="none" stroke={`url(#${id('goldMetal')})`} strokeWidth="3.2" strokeLinecap="round" />
        <ellipse cx="261" cy="121" rx="9" ry="13.5" transform="rotate(14 261 121)" fill={`url(#${id('skinShadow')})`} />

        <path d="M 176 115 C 174 86, 258 86, 256 115 C 256 146, 240 165, 216 166 C 192 165, 176 146, 176 115 Z" fill={`url(#${id('skinMain')})`} />
        <ellipse cx="192" cy="129" rx="11" ry="6.5" fill="#9ce8ff" opacity="0.5" />
        <ellipse cx="240" cy="129" rx="11" ry="6.5" fill="#9ce8ff" opacity="0.5" />

        <path d="M 188 102 Q 200 93 211 100" fill="none" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M 222 100 Q 233 93 245 102" fill="none" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />

        <g>
          <ellipse cx="201" cy="115" rx="9.2" ry="10.8" fill="#ffffff" />
          <circle cx="203" cy="116" r="5.8" fill="#1e293b" />
          <circle cx="203.5" cy="116" r="3.2" fill="#020617" />
          <circle cx="205.5" cy="113" r="2.3" fill="#ffffff" />
          <circle cx="200.5" cy="119" r="1.1" fill="#ffffff" />

          <ellipse cx="231" cy="115" rx="9.2" ry="10.8" fill="#ffffff" />
          <circle cx="229" cy="116" r="5.8" fill="#1e293b" />
          <circle cx="228.5" cy="116" r="3.2" fill="#020617" />
          <circle cx="231" cy="113" r="2.3" fill="#ffffff" />
          <circle cx="226" cy="119" r="1.1" fill="#ffffff" />
        </g>

        <path d="M 211.5 121 C 209 128, 223 128, 220.5 121" fill="#1778de" opacity="0.55" />
        <ellipse cx="216" cy="124" rx="5.5" ry="3.8" fill="#70d3ff" opacity="0.72" />

        <path d="M 196 135 Q 216 144 236 135 C 234 152, 224 156, 216 156 C 208 156, 198 152, 196 135 Z" fill="#6b0f2b" />
        <path d="M 199 136 Q 216 143 233 136 L 231 142 Q 216 146 201 142 Z" fill="#ffffff" />
        <ellipse cx="216" cy="152" rx="8.5" ry="4" fill="#fb7185" />

        <path d="M 216 131 C 208 128, 198 134, 190 132 C 185 131, 183 126, 187 124 C 189 128, 196 130, 206 127 C 211 126, 215 128, 216 131 Z" fill="#0f172a" />
        <path d="M 216 131 C 224 128, 234 134, 242 132 C 247 131, 249 126, 245 124 C 243 128, 236 130, 226 127 C 221 126, 217 128, 216 131 Z" fill="#0f172a" />
        <path d="M 209 158 Q 216 162 223 158 L 216 172 Z" fill="#0f172a" />

        <path d="M 174 96 L 181 96 L 179 112 L 174 108 Z" fill="#0f172a" />
        <path d="M 258 96 L 251 96 L 253 112 L 258 108 Z" fill="#0f172a" />
      </g>

      {/* Jeweled Purple Turban + Swaying Golden Plume */}
      <g filter={`url(#${id('drop')})`}>
        <g className="ms-feather-sway" style={{ transformOrigin: '226px 56px' }}>
          <path
            d="M 225 56 C 230 34, 246 14, 268 8 C 266 22, 260 32, 250 38 L 257 39 C 250 47, 241 53, 232 57 Z"
            fill={`url(#${id('featherGrad')})`}
            stroke="#b45309"
            strokeWidth="0.8"
          />
          <path d="M 227 56 Q 246 28 265 11" fill="none" stroke="#b45309" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        </g>

        <path d="M 164 88 C 158 56, 186 38, 218 40 C 254 38, 274 58, 268 88 C 256 96, 176 96, 164 88 Z" fill={`url(#${id('turbanMain')})`} />
        <path d="M 166 95 C 160 72, 182 54, 218 68 C 204 82, 184 95, 166 95 Z" fill={`url(#${id('turbanFold')})`} />
        <path d="M 266 95 C 272 72, 248 52, 214 68 C 228 84, 248 95, 266 95 Z" fill={`url(#${id('turbanMain')})`} />
        <path d="M 174 96 Q 216 82 258 96 Q 216 90 174 96 Z" fill="#d8b4fe" opacity="0.45" />

        <ellipse cx="222" cy="65" rx="9" ry="11.5" fill={`url(#${id('goldMetal')})`} stroke="#b45309" strokeWidth="1.2" />
        <ellipse cx="222" cy="65" rx="6" ry="8" fill={`url(#${id('rubyGem')})`} />
        <circle cx="220" cy="62" r="2" fill="#ffffff" opacity="0.85" />
      </g>

      {/* Front Golden Magic Energy Swirl Ribbon (crosses in front of tail) */}
      <path
        className="ms-magic-ribbon-front"
        pathLength={1}
        d="M 168 258 C 194 282, 294 274, 344 218 C 368 190, 356 154, 330 144"
        fill="none"
        stroke={`url(#${id('backRibbon')})`}
        strokeWidth="6.5"
        strokeLinecap="round"
        filter={`url(#${id('softGlow')})`}
      />
    </svg>
  );
};
