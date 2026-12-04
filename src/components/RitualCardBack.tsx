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
 * Ordem Paranormal iconography. Bleed-safe dark textured ground extends fully to card edges
 * so home cutting tolerances never clip thin outer borders.
 */
export const RitualCardBack: React.FC<RitualCardBackProps> = ({
  elemento,
  customImageUrl,
  label,
}) => {
  const uid = useId().replace(/:/g, '');
  const palette = ELEMENT_PALETTES[elemento];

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
          <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor={palette.backGlow} stopOpacity="1" />
            <stop offset="68%" stopColor={palette.backBg} stopOpacity="0.98" />
            <stop offset="100%" stopColor="#070606" stopOpacity="1" />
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
              strokeOpacity="0.055"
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

        {/* Subtle elemental inscription safely inset from trim */}
        <text
          x="140"
          y="444"
          textAnchor="middle"
          fill={palette.backLine}
          fillOpacity="0.72"
          fontSize="10.5"
          letterSpacing="3.8"
          fontFamily="Cinzel, Georgia, serif"
          fontWeight="700"
        >
          {(label ?? palette.label).toUpperCase()}
        </text>
      </svg>
    </div>
  );
};

/* =====================================================================
   1. SANGUE — Costelas curvas simétricas, presas/mandíbulas, espinhos e
      sigilo visceral central com gotejamento vertical.
   ===================================================================== */
const SangueArtwork: React.FC<{ uid: string }> = ({ uid }) => (
  <g>
    <defs>
      <linearGradient id={`sangue-bone-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#8c1d24" />
        <stop offset="50%" stopColor="#e8c3b9" />
        <stop offset="100%" stopColor="#8c1d24" />
      </linearGradient>
    </defs>

    {/* Crimson atmospheric veins */}
    <path
      d="M140 28 L140 452 M36 240 Q140 220 244 240 M42 120 Q140 160 238 120 M42 360 Q140 320 238 360"
      stroke="#9c1c23"
      strokeOpacity="0.35"
      strokeWidth="1.2"
      fill="none"
    />

    {/* Safe inset visceral thorn border */}
    <path
      d="M36 42 L244 42 L244 438 L36 438 Z"
      fill="none"
      stroke="#a8232a"
      strokeWidth="1.6"
      strokeOpacity="0.8"
    />
    {/* Thorns jutting inward along side frames */}
    {[88, 134, 180, 240, 300, 346, 392].map((y) => (
      <g key={y}>
        <polygon points={`36,${y - 5} 48,${y} 36,${y + 5}`} fill="#b82730" fillOpacity="0.75" />
        <polygon points={`244,${y - 5} 232,${y} 244,${y + 5}`} fill="#b82730" fillOpacity="0.75" />
      </g>
    ))}

    {/* Top & Bottom Jaws / Fangs (symmetrical) */}
    <g fill="#f0d5cd" fillOpacity="0.88" stroke="#6c1318" strokeWidth="1.1">
      {/* Top fangs pointing down */}
      <path d="M84 42 L95 88 L108 42 Z" />
      <path d="M112 42 L120 74 L129 42 Z" />
      <path d="M133 42 L140 96 L147 42 Z" />
      <path d="M151 42 L160 74 L168 42 Z" />
      <path d="M172 42 L185 88 L196 42 Z" />
      {/* Bottom fangs pointing up */}
      <path d="M84 438 L95 392 L108 438 Z" />
      <path d="M112 438 L120 406 L129 438 Z" />
      <path d="M133 438 L140 384 L147 438 Z" />
      <path d="M151 438 L160 406 L168 438 Z" />
      <path d="M172 438 L185 392 L196 438 Z" />
    </g>

    {/* Symmetrical Curved Ribs embracing the center */}
    {[0, 1, 2, 3, 4].map((i) => {
      const topY = 128 + i * 32;
      const botY = 352 - i * 32;
      const reach = 74 - Math.abs(i - 2) * 8;
      return (
        <g
          key={i}
          fill="none"
          stroke={`url(#sangue-bone-${uid})`}
          strokeWidth={i === 2 ? 4.2 : 3.2}
          strokeLinecap="round"
          opacity="0.85"
        >
          {/* Left rib */}
          <path d={`M42 ${topY} C 42 ${topY - 12}, ${42 + reach} ${topY + 4}, ${42 + reach + 10} ${topY + 18}`} />
          {/* Right rib */}
          <path d={`M238 ${topY} C 238 ${topY - 12}, ${238 - reach} ${topY + 4}, ${238 - reach - 10} ${topY + 18}`} />
          {botY > 250 && i < 2 && (
            <>
              <path d={`M42 ${botY} C 42 ${botY + 12}, ${42 + reach} ${botY - 4}, ${42 + reach + 10} ${botY - 18}`} />
              <path d={`M238 ${botY} C 238 ${botY + 12}, ${238 - reach} ${botY - 4}, ${238 - reach - 10} ${botY - 18}`} />
            </>
          )}
        </g>
      );
    })}

    {/* Central Medallion */}
    <ellipse
      cx="140"
      cy="240"
      rx="64"
      ry="96"
      fill="#1b0507"
      fillOpacity="0.88"
      stroke="#d64545"
      strokeWidth="1.8"
    />
    <ellipse
      cx="140"
      cy="240"
      rx="55"
      ry="86"
      fill="none"
      stroke="#f59e98"
      strokeOpacity="0.45"
      strokeWidth="0.9"
      strokeDasharray="4 3"
    />

    {/* Angular / Feral Blood Sigil + vertical drips */}
    <g stroke="#f05a5a" strokeWidth="2.8" fill="none" strokeLinejoin="miter">
      <path d="M140 162 L176 206 L152 238 L178 268 L140 318 L102 268 L128 238 L104 206 Z" />
      <path d="M140 176 L140 304" stroke="#f7b7b2" strokeWidth="2" />
      <path d="M108 238 L172 238" stroke="#d64545" strokeWidth="1.8" />
      <path d="M120 200 L160 278 M160 200 L120 278" stroke="#a6262a" strokeWidth="1.4" />
    </g>
    {/* Core crimson diamond + vertical drips */}
    <polygon points="140,224 152,238 140,252 128,238" fill="#d64545" stroke="#fbe3e0" strokeWidth="1.2" />
    <path d="M140 318 L140 348" stroke="#d64545" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M126 306 L126 332 M154 306 L154 332" stroke="#a8232a" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="140" cy="356" r="3.4" fill="#d64545" />
    <circle cx="126" cy="339" r="2.2" fill="#a8232a" />
    <circle cx="154" cy="339" r="2.2" fill="#a8232a" />
  </g>
);

