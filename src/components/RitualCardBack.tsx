import React, { useId } from 'react';
import type { ElementType } from '../types/cards';
import { ELEMENT_PALETTES } from '../lib/palettes';

interface RitualCardBackProps {
  elemento: ElementType;
  customImageUrl?: string;
  label?: string;
}

/**
 * Rich, symmetrical Tarot/Grimoire elemental card backs inspired by medieval XIIIth-century
 * Ordem Paranormal iconography. Bleed-safe dark textured ground extends fully to card edges.
 * All 6 inner frames terminate cleanly at y=420 (height=382 from y=38), reserving a dedicated
 * breathing band (y=426..456) for the bottom inscription at y=446.
 */
export const RitualCardBack: React.FC<RitualCardBackProps> = ({
  elemento,
  customImageUrl,
  label,
}) => {
  const uid = useId().replace(/:/g, '');
  const palette = ELEMENT_PALETTES[elemento];
  const caption = (label ?? palette.label).toUpperCase();

  if (customImageUrl) {
    return (
      <div
        className="w-full h-full relative overflow-hidden"
        style={{ backgroundColor: palette.backBg }}
      >
        <img
          src={customImageUrl}
          alt={`Verso ${palette.label}`}
          className="w-full h-full object-cover block"
        />
      </div>
    );
  }

  return (
    <div
      className="w-full h-full relative overflow-hidden select-none"
      style={{ backgroundColor: palette.backBg }}
    >
      <svg
        viewBox="0 0 280 480"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="48%" r="60%">
            <stop offset="0%" stopColor={palette.backGlow} stopOpacity="1" />
            <stop offset="68%" stopColor={palette.backBg} stopOpacity="0.98" />
            <stop offset="100%" stopColor="#060607" stopOpacity="1" />
          </radialGradient>
          <pattern
            id={`grain-${uid}`}
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 8 L8 0 L16 8 L8 16 Z"
              fill="none"
              stroke={palette.backLine}
              strokeOpacity="0.045"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>

        {/* Full-bleed dark textured ground (zero thin border on outer trim!) */}
        <rect x="0" y="0" width="280" height="480" fill={`url(#glow-${uid})`} />
        <rect x="0" y="0" width="280" height="480" fill={`url(#grain-${uid})`} />

        {elemento === 'sangue' && <SangueArtwork uid={uid} />}
        {elemento === 'morte' && <MorteArtwork uid={uid} />}
        {elemento === 'conhecimento' && <ConhecimentoArtwork uid={uid} />}
        {elemento === 'energia' && <EnergiaArtwork uid={uid} />}
        {elemento === 'medo' && <MedoArtwork uid={uid} />}
        {elemento === 'mundano' && <MundanoArtwork uid={uid} />}

        {/* Clean dedicated caption zone (y=426..456, completely clear of y=420 frame) */}
        <g>
          <text
            x="140"
            y="446"
            textAnchor="middle"
            fill={palette.backHighlight}
            fillOpacity="0.86"
            fontSize="11.5"
            letterSpacing="4.5"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontWeight="700"
          >
            {`◆  ${caption}  ◆`}
          </text>
        </g>
      </svg>
    </div>
  );
};

/* =====================================================================
   1. SANGUE — Frame y=38..420 (center y=229)
   ===================================================================== */
