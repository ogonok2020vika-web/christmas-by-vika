import { useState } from 'react';
import { VisualKey } from '../types/quiz';

const GENERATED_IMAGES: Partial<Record<VisualKey, string>> = {
  poinsettia: '/src/assets/images/vocab_poinsettia_1797621379815.jpg',
  wreath: '/src/assets/images/vocab_wreath_1797621378164.jpg',
  nutcracker: '/src/assets/images/vocab_nutcracker_1797621379385.jpg',
  gingerbread: '/src/assets/images/vocab_gingerbread_1797621379783.jpg',
  reindeer: '/src/assets/images/vocab_sleigh_reindeer_1797621376595.jpg',
  sleigh: '/src/assets/images/vocab_sleigh_reindeer_1797621376595.jpg',
};

const OBJECT_POSITIONS: Partial<Record<VisualKey, string>> = {
  reindeer: 'object-[22%_center]',
  sleigh: 'object-[78%_center]',
};

interface HolidayIllustrationProps {
  visualKey: VisualKey;
  alt: string;
  className?: string;
}

export function HolidayIllustration({ visualKey, alt, className = '' }: HolidayIllustrationProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = GENERATED_IMAGES[visualKey];
  const imgFailed = Boolean(src && failedSrc === src);

  if (src && !imgFailed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#f7f5f0] ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className={`w-full h-full object-cover ${OBJECT_POSITIONS[visualKey] ?? 'object-center'}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center bg-[#f4f1ea] ${className}`}
      role="img"
      aria-label={alt}
    >
      <div className="w-[78%] h-[78%] max-w-[240px] max-h-[200px] flex items-center justify-center">
        {renderVignette(visualKey)}
      </div>
    </div>
  );
}