/* =====================================================================
   2. MORTE — Pedra/ferro antigo com cantos enrolados, veios de lodo negro
      escorrendo, espiral hipnótica central fundida a crânio alongado e
      sigilo espiral + eixo vertical.
   ===================================================================== */
const MorteArtwork: React.FC<{ uid: string }> = () => (
  <g>
    {/* Dripping black sludge veins from top & bottom */}
    <g fill="#050505" stroke="#3c3a35" strokeWidth="1">
      <path d="M52 24 C56 76, 48 94, 54 132 C58 152, 64 134, 62 110 C60 80, 68 58, 66 24 Z" />
      <path d="M214 24 C212 58, 220 80, 218 110 C216 134, 222 152, 226 132 C232 94, 224 76, 228 24 Z" />
      <path d="M98 24 C100 60, 94 74, 100 94 C104 72, 106 54, 106 24 Z" />
      <path d="M174 24 C174 54, 176 72, 180 94 C186 74, 180 60, 182 24 Z" />
    </g>

    {/* Aged iron/stone frame with scrolled medieval corners */}
    <rect
      x="34"
      y="38"
      width="212"
      height="404"
      rx="6"
      fill="none"
      stroke="#8f897e"
      strokeWidth="2"
      strokeOpacity="0.8"
    />
    <rect
      x="42"
      y="46"
      width="196"
      height="388"
      rx="3"
      fill="none"
      stroke="#59554d"
      strokeWidth="1"
    />

    {/* Scrolled ironwork corners */}
    {[
      'translate(42,46)',
      'translate(238,46) scale(-1,1)',
      'translate(42,434) scale(1,-1)',
      'translate(238,434) scale(-1,-1)',
    ].map((tr, i) => (
      <g key={i} transform={tr} fill="none" stroke="#b8b1a3" strokeWidth="1.6">
        <path d="M0 32 C0 10, 10 0, 32 0" />
        <path d="M8 24 C8 12, 12 8, 24 8 C18 16, 16 18, 8 24 Z" fill="#b8b1a3" fillOpacity="0.16" />
        <circle cx="14" cy="14" r="3" />
      </g>
    ))}

    {/* Hypnotic concentric spiral behind central skull */}
    <g fill="none" stroke="#9e978a" strokeOpacity="0.55">
      <path
        d="M140 236
           m 0 -8
           a 8 8 0 1 1 -8 8
           a 16 16 0 1 1 16 16
           a 26 26 0 1 1 -26 -26
           a 38 38 0 1 1 38 38
           a 52 52 0 1 1 -52 -52
           a 68 68 0 1 1 68 68
           a 84 84 0 1 1 -84 -84"
        strokeWidth="1.6"
      />
      <circle cx="140" cy="236" r="88" strokeDasharray="3 5" strokeOpacity="0.4" />
    </g>

    {/* Elongated stylized skull silhouette */}
    <g fill="#191816" stroke="#d8d2c5" strokeWidth="1.8">
      <path d="M140 132 C176 132, 194 162, 190 202 C188 222, 174 236, 172 256 L166 296 L154 306 L126 306 L114 296 L108 256 C106 236, 92 222, 90 202 C86 162, 104 132, 140 132 Z" />
      {/* Hollow eyes & nasal cavity */}
      <ellipse cx="120" cy="206" rx="13" ry="16" fill="#090908" stroke="#a8a296" strokeWidth="1.3" />
      <ellipse cx="160" cy="206" rx="13" ry="16" fill="#090908" stroke="#a8a296" strokeWidth="1.3" />
      <polygon points="140,224 133,246 147,246" fill="#090908" stroke="#a8a296" strokeWidth="1.1" />
      {/* Teeth / jaw lines */}
      <path d="M120 278 L120 304 M130 278 L130 306 M140 276 L140 306 M150 278 L150 306 M160 278 L160 304" stroke="#a8a296" strokeWidth="1.3" />
    </g>

    {/* Vertical Death Axis / Arrow & Spiral Sigil */}
    <g stroke="#e6e1d5" strokeWidth="2.1" fill="none">
      <line x1="140" y1="74" x2="140" y2="394" />
      <polygon points="140,66 133,82 147,82" fill="#e6e1d5" />
      <polygon points="140,402 133,386 147,386" fill="#e6e1d5" />
      {/* Forehead spiral mark */}
      <path d="M140 166 m 0 -4 a 4 4 0 1 1 -4 4 a 9 9 0 1 1 9 9 a 14 14 0 1 1 -14 -14" strokeWidth="1.8" />
    </g>

    {/* Hourglass / entropy dots top & bottom */}
    <path d="M124 334 L156 334 L140 354 L156 374 L124 374 L140 354 Z" fill="none" stroke="#9e978a" strokeWidth="1.3" />
    <path d="M124 96 L156 96 L140 114 L156 126 L124 126 L140 114 Z" fill="none" stroke="#9e978a" strokeWidth="1.2" strokeOpacity="0.7" />
  </g>
);