const SangueArtwork: React.FC<{ uid: string }> = ({ uid }) => (
  <g>
    <defs>
      <linearGradient id={`sangue-bone-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#9E2A31" />
        <stop offset="50%" stopColor="#F6B8B4" />
        <stop offset="100%" stopColor="#9E2A31" />
      </linearGradient>
    </defs>

    {/* Crimson atmospheric veins inside frame */}
    <path
      d="M140 38 L140 420 M36 229 Q140 212 244 229 M40 116 Q140 152 240 116 M40 342 Q140 306 240 342"
      stroke="#A8242C"
      strokeOpacity="0.32"
      strokeWidth="1.1"
      fill="none"
    />

    {/* Safe inset visceral thorn border: y=38..420 (height=382) */}
    <rect
      x="34"
      y="38"
      width="212"
      height="382"
      fill="none"
      stroke="#D94A4E"
      strokeWidth="1.4"
      strokeOpacity="0.78"
    />

    {/* Thorns jutting inward along side frames */}
    {[82, 130, 178, 229, 280, 328, 376].map((y) => (
      <g key={y}>
        <polygon points={`34,${y - 4.5} 45,${y} 34,${y + 4.5}`} fill="#D94A4E" fillOpacity="0.72" />
        <polygon points={`246,${y - 4.5} 235,${y} 246,${y + 4.5}`} fill="#D94A4E" fillOpacity="0.72" />
      </g>
    ))}

    {/* Top & Bottom Jaws / Fangs (symmetrical, y=38 and y=420) */}
    <g fill="#F6D8D5" fillOpacity="0.86" stroke="#6B151B" strokeWidth="1">
      <path d="M84 38 L95 80 L108 38 Z" />
      <path d="M112 38 L120 68 L129 38 Z" />
      <path d="M133 38 L140 88 L147 38 Z" />
      <path d="M151 38 L160 68 L168 38 Z" />
      <path d="M172 38 L185 80 L196 38 Z" />

      <path d="M84 420 L95 378 L108 420 Z" />
      <path d="M112 420 L120 390 L129 420 Z" />
      <path d="M133 420 L140 370 L147 420 Z" />
      <path d="M151 420 L160 390 L168 420 Z" />
      <path d="M172 420 L185 378 L196 420 Z" />
    </g>

    {/* Symmetrical Curved Ribs embracing the center */}
    {[0, 1, 2, 3, 4].map((i) => {
      const topY = 122 + i * 30;
      const botY = 336 - i * 30;
      const reach = 74 - Math.abs(i - 2) * 8;
      return (
        <g
          key={i}
          fill="none"
          stroke={`url(#sangue-bone-${uid})`}
          strokeWidth={i === 2 ? 3.8 : 2.8}
          strokeLinecap="round"
          opacity="0.82"
        >
          <path d={`M40 ${topY} C 40 ${topY - 10}, ${40 + reach} ${topY + 4}, ${40 + reach + 10} ${topY + 16}`} />
          <path d={`M240 ${topY} C 240 ${topY - 10}, ${240 - reach} ${topY + 4}, ${240 - reach - 10} ${topY + 16}`} />
          {botY > 240 && i < 2 && (
            <>
              <path d={`M40 ${botY} C 40 ${botY + 10}, ${40 + reach} ${botY - 4}, ${40 + reach + 10} ${botY - 16}`} />
              <path d={`M240 ${botY} C 240 ${botY + 10}, ${240 - reach} ${botY - 4}, ${240 - reach - 10} ${botY - 16}`} />
            </>
          )}
        </g>
      );
    })}

    {/* Central Medallion */}
    <ellipse
      cx="140"
      cy="229"
      rx="62"
      ry="92"
      fill="#160608"
      fillOpacity="0.90"
      stroke="#D94A4E"
      strokeWidth="1.6"
    />
    <ellipse
      cx="140"
      cy="229"
      rx="53"
      ry="82"
      fill="none"
      stroke="#F6B8B4"
      strokeOpacity="0.42"
      strokeWidth="0.85"
      strokeDasharray="4 3"
    />

    {/* Angular / Feral Blood Sigil + vertical drips */}
    <g stroke="#E3565A" strokeWidth="2.4" fill="none" strokeLinejoin="miter">
      <path d="M140 154 L174 196 L151 227 L176 256 L140 304 L104 256 L129 227 L106 196 Z" />
      <path d="M140 168 L140 290" stroke="#F6B8B4" strokeWidth="1.8" />
      <path d="M110 227 L170 227" stroke="#D94A4E" strokeWidth="1.6" />
      <path d="M122 190 L158 264 M158 190 L122 264" stroke="#A8242C" strokeWidth="1.3" />
    </g>
    <polygon points="140,214 151,227 140,240 129,227" fill="#D94A4E" stroke="#FDF7F6" strokeWidth="1.1" />
    <path d="M140 304 L140 332" stroke="#D94A4E" strokeWidth="2" strokeLinecap="round" />
    <path d="M126 294 L126 318 M154 294 L154 318" stroke="#A8242C" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="140" cy="340" r="3" fill="#D94A4E" />
    <circle cx="126" cy="325" r="2" fill="#A8242C" />
    <circle cx="154" cy="325" r="2" fill="#A8242C" />
  </g>
);