function renderVignette(key: VisualKey) {
  switch (key) {
    case 'santa':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#eaf1ee" />
          {/* Hat */}
          <path d="M52 60 C55 24, 110 18, 128 52 L116 64 L52 60 Z" fill="#a62639" />
          <path d="M118 42 C132 42, 138 56, 134 68" stroke="#a62639" strokeWidth="14" strokeLinecap="round" />
          <circle cx="136" cy="72" r="10" fill="#ffffff" stroke="#e2dcd0" strokeWidth="2" />
          <rect x="46" y="54" width="84" height="16" rx="8" fill="#ffffff" stroke="#e2dcd0" strokeWidth="2" />
          {/* Face */}
          <circle cx="88" cy="84" r="24" fill="#f3d4bd" />
          <circle cx="79" cy="80" r="2.5" fill="#1a2420" />
          <circle cx="97" cy="80" r="2.5" fill="#1a2420" />
          <circle cx="73" cy="88" r="4" fill="#e69e98" opacity="0.7" />
          <circle cx="103" cy="88" r="4" fill="#e69e98" opacity="0.7" />
          {/* Beard */}
          <path d="M60 88 C60 118, 76 132, 88 134 C100 132, 116 118, 116 88 C108 94, 98 92, 88 89 C78 92, 68 94, 60 88 Z" fill="#ffffff" stroke="#e2dcd0" strokeWidth="2" />
          {/* Mustache & Nose */}
          <path d="M88 88 C81 84, 70 88, 68 95 C76 96, 84 94, 88 90 C92 94, 100 96, 108 95 C106 88, 95 84, 88 88 Z" fill="#f7f5f0" stroke="#e2dcd0" strokeWidth="1.5" />
          <circle cx="88" cy="86" r="4.5" fill="#c95b58" />
        </svg>
      );

    case 'gloves':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#eaf1ee" />
          {/* Left Glove */}
          <g transform="translate(36 22) rotate(-10 30 50)">
            <path d="M18 82 V42 C18 37, 25 37, 25 42 V56 M25 56 V28 C25 22, 33 22, 33 28 V54 M33 54 V24 C33 18, 41 18, 41 24 V54 M41 54 V32 C41 26, 49 26, 49 32 V82 Z" fill="#1a4738" stroke="#13362b" strokeWidth="2" strokeLinejoin="round" />
            <path d="M49 62 L62 49 C66 45, 72 51, 67 57 L52 78 Z" fill="#1a4738" stroke="#13362b" strokeWidth="2" strokeLinejoin="round" />
            <rect x="15" y="79" width="37" height="16" rx="4" fill="#a62639" />
            <path d="M21 79 V95 M27 79 V95 M33 79 V95 M39 79 V95 M45 79 V95" stroke="#891f2f" strokeWidth="1.5" />
          </g>
          {/* Right Glove */}
          <g transform="translate(82 28) rotate(12 30 50)">
            <path d="M18 82 V32 C18 26, 26 26, 26 32 V54 M26 54 V24 C26 18, 34 18, 34 24 V54 M34 54 V28 C34 22, 42 22, 42 28 V56 M42 56 V42 C42 37, 49 37, 49 42 V82 Z" fill="#235b48" stroke="#13362b" strokeWidth="2" strokeLinejoin="round" />
            <path d="M18 62 L5 49 C1 45, -5 51, 0 57 L15 78 Z" fill="#235b48" stroke="#13362b" strokeWidth="2" strokeLinejoin="round" />
            <rect x="15" y="79" width="37" height="16" rx="4" fill="#a62639" />
            <path d="M21 79 V95 M27 79 V95 M33 79 V95 M39 79 V95 M45 79 V95" stroke="#891f2f" strokeWidth="1.5" />
          </g>
        </svg>
      );

    case 'mittens':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#f9ecee" />
          <path d="M62 28 C78 14, 102 14, 118 28" stroke="#a97f3c" strokeWidth="3" strokeDasharray="4 4" fill="none" />
          {/* Left Mitten */}
          <g transform="translate(36 30) rotate(-14 28 45)">
            <path d="M16 74 V42 C16 24, 48 24, 48 42 V74 Z" fill="#a62639" />
            <path d="M46 56 L58 46 C64 41, 70 49, 63 57 L48 72 Z" fill="#a62639" />
            <path d="M24 44 L32 36 L40 44 L32 52 Z" fill="#f7f5f0" opacity="0.85" />
            <circle cx="32" cy="44" r="3" fill="#a97f3c" />
            <rect x="12" y="72" width="40" height="18" rx="6" fill="#ffffff" stroke="#e2dcd0" strokeWidth="2" />
            <path d="M20 72 V90 M28 72 V90 M36 72 V90 M44 72 V90" stroke="#e2dcd0" strokeWidth="1.5" />
          </g>
          {/* Right Mitten */}
          <g transform="translate(86 34) rotate(14 28 45)">
            <path d="M16 74 V42 C16 24, 48 24, 48 42 V74 Z" fill="#a62639" />
            <path d="M18 56 L6 46 C0 41, -6 49, 1 57 L16 72 Z" fill="#a62639" />
            <path d="M24 44 L32 36 L40 44 L32 52 Z" fill="#f7f5f0" opacity="0.85" />
            <circle cx="32" cy="44" r="3" fill="#a97f3c" />
            <rect x="12" y="72" width="40" height="18" rx="6" fill="#ffffff" stroke="#e2dcd0" strokeWidth="2" />
            <path d="M20 72 V90 M28 72 V90 M36 72 V90 M44 72 V90" stroke="#e2dcd0" strokeWidth="1.5" />
          </g>
        </svg>
      );

    case 'stocking':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#eaf1ee" />
          <path d="M74 28 C70 16, 86 14, 86 28" stroke="#a97f3c" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <g transform="rotate(-6 90 75)">
            {/* Body */}
            <path d="M68 42 H112 V88 C112 96, 108 102, 100 107 L72 122 C54 130, 42 110, 56 97 L68 88 V42 Z" fill="#a62639" />
            {/* Heel & Toe */}
            <path d="M112 84 C98 84, 96 102, 104 105 C110 100, 112 94, 112 84 Z" fill="#f7f5f0" />
            <path d="M63 93 C52 99, 48 118, 60 123 C68 122, 74 114, 70 104 Z" fill="#f7f5f0" />
            {/* Decorative stripe */}
            <path d="M68 62 H112 M68 70 H112" stroke="#a97f3c" strokeWidth="2.5" strokeDasharray="5 4" />
            <circle cx="90" cy="78" r="4" fill="#eaf1ee" />
            {/* Cuff */}
            <rect x="61" y="27" width="58" height="20" rx="8" fill="#ffffff" stroke="#e2dcd0" strokeWidth="2" />
            {/* Holly sprig */}
            <path d="M98 37 C104 30, 114 32, 112 40 C106 42, 100 41, 98 37 Z" fill="#1a4738" />
            <path d="M98 37 C92 30, 82 32, 84 40 C90 42, 96 41, 98 37 Z" fill="#1a4738" />
            <circle cx="98" cy="39" r="3.5" fill="#a62639" />
          </g>
        </svg>
      );

    case 'christmas-tree':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#f6f0e3" />
          {/* Trunk */}
          <rect x="81" y="114" width="18" height="18" rx="2" fill="#6b4423" />
          {/* Tiers */}
          <path d="M90 22 L62 62 H118 Z" fill="#1f5945" />
          <path d="M90 46 L50 92 H130 Z" fill="#1a4738" />
          <path d="M90 70 L38 118 H142 Z" fill="#143a2e" />
          {/* Garland */}
          <path d="M68 58 Q90 68 112 58" stroke="#a97f3c" strokeWidth="2.5" fill="none" />
          <path d="M56 84 Q90 98 124 84" stroke="#a97f3c" strokeWidth="2.5" fill="none" />
          <path d="M46 110 Q90 124 134 110" stroke="#a97f3c" strokeWidth="2.5" fill="none" />
          {/* Baubles */}
          <circle cx="80" cy="54" r="5" fill="#a62639" />
          <circle cx="102" cy="56" r="4.5" fill="#f6f0e3" />
          <circle cx="68" cy="82" r="5.5" fill="#a97f3c" />
          <circle cx="94" cy="78" r="5" fill="#a62639" />
          <circle cx="114" cy="86" r="4.5" fill="#f6f0e3" />
          <circle cx="62" cy="108" r="5.5" fill="#a62639" />
          <circle cx="88" cy="106" r="5.5" fill="#a97f3c" />
          <circle cx="118" cy="109" r="5.5" fill="#a62639" />
          {/* Star */}
          <polygon points="90,10 94,19 104,20 96,26 98,35 90,30 82,35 84,26 76,20 86,19" fill="#c79b49" />
        </svg>
      );

    case 'ornament':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#eaf1ee" />
          {/* String & Pine twig */}
          <path d="M90 10 V36" stroke="#a97f3c" strokeWidth="2.5" />
          <path d="M52 24 C74 16, 106 16, 128 24" stroke="#1a4738" strokeWidth="5" strokeLinecap="round" />
          <circle cx="82" cy="20" r="3" fill="#a62639" />
          <circle cx="98" cy="20" r="3" fill="#a62639" />
          {/* Cap */}
          <rect x="78" y="34" width="24" height="12" rx="3" fill="#a97f3c" />
          {/* Bauble */}
          <circle cx="90" cy="84" r="42" fill="#a62639" />
          {/* Band decoration */}
          <path d="M49 78 Q90 66 131 78" stroke="#f6f0e3" strokeWidth="3" fill="none" />
          <path d="M49 90 Q90 102 131 90" stroke="#f6f0e3" strokeWidth="3" fill="none" />
          <path d="M62 84 L70 76 L78 84 L70 92 Z M82 84 L90 76 L98 84 L90 92 Z M102 84 L110 76 L118 84 L110 92 Z" fill="#c79b49" />
          {/* Gloss highlight */}
          <path d="M67 60 C60 66, 58 75, 58 80" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.35" />
        </svg>
      );

    case 'candy-cane':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#eaf1ee" />
          <g transform="rotate(14 90 75)">
            <path d="M72 126 V50 C72 28, 108 28, 108 50" stroke="#ffffff" strokeWidth="22" strokeLinecap="round" />
            <path d="M72 126 V50 C72 28, 108 28, 108 50" stroke="#a62639" strokeWidth="22" strokeLinecap="round" strokeDasharray="10 14" />
            <path d="M72 126 V50 C72 28, 108 28, 108 50" stroke="#1a2420" strokeOpacity="0.08" strokeWidth="23" strokeLinecap="round" fill="none" />
          </g>
          {/* Holly bow */}
          <path d="M84 86 C64 74, 58 98, 84 92 Z" fill="#1a4738" />
          <path d="M84 86 C104 74, 110 98, 84 92 Z" fill="#1a4738" />
          <circle cx="84" cy="89" r="5" fill="#a62639" />
        </svg>
      );

    case 'elf':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#f6f0e3" />
          {/* Ears */}
          <path d="M62 84 L46 74 L60 94 Z" fill="#f3d4bd" />
          <path d="M118 84 L134 74 L120 94 Z" fill="#f3d4bd" />
          {/* Coat collar */}
          <path d="M56 128 C60 108, 120 108, 124 128 Z" fill="#1a4738" />
          <path d="M64 114 L76 126 L90 112 L104 126 L116 114" fill="#a62639" />
          {/* Face */}
          <circle cx="90" cy="86" r="24" fill="#f3d4bd" />
          <circle cx="81" cy="84" r="2.5" fill="#1a2420" />
          <circle cx="99" cy="84" r="2.5" fill="#1a2420" />
          <path d="M83 96 Q90 102 97 96" stroke="#a62639" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="74" cy="92" r="3.5" fill="#e69e98" opacity="0.65" />
          <circle cx="106" cy="92" r="3.5" fill="#e69e98" opacity="0.65" />
          {/* Hat */}
          <path d="M58 68 C70 30, 108 18, 126 30 C118 46, 118 58, 122 68 Z" fill="#1a4738" />
          <path d="M56 64 L72 74 L84 62 L96 74 L110 62 L124 68 L120 56 H60 Z" fill="#a62639" />
          <circle cx="127" cy="29" r="7" fill="#c79b49" />
        </svg>
      );

    case 'candle':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#f6f0e3" />
          {/* Glow */}
          <circle cx="90" cy="40" r="28" fill="#e9c87a" opacity="0.28" />
          <circle cx="90" cy="40" r="16" fill="#e9c87a" opacity="0.4" />
          {/* Holder saucer */}
          <ellipse cx="90" cy="120" rx="46" ry="12" fill="#a97f3c" />
          <ellipse cx="90" cy="117" rx="40" ry="9" fill="#c79b49" />
          {/* Wax body */}
          <rect x="70" y="54" width="40" height="62" rx="6" fill="#ffffff" stroke="#e2dcd0" strokeWidth="2" />
          {/* Melted drips */}
          <path d="M70 60 C78 60, 78 78, 84 78 C90 78, 90 65, 96 65 C102 65, 100 84, 110 74 V56 H70 Z" fill="#f4efe4" />
          {/* Wick & Flame */}
          <path d="M90 54 V46" stroke="#1a2420" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M90 20 C80 34, 80 48, 90 48 C100 48, 100 34, 90 20 Z" fill="#d97706" />
          <path d="M90 29 C85 37, 85 45, 90 45 C95 45, 95 37, 90 29 Z" fill="#fde68a" />
          {/* Holly leaf base */}
          <path d="M62 116 C50 106, 46 116, 56 122 Z" fill="#1a4738" />
          <path d="M118 116 C130 106, 134 116, 124 122 Z" fill="#1a4738" />
          <circle cx="62" cy="119" r="3.5" fill="#a62639" />
          <circle cx="118" cy="119" r="3.5" fill="#a62639" />
        </svg>
      );

    case 'mince-pies':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#f6f0e3" />
          {/* Ceramic Plate */}
          <ellipse cx="90" cy="108" rx="58" ry="20" fill="#ffffff" stroke="#e2dcd0" strokeWidth="2" />
          <ellipse cx="90" cy="106" rx="44" ry="13" fill="#f4f1ea" />
          {/* Back Pie */}
          <path d="M64 82 L72 98 H120 L128 82 Z" fill="#b88446" />
          <ellipse cx="96" cy="80" rx="34" ry="14" fill="#d7a866" stroke="#a97f3c" strokeWidth="2" />
          <polygon points="96,70 99,77 107,78 101,83 103,90 96,86 89,90 91,83 85,78 93,77" fill="#efd29b" />
          {/* Front Pie */}
          <path d="M48 92 L56 108 H104 L112 92 Z" fill="#b88446" />
          <ellipse cx="80" cy="90" rx="34" ry="14" fill="#e0b575" stroke="#a97f3c" strokeWidth="2" />
          <circle cx="72" cy="90" r="3" fill="#5e2a2b" />
          <circle cx="88" cy="91" r="3" fill="#5e2a2b" />
          <polygon points="80,79 83,86 91,87 85,92 87,99 80,95 73,99 75,92 69,87 77,86" fill="#f6ebd2" stroke="#c79b49" strokeWidth="1" />
        </svg>
      );

    case 'bells':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#eaf1ee" />
          {/* Left Bell */}
          <g transform="rotate(-22 72 60)">
            <path d="M52 96 C52 72, 58 54, 72 54 C86 54, 92 72, 92 96 L98 104 H46 Z" fill="#c79b49" stroke="#a97f3c" strokeWidth="2" />
            <circle cx="72" cy="106" r="7" fill="#8f6a2e" />
            <path d="M62 66 C60 74, 60 84, 58 92" stroke="#f6f0e3" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
          </g>
          {/* Right Bell */}
          <g transform="rotate(22 108 60)">
            <path d="M88 96 C88 72, 94 54, 108 54 C122 54, 128 72, 128 96 L134 104 H82 Z" fill="#d4aa58" stroke="#a97f3c" strokeWidth="2" />
            <circle cx="108" cy="106" r="7" fill="#8f6a2e" />
            <path d="M98 66 C96 74, 96 84, 94 92" stroke="#f6f0e3" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
          </g>
          {/* Crimson Bow */}
          <path d="M90 48 L70 30 C60 28, 60 54, 80 54 Z" fill="#a62639" />
          <path d="M90 48 L110 30 C120 28, 120 54, 100 54 Z" fill="#a62639" />
          <path d="M86 54 L76 74 L86 72 L90 56 Z" fill="#891f2f" />
          <path d="M94 54 L104 74 L94 72 L90 56 Z" fill="#891f2f" />
          <circle cx="90" cy="49" r="7" fill="#c7394d" />
        </svg>
      );

    case 'fireplace':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#f9ecee" />
          {/* Chimney Brick Frame */}
          <rect x="38" y="48" width="104" height="80" rx="4" fill="#9c4a3f" />
          <rect x="30" y="40" width="120" height="12" rx="3" fill="#6b4423" />
          {/* Garland & Stockings on mantle */}
          <path d="M40 52 Q90 62 140 52" stroke="#1a4738" strokeWidth="7" strokeLinecap="round" />
          <circle cx="64" cy="54" r="3" fill="#a62639" />
          <circle cx="116" cy="54" r="3" fill="#a62639" />
          {/* Hearth Opening */}
          <path d="M58 128 V86 C58 68, 122 68, 122 86 V128 Z" fill="#1f1b1a" />
          {/* Logs */}
          <rect x="68" y="114" width="44" height="8" rx="4" transform="rotate(-6 90 118)" fill="#5c3a21" />
          <rect x="68" y="114" width="44" height="8" rx="4" transform="rotate(6 90 118)" fill="#4a2e1a" />
          {/* Fire */}
          <path d="M90 78 C72 94, 72 116, 90 116 C108 116, 108 94, 90 78 Z" fill="#d97706" />
          <path d="M90 92 C80 100, 80 114, 90 114 C100 114, 100 100, 90 92 Z" fill="#fde68a" />
          {/* Base Hearth */}
          <rect x="28" y="124" width="124" height="10" rx="3" fill="#7c7368" />
        </svg>
      );

    case 'crackers':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#eaf1ee" />
          {/* Cracker 1 */}
          <g transform="rotate(-18 90 66)">
            <path d="M30 50 L54 60 V72 L30 82 Z" fill="#a62639" />
            <path d="M150 50 L126 60 V72 L150 82 Z" fill="#a62639" />
            <rect x="54" y="54" width="72" height="24" rx="4" fill="#c7394d" />
            <path d="M68 54 L80 78 M86 54 L98 78 M104 54 L116 78" stroke="#f6f0e3" strokeWidth="3" />
            <rect x="52" y="54" width="4" height="24" fill="#c79b49" />
            <rect x="124" y="54" width="4" height="24" fill="#c79b49" />
          </g>
          {/* Cracker 2 */}
          <g transform="rotate(14 90 96)">
            <path d="M32 82 L56 91 V102 L32 111 Z" fill="#1a4738" />
            <path d="M148 82 L124 91 V102 L148 111 Z" fill="#1a4738" />
            <rect x="56" y="86" width="68" height="22" rx="4" fill="#235b48" />
            <path d="M70 86 L82 108 M88 86 L100 108 M106 86 L118 108" stroke="#c79b49" strokeWidth="3" />
            <rect x="54" y="86" width="4" height="22" fill="#f6f0e3" />
            <rect x="122" y="86" width="4" height="22" fill="#f6f0e3" />
          </g>
        </svg>
      );

    case 'snowman':
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="58" fill="#eaf1ee" />
          {/* Snow ground */}
          <ellipse cx="90" cy="128" rx="48" ry="10" fill="#dbe6e1" />
          {/* Stick arms */}
          <path d="M62 84 L38 68 M44 72 L40 62" stroke="#6b4423" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M118 84 L142 68 M136 72 L142 62" stroke="#6b4423" strokeWidth="3.5" strokeLinecap="round" />
          {/* Body */}
          <circle cx="90" cy="100" r="28" fill="#ffffff" stroke="#d9d4c9" strokeWidth="2" />
          <circle cx="90" cy="94" r="2.8" fill="#1a2420" />
          <circle cx="90" cy="105" r="2.8" fill="#1a2420" />
          <circle cx="90" cy="116" r="2.8" fill="#1a2420" />
          {/* Head */}
          <circle cx="90" cy="60" r="19" fill="#ffffff" stroke="#d9d4c9" strokeWidth="2" />
          {/* Eyes & Carrot Nose */}
          <circle cx="83" cy="56" r="2.4" fill="#1a2420" />
          <circle cx="97" cy="56" r="2.4" fill="#1a2420" />
          <polygon points="90,61 112,65 90,67" fill="#d97706" />
          <circle cx="82" cy="70" r="1.5" fill="#1a2420" />
          <circle cx="86" cy="72" r="1.5" fill="#1a2420" />
          <circle cx="90" cy="73" r="1.5" fill="#1a2420" />
          <circle cx="94" cy="72" r="1.5" fill="#1a2420" />
          <circle cx="98" cy="70" r="1.5" fill="#1a2420" />
          {/* Scarf */}
          <path d="M72 75 Q90 83 108 75 L106 83 Q90 91 74 83 Z" fill="#a62639" />
          <path d="M98 80 L104 102 L94 104 L91 81 Z" fill="#a62639" />
          {/* Top Hat */}
          <rect x="68" y="42" width="44" height="6" rx="3" fill="#1a2420" />
          <rect x="75" y="21" width="30" height="22" rx="3" fill="#1a2420" />
          <rect x="75" y="36" width="30" height="5" fill="#a62639" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 180 150" className="w-full h-full" fill="none">
          <circle cx="90" cy="75" r="52" fill="#eaf1ee" />
          <polygon points="90,34 99,59 125,60 104,76 112,102 90,86 68,102 76,76 55,60 81,59" fill="#a97f3c" />
        </svg>
      );
  }
}