/* =====================================================================
   3. CONHECIMENTO — Faixas/pergaminhos entrelaçados, olhos abertos
      espiando nas dobras sup/inf, losango central com micro-sigilos e
      sigilo dourado de Conhecimento.
   ===================================================================== */
const ConhecimentoArtwork: React.FC<{ uid: string }> = () => (
  <g>
    {/* Interwoven parchment ribbons diagonally wrapping the card */}
    <g fill="#261b08" stroke="#c89732" strokeWidth="1.3" strokeOpacity="0.82">
      <polygon points="0,84 280,14 280,50 0,120" />
      <polygon points="0,360 280,430 280,466 0,396" />
      <polygon points="0,160 280,224 280,256 0,192" fillOpacity="0.6" />
      <polygon points="0,288 280,224 280,256 0,320" fillOpacity="0.6" />
    </g>

    {/* Subtle golden glyph dashes along ribbons */}
    <g stroke="#f0c869" strokeOpacity="0.45" strokeWidth="1.1" strokeDasharray="5 4 2 4">
      <line x1="10" y1="100" x2="270" y2="32" />
      <line x1="10" y1="380" x2="270" y2="448" />
    </g>

    {/* Outer golden geometric border (safely inset) */}
    <rect
      x="34"
      y="38"
      width="212"
      height="404"
      fill="none"
      stroke="#dfae42"
      strokeWidth="1.5"
      strokeOpacity="0.85"
    />

    {/* Top & Bottom Peering Open Eyes nestled in the folds */}
    {[106, 374].map((cy) => (
      <g key={cy}>
        <path
          d={`M84 ${cy} Q140 ${cy - 30} 196 ${cy} Q140 ${cy + 30} 84 ${cy} Z`}
          fill="#150e04"
          stroke="#e8bc54"
          strokeWidth="1.8"
        />
        <circle cx="140" cy={cy} r="14" fill="#4f3509" stroke="#fae29c" strokeWidth="1.4" />
        <ellipse cx="140" cy={cy} rx="5" ry="12" fill="#120b02" />
        <circle cx="136" cy={cy - 4} r="2.2" fill="#fff3c4" />
        {/* Radiating lashes / rays */}
        {[-32, -16, 0, 16, 32].map((dx) => (
          <line
            key={dx}
            x1={140 + dx}
            y1={cy - 22}
            x2={140 + dx * 1.15}
            y2={cy - 30}
            stroke="#dfae42"
            strokeOpacity="0.65"
            strokeWidth="1"
          />
        ))}
      </g>
    ))}

    {/* Central Diamond Medallion */}
    <polygon
      points="140,142 224,240 140,338 56,240"
      fill="#181105"
      fillOpacity="0.95"
      stroke="#e8bc54"
      strokeWidth="2.2"
    />
    <polygon
      points="140,154 212,240 140,326 68,240"
      fill="none"
      stroke="#b38220"
      strokeWidth="1.1"
    />

    {/* Micro-sigils at the 4 corners of the diamond */}
    {[
      [140, 168],
      [140, 312],
      [82, 240],
      [198, 240],
    ].map(([cx, cy], idx) => (
      <g key={idx}>
        <circle cx={cx} cy={cy} r="5" fill="none" stroke="#fae29c" strokeWidth="1.1" />
        <circle cx={cx} cy={cy} r="1.6" fill="#fae29c" />
      </g>
    ))}

    {/* Central Knowledge Sigil (golden staves, curves & dots) */}
    <g stroke="#fae29c" strokeWidth="2.2" fill="none" strokeLinecap="round">
      <line x1="140" y1="184" x2="140" y2="296" />
      <line x1="104" y1="240" x2="176" y2="240" />
      <circle cx="140" cy="240" r="24" />
      <path d="M114 210 Q140 228 166 210" />
      <path d="M114 270 Q140 252 166 270" />
      <path d="M122 198 L158 282 M158 198 L122 282" strokeOpacity="0.55" strokeWidth="1.2" />
    </g>
    <circle cx="140" cy="240" r="6" fill="#e8bc54" />
    <circle cx="140" cy="202" r="2.6" fill="#fae29c" />
    <circle cx="140" cy="278" r="2.6" fill="#fae29c" />
    <circle cx="110" cy="240" r="2.6" fill="#fae29c" />
    <circle cx="170" cy="240" r="2.6" fill="#fae29c" />
  </g>
);