/* =====================================================================
   2. MORTE — Frame y=38..420 (center y=229)
   ===================================================================== */
const MorteArtwork: React.FC<{ uid: string }> = () => (
  <g>
    {/* Dripping black sludge veins from top */}
    <g fill="#050506" stroke="#3A3935" strokeWidth="0.9">
      <path d="M52 24 C56 72, 48 90, 54 126 C58 144, 64 128, 62 104 C60 76, 68 56, 66 24 Z" />
      <path d="M214 24 C212 56, 220 76, 218 104 C216 128, 222 144, 226 126 C232 90, 224 72, 228 24 Z" />
      <path d="M98 24 C100 56, 94 70, 100 88 C104 68, 106 52, 106 24 Z" />
      <path d="M174 24 C174 52, 176 68, 180 88 C186 70, 180 56, 182 24 Z" />
    </g>

    {/* Aged iron/stone frame: y=38..420 (height=382) */}
    <rect
      x="34"
      y="38"
      width="212"
      height="382"
      rx="5"
      fill="none"
      stroke="#A6A298"
      strokeWidth="1.7"
      strokeOpacity="0.82"
    />
    <rect
      x="42"
      y="46"
      width="196"
      height="366"
      rx="2.5"
      fill="none"
      stroke="#54534E"
      strokeWidth="0.95"
    />

    {/* Scrolled ironwork corners aligned cleanly inside y=46..412 */}
    {[
      'translate(42,46)',
      'translate(238,46) scale(-1,1)',
      'translate(42,412) scale(1,-1)',
      'translate(238,412) scale(-1,-1)',
    ].map((tr, i) => (
      <g key={i} transform={tr} fill="none" stroke="#C6C1B5" strokeWidth="1.4">
        <path d="M0 30 C0 10, 10 0, 30 0" />
        <path d="M8 22 C8 12, 12 8, 22 8 C17 15, 15 17, 8 22 Z" fill="#C6C1B5" fillOpacity="0.14" />
        <circle cx="13.5" cy="13.5" r="2.6" />
      </g>
    ))}

    {/* Hypnotic concentric spiral behind central skull */}
    <g fill="none" stroke="#A6A298" strokeOpacity="0.52">
      <path
        d="M140 227
           m 0 -8
           a 8 8 0 1 1 -8 8
           a 16 16 0 1 1 16 16
           a 26 26 0 1 1 -26 -26
           a 38 38 0 1 1 38 38
           a 52 52 0 1 1 -52 -52
           a 68 68 0 1 1 68 68
           a 82 82 0 1 1 -82 -82"
        strokeWidth="1.5"
      />
      <circle cx="140" cy="227" r="86" strokeDasharray="3 5" strokeOpacity="0.38" />
    </g>

    {/* Elongated stylized skull silhouette */}
    <g fill="#161617" stroke="#E5E2D8" strokeWidth="1.7">
      <path d="M140 126 C174 126, 192 154, 188 192 C186 212, 173 226, 171 245 L165 284 L154 294 L126 294 L115 284 L109 245 C107 226, 94 212, 92 192 C88 154, 106 126, 140 126 Z" />
      <ellipse cx="121" cy="196" rx="12.5" ry="15.5" fill="#080809" stroke="#A6A298" strokeWidth="1.2" />
      <ellipse cx="159" cy="196" rx="12.5" ry="15.5" fill="#080809" stroke="#A6A298" strokeWidth="1.2" />
      <polygon points="140,214 133,235 147,235" fill="#080809" stroke="#A6A298" strokeWidth="1.1" />
      <path d="M121 266 L121 292 M130 266 L130 294 M140 264 L140 294 M150 266 L150 294 M159 266 L159 292" stroke="#A6A298" strokeWidth="1.2" />
    </g>

    {/* Vertical Death Axis / Arrow & Spiral Sigil */}
    <g stroke="#E5E2D8" strokeWidth="1.9" fill="none">
      <line x1="140" y1="70" x2="140" y2="386" />
      <polygon points="140,62 133,77 147,77" fill="#E5E2D8" />
      <polygon points="140,394 133,379 147,379" fill="#E5E2D8" />
      <path d="M140 158 m 0 -4 a 4 4 0 1 1 -4 4 a 9 9 0 1 1 9 9 a 14 14 0 1 1 -14 -14" strokeWidth="1.6" />
    </g>

    {/* Hourglass / entropy marks top & bottom */}
    <path d="M124 322 L156 322 L140 340 L156 358 L124 358 L140 340 Z" fill="none" stroke="#A6A298" strokeWidth="1.2" />
    <path d="M124 90 L156 90 L140 106 L156 118 L124 118 L140 106 Z" fill="none" stroke="#A6A298" strokeWidth="1.1" strokeOpacity="0.7" />
  </g>
);

/* =====================================================================
   3. CONHECIMENTO — Clipped subtle parchment ribbons inside y=38..420
   ===================================================================== */
const ConhecimentoArtwork: React.FC<{ uid: string }> = ({ uid }) => (
  <g>
    <defs>
      <clipPath id={`conhecimento-clip-${uid}`}>
        <rect x="34" y="38" width="212" height="382" />
      </clipPath>
    </defs>

    {/* Interwoven parchment ribbons cleanly clipped inside the golden frame */}
    <g clipPath={`url(#conhecimento-clip-${uid})`} opacity="0.32">
      <g fill="#2A1E09" stroke="#DEB048" strokeWidth="1.1">
        <polygon points="16,96 264,34 264,66 16,128" />
        <polygon points="16,330 264,392 264,424 16,362" />
        <polygon points="16,158 264,218 264,248 16,188" fillOpacity="0.65" />
        <polygon points="16,274 264,214 264,244 16,304" fillOpacity="0.65" />
      </g>
      <g stroke="#FBE5A4" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="5 4 2 4">
        <line x1="24" y1="112" x2="256" y2="50" />
        <line x1="24" y1="346" x2="256" y2="408" />
      </g>
    </g>

    {/* Clean double golden architectural frame: y=38..420 */}
    <rect
      x="34"
      y="38"
      width="212"
      height="382"
      fill="none"
      stroke="#DEB048"
      strokeWidth="1.45"
      strokeOpacity="0.88"
    />
    <rect
      x="41"
      y="45"
      width="198"
      height="368"
      fill="none"
      stroke="#B0842D"
      strokeWidth="0.75"
      strokeOpacity="0.55"
    />

    {/* Top & Bottom Peering Open Eyes symmetrically placed at y=98 and y=360 */}
    {[98, 360].map((cy, idx) => (
      <g key={cy}>
        <path
          d={`M86 ${cy} Q140 ${cy - 28} 194 ${cy} Q140 ${cy + 28} 86 ${cy} Z`}
          fill="#110D06"
          stroke="#DEB048"
          strokeWidth="1.6"
        />
        <circle cx="140" cy={cy} r="13" fill="#3B2A0C" stroke="#FBE5A4" strokeWidth="1.3" />
        <ellipse cx="140" cy={cy} rx="4.5" ry="11" fill="#0D0903" />
        <circle cx="136.5" cy={cy - 3.5} r="2" fill="#FFF4CC" />
        {[-30, -15, 0, 15, 30].map((dx) => {
          const dir = idx === 0 ? -1 : 1;
          return (
            <line
              key={dx}
              x1={140 + dx}
              y1={cy + dir * 21}
              x2={140 + dx * 1.14}
              y2={cy + dir * 29}
              stroke="#DEB048"
              strokeOpacity="0.6"
              strokeWidth="0.95"
            />
          );
        })}
      </g>
    ))}

    {/* Central Diamond Medallion (center y=229) */}
    <polygon
      points="140,136 220,229 140,322 60,229"
      fill="#110D06"
      fillOpacity="0.96"
      stroke="#DEB048"
      strokeWidth="2"
    />
    <polygon
      points="140,148 208,229 140,310 72,229"
      fill="none"
      stroke="#B0842D"
      strokeWidth="1"
    />

    {/* Micro-sigils at the 4 corners of the diamond */}
    {[
      [140, 162],
      [140, 296],
      [85, 229],
      [195, 229],
    ].map(([cx, cy], idx) => (
      <g key={idx}>
        <circle cx={cx} cy={cy} r="4.5" fill="none" stroke="#FBE5A4" strokeWidth="1" />
        <circle cx={cx} cy={cy} r="1.5" fill="#FBE5A4" />
      </g>
    ))}

    {/* Central Knowledge Sigil */}
    <g stroke="#FBE5A4" strokeWidth="2" fill="none" strokeLinecap="round">
      <line x1="140" y1="176" x2="140" y2="282" />
      <line x1="106" y1="229" x2="174" y2="229" />
      <circle cx="140" cy="229" r="23" />
      <path d="M115 200 Q140 218 165 200" />
      <path d="M115 258 Q140 240 165 258" />
      <path d="M123 189 L157 269 M157 189 L123 269" strokeOpacity="0.5" strokeWidth="1.1" />
    </g>
    <circle cx="140" cy="229" r="5.5" fill="#DEB048" />
    <circle cx="140" cy="193" r="2.4" fill="#FBE5A4" />
    <circle cx="140" cy="265" r="2.4" fill="#FBE5A4" />
    <circle cx="111" cy="229" r="2.4" fill="#FBE5A4" />
    <circle cx="169" cy="229" r="2.4" fill="#FBE5A4" />
  </g>
);