/* =====================================================================
   4. ENERGIA — Placas/molduras fragmentadas e desalinhadas, chamas
      caóticas (Fogo de São Elmo) e relâmpagos secos (100% séc. XIII),
      aberração cromática ciano/magenta ao redor do sigilo central.
   ===================================================================== */
const EnergiaArtwork: React.FC<{ uid: string }> = () => (
  <g>
    {/* Fragmented & misaligned frames with cyan/magenta chromatic offset */}
    <g fill="none" strokeWidth="1.6">
      <rect x="33" y="42" width="210" height="394" stroke="#45e3ff" strokeOpacity="0.62" transform="rotate(-1.5 140 240)" />
      <rect x="37" y="40" width="210" height="394" stroke="#ff3d9a" strokeOpacity="0.62" transform="rotate(1.6 140 240)" />
      <path d="M36 44 L152 44 M176 44 L244 44 L244 202 M244 236 L244 436 L124 436 M98 436 L36 436 L36 276 M36 240 L36 44" stroke="#d5b3ff" strokeWidth="1.9" />
    </g>

    {/* Chaotic St. Elmo's Fire / Dry Lightning Arcs (pure medieval natural chaos) */}
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Cyan offset arcs */}
      <path
        d="M52 72 L84 114 L68 136 L112 178 M228 72 L196 114 L212 136 L168 178 M52 408 L88 362 L70 342 L114 300 M228 408 L192 362 L210 342 L166 300"
        stroke="#45e3ff"
        strokeWidth="2"
        strokeOpacity="0.72"
        transform="translate(-2.5, -1.5)"
      />
      {/* Magenta offset arcs */}
      <path
        d="M52 72 L84 114 L68 136 L112 178 M228 72 L196 114 L212 136 L168 178 M52 408 L88 362 L70 342 L114 300 M228 408 L192 362 L210 342 L166 300"
        stroke="#ff3d9a"
        strokeWidth="2"
        strokeOpacity="0.72"
        transform="translate(2.5, 1.5)"
      />
      {/* White-violet core lightning */}
      <path
        d="M52 72 L84 114 L68 136 L112 178 M228 72 L196 114 L212 136 L168 178 M52 408 L88 362 L70 342 L114 300 M228 408 L192 362 L210 342 L166 300"
        stroke="#f3e8ff"
        strokeWidth="1.3"
      />
    </g>

    {/* St. Elmo's Fire twin flame crests top & bottom */}
    {[96, 384].map((cy, idx) => (
      <g key={cy} transform={idx === 1 ? `translate(0, ${cy * 2}) scale(1, -1)` : undefined}>
        <path
          d={`M140 ${cy - 34} C156 ${cy - 8}, 168 ${cy + 6}, 140 ${cy + 26} C112 ${cy + 6}, 124 ${cy - 8}, 140 ${cy - 34} Z`}
          fill="#6e35c4"
          fillOpacity="0.55"
          stroke="#7be3f6"
          strokeWidth="1.4"
        />
        <path
          d={`M140 ${cy - 18} C149 ${cy - 2}, 152 ${cy + 8}, 140 ${cy + 18} C128 ${cy + 8}, 131 ${cy - 2}, 140 ${cy - 18} Z`}
          fill="#f5e6ff"
          fillOpacity="0.82"
        />
      </g>
    ))}

    {/* Shattered Orbital Rings around Center */}
    <ellipse cx="140" cy="240" rx="76" ry="76" fill="#130826" fillOpacity="0.86" stroke="#b17af5" strokeWidth="1.5" strokeDasharray="18 8 6 8" />
    <ellipse cx="140" cy="240" rx="64" ry="86" fill="none" stroke="#45e3ff" strokeOpacity="0.5" strokeWidth="1.1" transform="rotate(24 140 240)" />
    <ellipse cx="140" cy="240" rx="64" ry="86" fill="none" stroke="#ff3d9a" strokeOpacity="0.5" strokeWidth="1.1" transform="rotate(-24 140 240)" />

    {/* Chaotic Energy Sigil with Chromatic Aberration (Cyan / Magenta / Violet-White) */}
    {[
      { dx: -3, dy: -1.5, stroke: '#45e3ff', opacity: 0.8 },
      { dx: 3, dy: 1.5, stroke: '#ff3d9a', opacity: 0.8 },
      { dx: 0, dy: 0, stroke: '#ffffff', opacity: 0.96 },
    ].map((layer, i) => (
      <g
        key={i}
        transform={`translate(${layer.dx}, ${layer.dy})`}
        stroke={layer.stroke}
        strokeOpacity={layer.opacity}
        strokeWidth="2.4"
        fill="none"
        strokeLinejoin="miter"
      >
        <polygon points="140,174 188,214 166,288 114,288 92,214" />
        <path d="M140 174 L118 242 L156 234 L132 302" />
        <path d="M98 220 L182 258 M182 220 L98 258" strokeWidth="1.4" />
      </g>
    ))}
    <circle cx="140" cy="240" r="6" fill="#7be3f6" />
  </g>
);