/* =====================================================================
   4. ENERGIA — Frame y=38..420 (center y=229)
   ===================================================================== */
const EnergiaArtwork: React.FC<{ uid: string }> = () => (
  <g>
    {/* Fragmented & misaligned frames with cyan/magenta chromatic offset */}
    <g fill="none" strokeWidth="1.4">
      <rect x="34" y="40" width="210" height="378" stroke="#6CE2F5" strokeOpacity="0.58" transform="rotate(-1.3 140 229)" />
      <rect x="36" y="38" width="210" height="378" stroke="#F04BA8" strokeOpacity="0.58" transform="rotate(1.4 140 229)" />
      <path
        d="M34 38 L152 38 M176 38 L246 38 L246 192 M246 226 L246 420 L124 420 M98 420 L34 420 L34 266 M34 230 L34 38"
        stroke="#D4B5FF"
        strokeWidth="1.7"
      />
    </g>

    {/* Chaotic St. Elmo's Fire / Dry Lightning Arcs */}
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M52 68 L84 108 L68 130 L112 170 M228 68 L196 108 L212 130 L168 170 M52 390 L88 346 L70 326 L114 286 M228 390 L192 346 L210 326 L166 286"
        stroke="#6CE2F5"
        strokeWidth="1.8"
        strokeOpacity="0.68"
        transform="translate(-2.2, -1.2)"
      />
      <path
        d="M52 68 L84 108 L68 130 L112 170 M228 68 L196 108 L212 130 L168 170 M52 390 L88 346 L70 326 L114 286 M228 390 L192 346 L210 326 L166 286"
        stroke="#F04BA8"
        strokeWidth="1.8"
        strokeOpacity="0.68"
        transform="translate(2.2, 1.2)"
      />
      <path
        d="M52 68 L84 108 L68 130 L112 170 M228 68 L196 108 L212 130 L168 170 M52 390 L88 346 L70 326 L114 286 M228 390 L192 346 L210 326 L166 286"
        stroke="#F4F0FF"
        strokeWidth="1.2"
      />
    </g>

    {/* St. Elmo's Fire twin flame crests top & bottom */}
    {[90, 368].map((cy, idx) => (
      <g key={cy} transform={idx === 1 ? `translate(0, ${cy * 2}) scale(1, -1)` : undefined}>
        <path
          d={`M140 ${cy - 32} C155 ${cy - 8}, 166 ${cy + 6}, 140 ${cy + 24} C114 ${cy + 6}, 125 ${cy - 8}, 140 ${cy - 32} Z`}
          fill="#6D3EC4"
          fillOpacity="0.52"
          stroke="#6CE2F5"
          strokeWidth="1.3"
        />
        <path
          d={`M140 ${cy - 17} C148 ${cy - 2}, 151 ${cy + 8}, 140 ${cy + 17} C129 ${cy + 8}, 132 ${cy - 2}, 140 ${cy - 17} Z`}
          fill="#F4F0FF"
          fillOpacity="0.82"
        />
      </g>
    ))}

    {/* Shattered Orbital Rings around Center (y=229) */}
    <ellipse cx="140" cy="229" rx="74" ry="74" fill="#0E081C" fillOpacity="0.88" stroke="#B380F7" strokeWidth="1.4" strokeDasharray="18 8 6 8" />
    <ellipse cx="140" cy="229" rx="62" ry="84" fill="none" stroke="#6CE2F5" strokeOpacity="0.48" strokeWidth="1.05" transform="rotate(24 140 229)" />
    <ellipse cx="140" cy="229" rx="62" ry="84" fill="none" stroke="#F04BA8" strokeOpacity="0.48" strokeWidth="1.05" transform="rotate(-24 140 229)" />

    {/* Chaotic Energy Sigil with Chromatic Aberration */}
    {[
      { dx: -2.6, dy: -1.3, stroke: '#6CE2F5', opacity: 0.78 },
      { dx: 2.6, dy: 1.3, stroke: '#F04BA8', opacity: 0.78 },
      { dx: 0, dy: 0, stroke: '#FFFFFF', opacity: 0.96 },
    ].map((layer, i) => (
      <g
        key={i}
        transform={`translate(${layer.dx}, ${layer.dy})`}
        stroke={layer.stroke}
        strokeOpacity={layer.opacity}
        strokeWidth="2.2"
        fill="none"
        strokeLinejoin="miter"
      >
        <polygon points="140,165 186,204 165,275 115,275 94,204" />
        <path d="M140 165 L119 231 L155 223 L133 289" />
        <path d="M99 209 L181 247 M181 209 L99 247" strokeWidth="1.3" />
      </g>
    ))}
    <circle cx="140" cy="229" r="5.5" fill="#6CE2F5" />
  </g>
);

/* =====================================================================
   5. MEDO — Frame y=38..420 (center y=229)
   ===================================================================== */
const MedoArtwork: React.FC<{ uid: string }> = ({ uid }) => (
  <g>
    <defs>
      <radialGradient id={`medo-void-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#020406" stopOpacity="1" />
        <stop offset="62%" stopColor="#080E14" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#182B3A" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`medo-mist-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#E6F3FA" stopOpacity="0.84" />
        <stop offset="50%" stopColor="#93B5C9" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#E6F3FA" stopOpacity="0.84" />
      </linearGradient>
    </defs>

    {/* Fine silent white rays radiating from the empty rift */}
    {Array.from({ length: 24 }).map((_, i) => {
      const angle = (i * Math.PI * 2) / 24;
      const x1 = 140 + Math.cos(angle) * 42;
      const y1 = 229 + Math.sin(angle) * 68;
      const x2 = 140 + Math.cos(angle) * 136;
      const y2 = 229 + Math.sin(angle) * 195;
      return (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="#E6F3FA"
          strokeOpacity={i % 2 === 0 ? 0.30 : 0.12}
          strokeWidth={i % 3 === 0 ? 1 : 0.55}
        />
      );
    })}

    {/* Impossible / vanishing geometric frame: y=38..420 */}
    <g fill="none" stroke={`url(#medo-mist-${uid})`} strokeWidth="1.45">
      <path d="M34 38 L246 38 L246 182 M246 276 L246 420 L34 420 L34 276 M34 182 L34 38" />
      <path d="M48 52 L124 52 L124 68 L56 68 L56 134" strokeOpacity="0.68" />
      <path d="M232 52 L156 52 L156 68 L224 68 L224 134" strokeOpacity="0.68" />
      <path d="M48 406 L124 406 L124 390 L56 390 L56 324" strokeOpacity="0.68" />
      <path d="M232 406 L156 406 L156 390 L224 390 L224 324" strokeOpacity="0.68" />
    </g>

    {/* Spectral halo */}
    <circle cx="140" cy="229" r="98" fill={`url(#medo-void-${uid})`} />

    {/* Impossible double-frame doorway / central empty rift */}
    <g fill="none" stroke="#E6F3FA" strokeWidth="1.5">
      <polygon points="140,118 200,166 200,292 140,340 80,292 80,166" strokeOpacity="0.78" />
      <polygon points="140,136 186,174 186,284 140,322 94,284 94,174" strokeOpacity="0.44" strokeDasharray="6 4" />
    </g>

    {/* Absolute void vertical portal / rift */}
    <path
      d="M140 148 C163 186, 163 272, 140 310 C117 272, 117 186, 140 148 Z"
      fill="#030508"
      stroke="#F2FAFE"
      strokeWidth="1.8"
    />
    <line x1="140" y1="106" x2="140" y2="352" stroke="#FFFFFF" strokeWidth="0.95" strokeOpacity="0.82" />
    <line x1="66" y1="229" x2="214" y2="229" stroke="#FFFFFF" strokeWidth="0.75" strokeOpacity="0.42" />
    <circle cx="140" cy="229" r="2.8" fill="#FFFFFF" />
  </g>
);

/* =====================================================================
   6. MUNDANO — Frame y=38..420 (center y=229)
   ===================================================================== */
const MundanoArtwork: React.FC<{ uid: string }> = () => (
  <g>
    <rect x="34" y="38" width="212" height="382" fill="none" stroke="#C9A263" strokeWidth="1.45" strokeOpacity="0.82" />
    <rect x="43" y="47" width="194" height="364" fill="none" stroke="#C9A263" strokeWidth="0.8" strokeOpacity="0.45" />
    {/* Corner geometric diamond accents */}
    {[
      [43, 47],
      [237, 47],
      [43, 411],
      [237, 411],
    ].map(([cx, cy], idx) => (
      <polygon
        key={idx}
        points={`${cx},${cy - 4} ${cx + 4},${cy} ${cx},${cy + 4} ${cx - 4},${cy}`}
        fill="#C9A263"
        fillOpacity="0.72"
      />
    ))}
    {/* Compass rose medallion */}
    <circle cx="140" cy="229" r="68" fill="#141518" stroke="#C9A263" strokeWidth="1.6" />
    <circle cx="140" cy="229" r="56" fill="none" stroke="#EFE0C0" strokeWidth="0.85" strokeDasharray="3 3" />
    <polygon
      points="140,154 154,215 215,229 154,243 140,304 126,243 65,229 126,215"
      fill="#C9A263"
      fillOpacity="0.22"
      stroke="#EFE0C0"
      strokeWidth="1.3"
    />
    <polygon
      points="140,176 148,221 193,229 148,237 140,282 132,237 87,229 132,221"
      fill="#EFE0C0"
      fillOpacity="0.74"
    />
    <circle cx="140" cy="229" r="6.5" fill="#141518" stroke="#EFE0C0" strokeWidth="1.5" />
  </g>
);