/* =====================================================================
   5. MEDO — Moldura geométrica impossível se desfazendo na bruma,
      fenda/portal vazio central e linhas brancas finas irradiando silêncio.
   ===================================================================== */
const MedoArtwork: React.FC<{ uid: string }> = ({ uid }) => (
  <g>
    <defs>
      <radialGradient id={`medo-void-${uid}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#020406" stopOpacity="1" />
        <stop offset="62%" stopColor="#0a1218" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#1b2c38" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`medo-mist-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#d9ebf5" stopOpacity="0.85" />
        <stop offset="50%" stopColor="#89a8bc" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#d9ebf5" stopOpacity="0.85" />
      </linearGradient>
    </defs>

    {/* Fine silent white rays radiating from the empty rift */}
    {Array.from({ length: 24 }).map((_, i) => {
      const angle = (i * Math.PI * 2) / 24;
      const x1 = 140 + Math.cos(angle) * 44;
      const y1 = 240 + Math.sin(angle) * 72;
      const x2 = 140 + Math.cos(angle) * 140;
      const y2 = 240 + Math.sin(angle) * 210;
      return (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="#e2f0f8"
          strokeOpacity={i % 2 === 0 ? 0.34 : 0.14}
          strokeWidth={i % 3 === 0 ? 1.1 : 0.6}
        />
      );
    })}

    {/* Impossible / vanishing geometric frame dissolving into mist */}
    <g fill="none" stroke={`url(#medo-mist-${uid})`} strokeWidth="1.5">
      <path d="M36 42 L244 42 L244 190 M244 290 L244 438 L36 438 L36 290 M36 190 L36 42" />
      {/* Offset impossible nested corners */}
      <path d="M50 56 L124 56 L124 72 L58 72 L58 140" strokeOpacity="0.7" />
      <path d="M230 56 L156 56 L156 72 L222 72 L222 140" strokeOpacity="0.7" />
      <path d="M50 424 L124 424 L124 408 L58 408 L58 340" strokeOpacity="0.7" />
      <path d="M230 424 L156 424 L156 408 L222 408 L222 340" strokeOpacity="0.7" />
    </g>

    {/* Spectral halo */}
    <circle cx="140" cy="240" r="102" fill={`url(#medo-void-${uid})`} />

    {/* Impossible Penrose-inspired double-frame doorway / central empty rift */}
    <g fill="none" stroke="#dcebf4" strokeWidth="1.6">
      <polygon points="140,124 202,174 202,306 140,356 78,306 78,174" strokeOpacity="0.78" />
      <polygon points="140,142 188,182 188,298 140,338 92,298 92,182" strokeOpacity="0.45" strokeDasharray="6 4" />
    </g>

    {/* Absolute void vertical portal / rift */}
    <path
      d="M140 156 C164 196, 164 284, 140 324 C116 284, 116 196, 140 156 Z"
      fill="#030507"
      stroke="#f0f8fc"
      strokeWidth="2"
    />
    {/* Silent thin white horizon & vertical fissure */}
    <line x1="140" y1="112" x2="140" y2="368" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.85" />
    <line x1="64" y1="240" x2="216" y2="240" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.45" />
    <circle cx="140" cy="240" r="3" fill="#ffffff" />
  </g>
);

/* =====================================================================
   6. MUNDANO — Cartografia medieval / Brasão do Castelo de Valgris
   ===================================================================== */
const MundanoArtwork: React.FC<{ uid: string }> = () => (
  <g>
    <rect x="34" y="40" width="212" height="400" fill="none" stroke="#c9a870" strokeWidth="1.6" strokeOpacity="0.78" />
    <rect x="44" y="50" width="192" height="380" fill="none" stroke="#c9a870" strokeWidth="0.9" strokeOpacity="0.45" />
    {/* Compass rose medallion */}
    <circle cx="140" cy="240" r="68" fill="#1e1812" stroke="#c9a870" strokeWidth="1.8" />
    <circle cx="140" cy="240" r="56" fill="none" stroke="#e8d2a6" strokeWidth="0.9" strokeDasharray="3 3" />
    <polygon points="140,164 154,226 216,240 154,254 140,316 126,254 64,240 126,226" fill="#c9a870" fillOpacity="0.24" stroke="#e8d2a6" strokeWidth="1.4" />
    <polygon points="140,186 148,232 194,240 148,248 140,294 132,248 86,240 132,232" fill="#e8d2a6" fillOpacity="0.72" />
    <circle cx="140" cy="240" r="7" fill="#27201a" stroke="#e8d2a6" strokeWidth="1.6" />
  </g>
);
