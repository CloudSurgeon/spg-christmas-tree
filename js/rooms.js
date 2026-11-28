/**
 * 9 Illustrated Interactive Rooms (+ infinite escalating Encore cycles!)
 * Coordinate space: SVG viewBox="0 0 400 540"
 * Doorway consistently framed at x=272..384 (68%..96%), y=38..276 (7%..51%)
 * so Hubby always peeks cleanly from the hallway door!
 */

// ==================== REUSABLE FESTIVE SVG DECORATIONS ====================

function svgDoorway(trimColor = '#f7efe2', hallwayColor = '#2c221d', accent = '#593d2b') {
  return `
    <!-- Consistent Hallway Doorway (top-right focal point for Hubby) -->
    <g class="room-doorway">
      <!-- Outer doorway molding -->
      <rect x="266" y="34" width="122" height="244" rx="4" fill="${trimColor}" stroke="#3e2a1d" stroke-width="2.5"/>
      <!-- Dark hallway interior -->
      <rect x="276" y="44" width="102" height="232" fill="${hallwayColor}"/>
      <!-- Subtle hallway wallpaper / depth lines -->
      <rect x="276" y="44" width="22" height="232" fill="#000" opacity="0.22"/>
      <line x1="276" y1="205" x2="378" y2="205" stroke="#fff" stroke-opacity="0.08" stroke-width="2"/>
      <!-- Partially ajar door leaf on right edge -->
      <polygon points="366,44 378,44 378,276 366,276" fill="${accent}" opacity="0.85"/>
      <circle cx="370" cy="170" r="3.5" fill="#f2b830"/>
    </g>
  `;
}

function svgTree(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx}, ${cy}) scale(${scale})">
      <g class="decor-item-pop">
        <!-- Soft tree shadow -->
        <ellipse cx="0" cy="68" rx="44" ry="11" fill="#000" opacity="0.2"/>
        <!-- Tree skirt & gifts -->
        <ellipse cx="0" cy="64" rx="34" ry="8" fill="#c82333"/>
        <rect x="-26" y="50" width="18" height="16" rx="2" fill="#e63946" stroke="#7d111c" stroke-width="1.5"/>
        <line x1="-17" y1="50" x2="-17" y2="66" stroke="#ffd166" stroke-width="3"/>
        <rect x="10" y="52" width="16" height="14" rx="2" fill="#2a9d8f" stroke="#14452f" stroke-width="1.5"/>
        <line x1="18" y1="52" x2="18" y2="66" stroke="#fff8ee" stroke-width="3"/>
        <!-- Trunk -->
        <rect x="-8" y="42" width="16" height="22" rx="2" fill="#6b4226"/>
        <!-- Pine tiers -->
        <polygon points="0,-64 -34,-8 -20,-8 -44,24 -26,24 -52,54 52,54 26,24 44,24 20,-8 34,-8" fill="#1b6b42" stroke="#0f3d25" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Garland swags -->
        <path d="M-20,-14 Q0,-4 20,-14 M-32,16 Q0,29 32,16 M-42,42 Q0,54 42,42" fill="none" stroke="#ffd166" stroke-width="3" stroke-dasharray="5 3"/>
        <!-- Star topper -->
        <polygon points="0,-78 4,-66 16,-66 6,-59 10,-47 0,-54 -10,-47 -6,-59 -16,-66 -4,-66" fill="#ffd166" stroke="#d48c00" stroke-width="1.5"/>
        <!-- Twinkling ornaments -->
        <circle cx="-12" cy="-24" r="4.5" fill="#ff4d5a" class="twinkle-a"/>
        <circle cx="14" cy="-16" r="4.5" fill="#ffd166" class="twinkle-b"/>
        <circle cx="-22" cy="8" r="5" fill="#56cfe1" class="twinkle-b"/>
        <circle cx="4" cy="10" r="5" fill="#ff4d5a" class="twinkle-a"/>
        <circle cx="24" cy="14" r="4.5" fill="#fff8ee" class="twinkle-a"/>
        <circle cx="-28" cy="38" r="5" fill="#ffd166" class="twinkle-a"/>
        <circle cx="-4" cy="36" r="5" fill="#ff4d5a" class="twinkle-b"/>
        <circle cx="26" cy="39" r="5" fill="#56cfe1" class="twinkle-b"/>
      </g>
    </g>
  `;
}

function svgWreath(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx}, ${cy}) scale(${scale})">
      <g class="decor-item-pop">
        <circle cx="0" cy="0" r="24" fill="none" stroke="#1b6b42" stroke-width="12"/>
        <circle cx="0" cy="0" r="24" fill="none" stroke="#2d8a57" stroke-width="7" stroke-dasharray="7 5"/>
        <!-- Red bow at top -->
        <path d="M0,-22 C-16,-34 -20,-14 -4,-18 C-16,-8 -14,2 -2,-16" fill="#d62828"/>
        <path d="M0,-22 C16,-34 20,-14 4,-18 C16,-8 14,2 2,-16" fill="#d62828"/>
        <circle cx="0" cy="-20" r="4.5" fill="#ff4d5a"/>
        <!-- Berries & twinkling bulbs -->
        <circle cx="-22" cy="0" r="3.5" fill="#ff4d5a" class="twinkle-a"/>
        <circle cx="22" cy="2" r="3.5" fill="#ffd166" class="twinkle-b"/>
        <circle cx="-12" cy="20" r="3.5" fill="#ffd166" class="twinkle-b"/>
        <circle cx="13" cy="20" r="3.5" fill="#ff4d5a" class="twinkle-a"/>
      </g>
    </g>
  `;
}

function svgGarland(x1, y1, x2, y2, withStockings = false) {
  const midX = (x1 + x2) / 2;
  const sagY = Math.max(y1, y2) + 18;
  const width = x2 - x1;
  const bulbs = [0.15, 0.32, 0.5, 0.68, 0.85].map((t, i) => {
    const bx = x1 + width * t;
    const by = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 14;
    const colors = ['#ff4d5a', '#ffd166', '#52d17c', '#56cfe1', '#ff4d5a'];
    return `<circle cx="${bx}" cy="${by}" r="4.2" fill="${colors[i]}" class="${i % 2 === 0 ? 'twinkle-a' : 'twinkle-b'}"/>`;
  }).join('');

  const stockings = withStockings ? `
    <g transform="translate(${x1 + width * 0.25}, ${y1 + 12})">
      <path d="M0,0 L12,0 L12,18 Q12,26 2,26 L-4,26 Q-10,26 -10,20 Q-10,15 -2,15 L0,15 Z" fill="#c82333" stroke="#7d111c" stroke-width="1.5"/>
      <rect x="-2" y="-3" width="16" height="6" rx="2" fill="#fff8ee"/>
    </g>
    <g transform="translate(${x1 + width * 0.52}, ${y1 + 15})">
      <path d="M0,0 L12,0 L12,18 Q12,26 2,26 L-4,26 Q-10,26 -10,20 Q-10,15 -2,15 L0,15 Z" fill="#1f6644" stroke="#0f3d25" stroke-width="1.5"/>
      <rect x="-2" y="-3" width="16" height="6" rx="2" fill="#fff8ee"/>
    </g>
    <g transform="translate(${x1 + width * 0.78}, ${y1 + 12})">
      <path d="M0,0 L12,0 L12,18 Q12,26 2,26 L-4,26 Q-10,26 -10,20 Q-10,15 -2,15 L0,15 Z" fill="#c82333" stroke="#7d111c" stroke-width="1.5"/>
      <rect x="-2" y="-3" width="16" height="6" rx="2" fill="#ffd166"/>
    </g>
  ` : '';

  return `
    <g class="decor-item-pop">
      ${stockings}
      <path d="M${x1},${y1} Q${midX},${sagY} ${x2},${y2}" fill="none" stroke="#1b6b42" stroke-width="13" stroke-linecap="round"/>
      <path d="M${x1},${y1} Q${midX},${sagY} ${x2},${y2}" fill="none" stroke="#2d8a57" stroke-width="7" stroke-dasharray="8 6" stroke-linecap="round"/>
      ${bulbs}
    </g>
  `;
}

function svgSantaHat(cx, cy, scale = 1, rot = 0) {
  return `
    <g transform="translate(${cx}, ${cy}) rotate(${rot}) scale(${scale})">
      <g class="decor-item-pop">
        <path d="M-24,10 C-22,-18 2,-30 22,-8 C16,-4 12,4 22,10 Z" fill="#d62828" stroke="#7d111c" stroke-width="2"/>
        <rect x="-28" y="6" width="54" height="12" rx="6" fill="#fff8ee" stroke="#d9cfc1" stroke-width="1.5"/>
        <circle cx="24" cy="-6" r="7.5" fill="#fff8ee" stroke="#d9cfc1" stroke-width="1.5"/>
      </g>
    </g>
  `;
}

function svgStringLights(x1, y1, x2, y2) {
  const pts = [];
  const count = 8;
  const colors = ['#ff4d5a', '#ffd166', '#52d17c', '#56cfe1'];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI * 2) * 7;
    pts.push({ x, y, color: colors[i % colors.length], i });
  }
  const path = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const bulbs = pts.map(p => `
    <circle cx="${p.x.toFixed(1)}" cy="${(p.y + 5).toFixed(1)}" r="4.8" fill="${p.color}" class="${p.i % 2 === 0 ? 'twinkle-a' : 'twinkle-b'}"/>
  `).join('');
  return `
    <g class="decor-item-pop">
      <path d="${path}" fill="none" stroke="#1b4332" stroke-width="2.5"/>
      ${bulbs}
    </g>
  `;
}

function svgGiftsCluster(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx}, ${cy}) scale(${scale})">
      <g class="decor-item-pop">
        <rect x="-32" y="-12" width="30" height="26" rx="3" fill="#e63946" stroke="#7d111c" stroke-width="2"/>
        <line x1="-17" y1="-12" x2="-17" y2="14" stroke="#ffd166" stroke-width="5"/>
        <line x1="-32" y1="1" x2="-2" y2="1" stroke="#ffd166" stroke-width="5"/>
        <rect x="2" y="-4" width="26" height="18" rx="3" fill="#1f6644" stroke="#0f3d25" stroke-width="2"/>
        <line x1="15" y1="-4" x2="15" y2="14" stroke="#fff8ee" stroke-width="4"/>
        <rect x="-12" y="-28" width="22" height="18" rx="3" fill="#f2b830" stroke="#996500" stroke-width="2"/>
        <line x1="-1" y1="-28" x2="-1" y2="-10" stroke="#c82333" stroke-width="4"/>
        <circle cx="-1" cy="-30" r="4" fill="#c82333"/>
      </g>
    </g>
  `;
}

function svgPoinsettia(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx}, ${cy}) scale(${scale})">
      <g class="decor-item-pop">
        <path d="M-12,8 L12,8 L9,24 L-9,24 Z" fill="#b5651d" stroke="#5b381e" stroke-width="1.8"/>
        <ellipse cx="-14" cy="2" rx="11" ry="6" fill="#1f6644" transform="rotate(-15 -14 2)"/>
        <ellipse cx="14" cy="2" rx="11" ry="6" fill="#1f6644" transform="rotate(15 14 2)"/>
        <ellipse cx="0" cy="-10" rx="6" ry="12" fill="#e63946"/>
        <ellipse cx="-11" cy="-2" rx="12" ry="6" fill="#d62828" transform="rotate(20 -11 -2)"/>
        <ellipse cx="11" cy="-2" rx="12" ry="6" fill="#d62828" transform="rotate(-20 11 -2)"/>
        <ellipse cx="-7" cy="5" rx="9" ry="5" fill="#e63946" transform="rotate(-25 -7 5)"/>
        <ellipse cx="7" cy="5" rx="9" ry="5" fill="#e63946" transform="rotate(25 7 5)"/>
        <circle cx="0" cy="-1" r="4" fill="#ffd166"/>
      </g>
    </g>
  `;
}

function svgFestivePillows(cx, cy) {
  return `
    <g transform="translate(${cx}, ${cy})">
      <g class="decor-item-pop">
        <rect x="-42" y="-16" width="28" height="24" rx="7" fill="#c82333" stroke="#7d111c" stroke-width="2" transform="rotate(-8 -28 -4)"/>
        <circle cx="-28" cy="-4" r="5" fill="#ffd166"/>
        <rect x="-8" y="-18" width="30" height="25" rx="7" fill="#1f6644" stroke="#0f3d25" stroke-width="2" transform="rotate(4 7 -5)"/>
        <polygon points="7,-12 1,-1 13,-1" fill="#fff8ee"/>
        <rect x="26" y="-14" width="26" height="22" rx="7" fill="#fff8ee" stroke="#c82333" stroke-width="2.5" transform="rotate(10 39 -3)"/>
        <line x1="33" y1="-9" x2="45" y2="3" stroke="#c82333" stroke-width="3"/>
        <line x1="45" y1="-9" x2="33" y2="3" stroke="#c82333" stroke-width="3"/>
      </g>
    </g>
  `;
}

function svgCandyCanes(cx, cy, scale = 1) {
  return `
    <g transform="translate(${cx}, ${cy}) scale(${scale})">
      <g class="decor-item-pop">
        <path d="M-10,20 L-10,-8 C-10,-20 6,-20 6,-8" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
        <path d="M-10,20 L-10,-8 C-10,-20 6,-20 6,-8" fill="none" stroke="#d62828" stroke-width="8" stroke-dasharray="5 5" stroke-linecap="round"/>
        <path d="M12,22 L12,-4 C12,-16 26,-16 26,-4" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
        <path d="M12,22 L12,-4 C12,-16 26,-16 26,-4" fill="none" stroke="#1f6644" stroke-width="7" stroke-dasharray="5 5" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

function svgReindeerCarKit(cx, cy) {
  return `
    <g transform="translate(${cx}, ${cy})">
      <g class="decor-item-pop">
        <!-- Left & Right Antlers -->
        <path d="M-56,-34 L-72,-74 M-64,-54 L-82,-60 M-61,-46 L-50,-66" stroke="#7a4b2a" stroke-width="6" stroke-linecap="round"/>
        <path d="M56,-34 L72,-74 M64,-54 L82,-60 M61,-46 L50,-66" stroke="#7a4b2a" stroke-width="6" stroke-linecap="round"/>
        <!-- Giant Glowing Rudolph Red Nose on grille! -->
        <circle cx="0" cy="18" r="15" fill="#e63946" stroke="#7d111c" stroke-width="2.5" class="twinkle-a"/>
        <circle cx="-4" cy="13" r="4.5" fill="#ffccd5" opacity="0.8"/>
      </g>
    </g>
  `;
}

// ==================== 9 ILLUSTRATED ROOM DEFINITIONS ====================

export const ROOM_TEMPLATES = [
  // 1. LIVING ROOM
  {
    id: 'living',
    name: 'Living Room',
    emoji: '🛋️',
    renderBaseSVG: () => `
      <svg viewBox="0 0 400 540" preserveAspectRatio="none">
        <!-- Warm cream living room wall -->
        <rect width="400" height="280" fill="#f3e5cf"/>
        <rect x="0" y="266" width="400" height="14" fill="#fffaf0"/>
        <!-- Hardwood floor -->
        <rect x="0" y="280" width="400" height="260" fill="#c78e57"/>
        <line x1="0" y1="330" x2="400" y2="330" stroke="#a66e3d" stroke-width="2" opacity="0.5"/>
        <line x1="0" y1="390" x2="400" y2="390" stroke="#a66e3d" stroke-width="2" opacity="0.5"/>
        <line x1="0" y1="455" x2="400" y2="455" stroke="#a66e3d" stroke-width="2" opacity="0.5"/>
        <!-- Cozy area rug -->
        <ellipse cx="195" cy="435" rx="155" ry="56" fill="#d9cbb8" stroke="#b59f84" stroke-width="3"/>

        <!-- Window (top-left) -->
        <rect x="24" y="44" width="96" height="106" rx="4" fill="#9bc9e8" stroke="#fffaf0" stroke-width="7"/>
        <line x1="72" y1="44" x2="72" y2="150" stroke="#fffaf0" stroke-width="5"/>
        <line x1="24" y1="97" x2="120" y2="97" stroke="#fffaf0" stroke-width="5"/>

        <!-- Brick Fireplace & Mantel (center) -->
        <rect x="136" y="138" width="114" height="140" fill="#b35942" stroke="#7a3424" stroke-width="2.5"/>
        <rect x="128" y="126" width="130" height="16" rx="4" fill="#6b4226" stroke="#3e2514" stroke-width="2"/>
        <path d="M160 278 L160 202 Q193 176 226 202 L226 278 Z" fill="#2c221d"/>
        <!-- Warm cozy fire glow -->
        <path d="M180 272 Q193 226 206 272 Z" fill="#f48c06"/>
        <path d="M186 272 Q193 244 200 272 Z" fill="#ffd166"/>

        ${svgDoorway()}

        <!-- Sofa (bottom-right) -->
        <rect x="180" y="328" width="194" height="84" rx="16" fill="#52796f" stroke="#2f4f47" stroke-width="3"/>
        <rect x="172" y="352" width="24" height="62" rx="10" fill="#3f6259" stroke="#2f4f47" stroke-width="2.5"/>
        <rect x="358" y="352" width="24" height="62" rx="10" fill="#3f6259" stroke="#2f4f47" stroke-width="2.5"/>
        <rect x="194" y="370" width="166" height="44" rx="10" fill="#648f84"/>

        <!-- Coffee table (bottom-center-left) -->
        <rect x="120" y="454" width="142" height="36" rx="8" fill="#7f4f24" stroke="#4a2e19" stroke-width="2.5"/>
        <rect x="132" y="490" width="10" height="22" fill="#4a2e19"/>
        <rect x="240" y="490" width="10" height="22" fill="#4a2e19"/>
      </svg>
    `,
    spots: [
      { id: 'tree', label: 'Giant Tree', icon: '🎄', x: 18, y: 63, duration: 1.85, renderDecor: () => svgTree(72, 336, 1.05) },
      { id: 'mantel', label: 'Mantel & Stockings', icon: '🧦', x: 48, y: 26, duration: 1.55, renderDecor: () => svgGarland(130, 134, 256, 134, true) },
      { id: 'window', label: 'Window Lights', icon: '✨', x: 18, y: 18, duration: 1.35, renderDecor: () => svgStringLights(22, 46, 122, 46) + svgWreath(72, 97, 0.85) },
      { id: 'sofa', label: 'Festive Pillows', icon: '🎁', x: 70, y: 68, duration: 1.3, renderDecor: () => svgFestivePillows(276, 366) },
    ],
  },

  // 2. KITCHEN
  {
    id: 'kitchen',
    name: 'The Kitchen',
    emoji: '🍪',
    renderBaseSVG: () => `
      <svg viewBox="0 0 400 540" preserveAspectRatio="none">
        <!-- Soft sage-cream kitchen walls -->
        <rect width="400" height="280" fill="#e9efe6"/>
        <!-- Checkered kitchen tile floor -->
        <rect x="0" y="280" width="400" height="260" fill="#efe6d8"/>
        <g fill="#d5c7b2" opacity="0.55">
          <rect x="0" y="280" width="66" height="52"/><rect x="132" y="280" width="66" height="52"/><rect x="264" y="280" width="66" height="52"/>
          <rect x="66" y="332" width="66" height="52"/><rect x="198" y="332" width="66" height="52"/><rect x="330" y="332" width="66" height="52"/>
          <rect x="0" y="384" width="66" height="52"/><rect x="132" y="384" width="66" height="52"/><rect x="264" y="384" width="66" height="52"/>
          <rect x="66" y="436" width="66" height="52"/><rect x="198" y="436" width="66" height="52"/><rect x="330" y="436" width="66" height="52"/>
        </g>

        <!-- Upper cabinets & range hood -->
        <rect x="18" y="34" width="110" height="78" rx="4" fill="#fffaf0" stroke="#99a89e" stroke-width="2.5"/>
        <line x1="73" y1="34" x2="73" y2="112" stroke="#99a89e" stroke-width="2"/>
        <!-- Range hood -->
        <polygon points="154,34 234,34 252,118 136,118" fill="#cbd5d0" stroke="#7d8a84" stroke-width="2.5"/>

        <!-- Lower counter & stove -->
        <rect x="14" y="182" width="242" height="96" fill="#fffaf0" stroke="#99a89e" stroke-width="2.5"/>
        <rect x="10" y="176" width="250" height="12" rx="3" fill="#6b705c"/>
        <rect x="150" y="196" width="88" height="72" rx="4" fill="#3a403d"/>
        <rect x="160" y="208" width="68" height="34" rx="3" fill="#5d6661"/>

        <!-- Fridge (bottom-left) -->
        <rect x="20" y="294" width="96" height="174" rx="10" fill="#e2e8ea" stroke="#8d99ae" stroke-width="3"/>
        <line x1="20" y1="364" x2="116" y2="364" stroke="#8d99ae" stroke-width="2.5"/>
        <rect x="100" y="318" width="6" height="32" rx="3" fill="#6c757d"/>
        <rect x="100" y="382" width="6" height="44" rx="3" fill="#6c757d"/>

        <!-- Kitchen Island (bottom-right) -->
        <rect x="164" y="378" width="206" height="96" rx="8" fill="#52796f" stroke="#2f4f47" stroke-width="3"/>
        <rect x="154" y="368" width="226" height="16" rx="5" fill="#fffaf0" stroke="#b5a898" stroke-width="2"/>

        ${svgDoorway('#fffaf0', '#2b2420', '#6d513b')}
      </svg>
    `,
    spots: [
      { id: 'hood', label: 'Hood Garland', icon: '🌿', x: 48, y: 21, duration: 1.55, renderDecor: () => svgGarland(134, 114, 254, 114, false) },
      { id: 'cabinets', label: 'Cabinet Lights', icon: '💡', x: 18, y: 15, duration: 1.35, renderDecor: () => svgStringLights(18, 38, 130, 38) + svgCandyCanes(74, 82, 0.85) },
      { id: 'fridge', label: 'Fridge Wreath', icon: '🎀', x: 17, y: 69, duration: 1.45, renderDecor: () => svgWreath(68, 398, 1.05) + svgSantaHat(68, 290, 0.8, -8) },
      { id: 'island', label: 'Cookie & Tree Bar', icon: '🎄', x: 68, y: 67, duration: 1.65, renderDecor: () => svgTree(228, 326, 0.65) + svgPoinsettia(318, 344, 0.95) },
    ],
  },

  // 3. MASTER BEDROOM
  {
    id: 'bedroom',
    name: 'Master Bedroom',
    emoji: '🛏️',
    renderBaseSVG: () => `
      <svg viewBox="0 0 400 540" preserveAspectRatio="none">
        <!-- Soft dusty-blue cozy bedroom walls -->
        <rect width="400" height="280" fill="#dce5ec"/>
        <!-- Plush warm carpet -->
        <rect x="0" y="280" width="400" height="260" fill="#d9cbb8"/>
        <rect x="0" y="268" width="400" height="14" fill="#fffaf0"/>

        <!-- Bedroom window -->
        <rect x="26" y="48" width="90" height="114" rx="4" fill="#2c4975" stroke="#fffaf0" stroke-width="7"/>
        <circle cx="52" cy="74" r="9" fill="#ffe08a"/>
        <line x1="71" y1="48" x2="71" y2="162" stroke="#fffaf0" stroke-width="5"/>

        <!-- Dresser (center-left wall) -->
        <rect x="134" y="176" width="114" height="102" rx="4" fill="#8b5a2b" stroke="#533417" stroke-width="2.5"/>
        <rect x="144" y="188" width="94" height="24" rx="2" fill="#a06d3c"/>
        <rect x="144" y="218" width="94" height="24" rx="2" fill="#a06d3c"/>
        <rect x="144" y="248" width="94" height="24" rx="2" fill="#a06d3c"/>
        <circle cx="191" cy="200" r="3" fill="#ffd166"/>
        <circle cx="191" cy="230" r="3" fill="#ffd166"/>
        <circle cx="191" cy="260" r="3" fill="#ffd166"/>

        <!-- Big Bed (bottom-left to center) -->
        <rect x="28" y="304" width="218" height="44" rx="10" fill="#6b4226" stroke="#3e2514" stroke-width="3"/>
        <rect x="24" y="340" width="226" height="136" rx="14" fill="#f7f1e8" stroke="#998b7c" stroke-width="3"/>
        <!-- Cozy quilt -->
        <rect x="26" y="384" width="222" height="90" rx="12" fill="#5e7c96"/>
        <!-- Two white pillows -->
        <rect x="44" y="348" width="84" height="32" rx="10" fill="#ffffff" stroke="#d5cdc2" stroke-width="2"/>
        <rect x="146" y="348" width="84" height="32" rx="10" fill="#ffffff" stroke="#d5cdc2" stroke-width="2"/>

        <!-- Nightstand (bottom-right) -->
        <rect x="280" y="366" width="86" height="82" rx="6" fill="#8b5a2b" stroke="#533417" stroke-width="2.5"/>
        <rect x="292" y="380" width="62" height="24" rx="2" fill="#a06d3c"/>
        <circle cx="323" cy="392" r="3" fill="#ffd166"/>

        ${svgDoorway()}
      </svg>
    `,
    spots: [
      { id: 'headboard', label: 'Headboard Lights', icon: '✨', x: 34, y: 58, duration: 1.5, renderDecor: () => svgGarland(30, 314, 242, 314, false) },
      { id: 'bed', label: 'Holiday Pillows', icon: '🛏️', x: 35, y: 74, duration: 1.4, renderDecor: () => svgFestivePillows(136, 372) + svgSantaHat(192, 344, 0.72, 12) },
      { id: 'dresser', label: 'Dresser Village', icon: '🎄', x: 48, y: 31, duration: 1.6, renderDecor: () => svgTree(166, 136, 0.62) + svgPoinsettia(224, 154, 0.85) },
      { id: 'window', label: 'Window Wreath', icon: '🎀', x: 18, y: 20, duration: 1.4, renderDecor: () => svgWreath(71, 104, 0.9) + svgStringLights(24, 48, 118, 48) },
      { id: 'nightstand', label: 'Mini Tree', icon: '🎁', x: 81, y: 66, duration: 1.5, renderDecor: () => svgTree(324, 326, 0.65) },
    ],
  },

  // 4. BATHROOM (Hilarious!)
  {
    id: 'bathroom',
    name: 'The Bathroom',
    emoji: '🛁',
    renderBaseSVG: () => `
      <svg viewBox="0 0 400 540" preserveAspectRatio="none">
        <!-- Spa tile bathroom walls -->
        <rect width="400" height="280" fill="#d8ecec"/>
        <rect x="0" y="176" width="400" height="104" fill="#edf6f6" stroke="#b3d4d4" stroke-width="2"/>
        <!-- Hex-feel tile floor -->
        <rect x="0" y="280" width="400" height="260" fill="#e6efef"/>
        <ellipse cx="180" cy="442" rx="95" ry="38" fill="#529494" opacity="0.45"/>

        <!-- Vanity Mirror & Sink (left wall) -->
        <rect x="34" y="42" width="120" height="106" rx="14" fill="#bde0fe" stroke="#fffaf0" stroke-width="8"/>
        <line x1="54" y1="64" x2="86" y2="96" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.65"/>
        <rect x="24" y="178" width="144" height="100" rx="4" fill="#fffaf0" stroke="#9eb8b8" stroke-width="2.5"/>
        <rect x="20" y="172" width="152" height="12" rx="4" fill="#cadbdb"/>
        <path d="M90 172 L90 156 Q90 148 98 148 L104 148" fill="none" stroke="#8d99ae" stroke-width="5" stroke-linecap="round"/>

        <!-- Towel Rack (center) -->
        <line x1="194" y1="154" x2="246" y2="154" stroke="#8d99ae" stroke-width="5" stroke-linecap="round"/>
        <rect x="202" y="154" width="36" height="58" rx="4" fill="#f7f1e8" stroke="#c8beb0" stroke-width="2"/>

        <!-- Bathtub & Shower Curtain Rod (bottom-left) -->
        <line x1="16" y1="296" x2="210" y2="296" stroke="#8d99ae" stroke-width="5"/>
        <path d="M22 384 L208 384 L196 462 Q115 478 34 462 Z" fill="#ffffff" stroke="#a6c4c4" stroke-width="3"/>

        <!-- Toilet (bottom-right!) -->
        <rect x="288" y="324" width="66" height="58" rx="8" fill="#ffffff" stroke="#a6c4c4" stroke-width="3"/>
        <ellipse cx="321" cy="404" rx="34" ry="26" fill="#ffffff" stroke="#a6c4c4" stroke-width="3"/>
        <rect x="304" y="424" width="34" height="36" rx="6" fill="#f2f7f7" stroke="#a6c4c4" stroke-width="2.5"/>

        ${svgDoorway('#fffaf0', '#2b2420', '#709090')}
      </svg>
    `,
    spots: [
      { id: 'mirror', label: 'Mirror Garland', icon: '✨', x: 24, y: 17, duration: 1.5, renderDecor: () => svgGarland(30, 44, 158, 44, false) + svgWreath(94, 96, 0.78) },
      { id: 'toilet', label: 'Santa Toilet Hat!', icon: '🎅', x: 80, y: 63, duration: 1.45, renderDecor: () => svgSantaHat(321, 318, 1.05, 6) + svgCandyCanes(296, 368, 0.75) },
      { id: 'shower', label: 'Tub Tinsel!', icon: '🎄', x: 28, y: 61, duration: 1.65, renderDecor: () => svgStringLights(16, 298, 210, 298) + svgTree(114, 344, 0.74) },
      { id: 'towels', label: 'Festive Towels', icon: '🎀', x: 55, y: 34, duration: 1.35, renderDecor: () => svgPoinsettia(220, 178, 0.85) + svgCandyCanes(220, 148, 0.7) },
      { id: 'bathmat', label: 'Sink Gifts', icon: '🎁', x: 24, y: 42, duration: 1.45, renderDecor: () => svgGiftsCluster(92, 254, 0.9) },
    ],
  },

  // 5. HOME OFFICE
  {
    id: 'office',
    name: 'Home Office',
    emoji: '💻',
    renderBaseSVG: () => `
      <svg viewBox="0 0 400 540" preserveAspectRatio="none">
        <!-- Warm walnut study walls -->
        <rect width="400" height="280" fill="#e8dfd1"/>
        <rect x="0" y="280" width="400" height="260" fill="#9e6d42"/>
        <rect x="0" y="266" width="400" height="14" fill="#6b4226"/>

        <!-- Bookshelf (left) -->
        <rect x="20" y="48" width="96" height="222" rx="4" fill="#6b4226" stroke="#3e2514" stroke-width="3"/>
        <rect x="28" y="64" width="80" height="40" fill="#4f2f19"/>
        <rect x="28" y="114" width="80" height="40" fill="#4f2f19"/>
        <rect x="28" y="164" width="80" height="40" fill="#4f2f19"/>
        <rect x="28" y="214" width="80" height="44" fill="#4f2f19"/>
        <!-- Colorful book spines -->
        <rect x="34" y="72" width="12" height="32" fill="#457b9d"/>
        <rect x="48" y="76" width="10" height="28" fill="#e9c46a"/>
        <rect x="60" y="70" width="14" height="34" fill="#2a9d8f"/>
        <rect x="78" y="122" width="14" height="32" fill="#e76f51"/>

        <!-- Corkboard (center wall) -->
        <rect x="138" y="66" width="108" height="82" rx="4" fill="#c99a6b" stroke="#6b4226" stroke-width="5"/>
        <rect x="150" y="78" width="28" height="24" fill="#fffdf5"/>
        <rect x="190" y="88" width="38" height="30" fill="#ffe8d6"/>

        <!-- Desk & Monitor (bottom-left-center) -->
        <rect x="44" y="352" width="222" height="20" rx="4" fill="#5b381e" stroke="#3a2110" stroke-width="2.5"/>
        <rect x="56" y="372" width="18" height="96" fill="#4a2e19"/>
        <rect x="236" y="372" width="18" height="96" fill="#4a2e19"/>
        <!-- Computer Monitor -->
        <rect x="108" y="286" width="96" height="58" rx="6" fill="#2b2d42" stroke="#111" stroke-width="3"/>
        <rect x="115" y="293" width="82" height="44" rx="2" fill="#8ecae6"/>
        <rect x="148" y="344" width="16" height="10" fill="#495057"/>

        <!-- Swivel Chair (bottom-right) -->
        <rect x="288" y="346" width="76" height="68" rx="14" fill="#2b2d42" stroke="#111" stroke-width="2.5"/>
        <rect x="282" y="408" width="88" height="22" rx="8" fill="#3a3d56"/>
        <line x1="326" y1="430" x2="326" y2="470" stroke="#495057" stroke-width="7"/>
        <line x1="296" y1="472" x2="356" y2="472" stroke="#495057" stroke-width="6" stroke-linecap="round"/>

        ${svgDoorway()}
      </svg>
    `,
    spots: [
      { id: 'monitor', label: 'Zoom Tinsel!', icon: '💻', x: 39, y: 55, duration: 1.5, renderDecor: () => svgGarland(104, 286, 208, 286, false) + svgSantaHat(156, 278, 0.72, -10) },
      { id: 'bookshelf', label: 'Shelf Lights', icon: '✨', x: 17, y: 24, duration: 1.55, renderDecor: () => svgStringLights(20, 56, 116, 56) + svgStringLights(20, 158, 116, 158) + svgPoinsettia(68, 232, 0.85) },
      { id: 'corkboard', label: 'Board Wreath', icon: '🎀', x: 48, y: 20, duration: 1.4, renderDecor: () => svgWreath(192, 108, 0.92) },
      { id: 'chair', label: 'Santa Chair', icon: '🎅', x: 82, y: 66, duration: 1.45, renderDecor: () => svgSantaHat(326, 336, 1.05, 8) + svgFestivePillows(326, 404) },
      { id: 'deskcorner', label: 'Desk Tree', icon: '🎄', x: 19, y: 72, duration: 1.6, renderDecor: () => svgTree(72, 326, 0.78) },
    ],
  },

  // 6. THE GARAGE
  {
    id: 'garage',
    name: 'The Garage',
    emoji: '🚗',
    renderBaseSVG: () => `
      <svg viewBox="0 0 400 540" preserveAspectRatio="none">
        <!-- Concrete garage walls & slab -->
        <rect width="400" height="280" fill="#d9dcd6"/>
        <rect x="0" y="280" width="400" height="260" fill="#adb5bd"/>
        <line x1="0" y1="280" x2="400" y2="280" stroke="#6c757d" stroke-width="4"/>

        <!-- Tool Pegboard & Workbench (left) -->
        <rect x="20" y="54" width="136" height="94" rx="4" fill="#b08968" stroke="#5b381e" stroke-width="3"/>
        <rect x="16" y="176" width="148" height="96" fill="#7f5539" stroke="#3e2514" stroke-width="3"/>
        <rect x="12" y="168" width="156" height="14" rx="3" fill="#ddb892"/>

        <!-- Storage Shelves (center) -->
        <rect x="176" y="68" width="78" height="206" fill="none" stroke="#495057" stroke-width="4"/>
        <line x1="176" y1="128" x2="254" y2="128" stroke="#495057" stroke-width="4"/>
        <line x1="176" y1="196" x2="254" y2="196" stroke="#495057" stroke-width="4"/>
        <rect x="186" y="96" width="54" height="30" rx="3" fill="#457b9d"/>

        <!-- Car Front Hood (bottom-center!) -->
        <path d="M56 392 L88 332 L268 332 L300 392 Z" fill="#2b59c3" stroke="#183270" stroke-width="3"/>
        <rect x="86" y="340" width="184" height="44" rx="6" fill="#a8dadc"/>
        <rect x="44" y="388" width="268" height="72" rx="16" fill="#2b59c3" stroke="#183270" stroke-width="3"/>
        <!-- Headlights & Grille -->
        <ellipse cx="78" cy="418" rx="20" ry="12" fill="#ffe08a" stroke="#183270" stroke-width="2"/>
        <ellipse cx="278" cy="418" rx="20" ry="12" fill="#ffe08a" stroke="#183270" stroke-width="2"/>
        <rect x="126" y="410" width="104" height="26" rx="6" fill="#1d2d44"/>
        <!-- Tires -->
        <rect x="58" y="454" width="44" height="28" rx="6" fill="#212529"/>
        <rect x="254" y="454" width="44" height="28" rx="6" fill="#212529"/>

        ${svgDoorway('#eef0eb', '#2b2420', '#6c757d')}
      </svg>
    `,
    spots: [
      { id: 'car', label: 'Reindeer Car Kit!', icon: '🦌', x: 45, y: 74, duration: 1.7, renderDecor: () => svgReindeerCarKit(178, 392) },
      { id: 'pegboard', label: 'Tool Garland', icon: '🌿', x: 22, y: 19, duration: 1.45, renderDecor: () => svgGarland(20, 62, 156, 62, false) + svgCandyCanes(88, 114, 0.9) },
      { id: 'workbench', label: 'Bench Tree', icon: '🎄', x: 22, y: 39, duration: 1.55, renderDecor: () => svgTree(88, 154, 0.65) },
      { id: 'shelves', label: 'Shelf Lights', icon: '✨', x: 54, y: 24, duration: 1.45, renderDecor: () => svgStringLights(174, 72, 256, 72) + svgGiftsCluster(215, 184, 0.82) },
      { id: 'hoodgifts', label: 'Hood Wreath', icon: '🎀', x: 82, y: 78, duration: 1.5, renderDecor: () => svgWreath(334, 424, 0.95) + svgGiftsCluster(334, 470, 0.78) },
    ],
  },

  // 7. ADAM'S CLOSET (Featuring spare pink paisley shirts!)
  {
    id: 'closet',
    name: 'Adam’s Closet',
    emoji: '👔',
    renderBaseSVG: () => `
      <svg viewBox="0 0 400 540" preserveAspectRatio="none">
        <!-- Warm cedar closet interior -->
        <rect width="400" height="280" fill="#edd9c0"/>
        <rect x="0" y="280" width="400" height="260" fill="#c9a882"/>
        <!-- Closet rod & top shelf -->
        <rect x="14" y="96" width="244" height="12" rx="3" fill="#fffaf0" stroke="#8d7358" stroke-width="2"/>
        <line x1="18" y1="128" x2="254" y2="128" stroke="#6c757d" stroke-width="6"/>

        <!-- Hanging Shirts (including his signature Pink Paisley shirt!) -->
        <rect x="30" y="136" width="38" height="114" rx="8" fill="#f7a8c4" stroke="#7a3e58" stroke-width="2"/>
        <circle cx="44" cy="164" r="4" fill="#1d2d50"/><circle cx="56" cy="186" r="4" fill="#1d2d50"/><circle cx="44" cy="214" r="4" fill="#1d2d50"/>
        <rect x="76" y="136" width="38" height="114" rx="8" fill="#457b9d" stroke="#1d3557" stroke-width="2"/>
        <rect x="122" y="136" width="38" height="114" rx="8" fill="#f7a8c4" stroke="#7a3e58" stroke-width="2"/>
        <circle cx="136" cy="166" r="4" fill="#1d2d50"/><circle cx="148" cy="198" r="4" fill="#1d2d50"/>
        <rect x="168" y="136" width="42" height="122" rx="8" fill="#2b2d42" stroke="#111" stroke-width="2"/>
        <rect x="216" y="136" width="34" height="106" rx="8" fill="#a8dadc" stroke="#457b9d" stroke-width="2"/>

        <!-- Shoe Rack (bottom-left) -->
        <rect x="24" y="346" width="166" height="118" rx="6" fill="#8b5a2b" stroke="#4a2e19" stroke-width="3"/>
        <line x1="24" y1="386" x2="190" y2="386" stroke="#4a2e19" stroke-width="4"/>
        <line x1="24" y1="426" x2="190" y2="426" stroke="#4a2e19" stroke-width="4"/>
        <!-- Shoes -->
        <rect x="40" y="366" width="34" height="16" rx="6" fill="#343a40"/>
        <rect x="86" y="366" width="34" height="16" rx="6" fill="#6b4226"/>
        <rect x="134" y="366" width="34" height="16" rx="6" fill="#343a40"/>

        <!-- Laundry Hamper (bottom-right) -->
        <path d="M242 350 L348 350 L338 468 L252 468 Z" fill="#d8c3a5" stroke="#8e7355" stroke-width="3"/>
        <line x1="250" y1="388" x2="340" y2="388" stroke="#b09677" stroke-width="3"/>
        <line x1="252" y1="428" x2="338" y2="428" stroke="#b09677" stroke-width="3"/>

        ${svgDoorway()}
      </svg>
    `,
    spots: [
      { id: 'topshelf', label: 'Top Shelf Lights', icon: '✨', x: 34, y: 17, duration: 1.5, renderDecor: () => svgGarland(18, 98, 254, 98, true) },
      { id: 'shirts', label: 'Paisley Tinsel!', icon: '👔', x: 34, y: 37, duration: 1.55, renderDecor: () => svgStringLights(26, 150, 248, 150) + svgWreath(140, 196, 0.82) },
      { id: 'shoerack', label: 'Shoe Tree!', icon: '🎄', x: 27, y: 71, duration: 1.65, renderDecor: () => svgTree(106, 326, 0.72) + svgCandyCanes(54, 412, 0.85) },
      { id: 'hamper', label: 'Hamper Santa', icon: '🎅', x: 74, y: 71, duration: 1.5, renderDecor: () => svgSantaHat(295, 342, 1.05, -6) + svgGiftsCluster(295, 422, 0.88) },
      { id: 'floor', label: 'Secret Presents', icon: '🎁', x: 52, y: 84, duration: 1.45, renderDecor: () => svgGiftsCluster(210, 466, 0.95) },
    ],
  },

  // 8. LAUNDRY / MUDROOM
  {
    id: 'mudroom',
    name: 'Laundry & Mudroom',
    emoji: '🧺',
    renderBaseSVG: () => `
      <svg viewBox="0 0 400 540" preserveAspectRatio="none">
        <!-- Crisp beadboard mudroom walls -->
        <rect width="400" height="280" fill="#eef1ec"/>
        <rect x="0" y="280" width="400" height="260" fill="#b7b7a4"/>

        <!-- Coat hooks & cubbies (top-left) -->
        <rect x="20" y="48" width="228" height="44" rx="4" fill="#fffaf0" stroke="#7f8c8d" stroke-width="2.5"/>
        <line x1="96" y1="48" x2="96" y2="92" stroke="#7f8c8d" stroke-width="2"/>
        <line x1="172" y1="48" x2="172" y2="92" stroke="#7f8c8d" stroke-width="2"/>
        <rect x="20" y="120" width="228" height="16" rx="3" fill="#8b5a2b"/>
        <circle cx="54" cy="128" r="4" fill="#ffd166"/><circle cx="114" cy="128" r="4" fill="#ffd166"/><circle cx="174" cy="128" r="4" fill="#ffd166"/><circle cx="222" cy="128" r="4" fill="#ffd166"/>

        <!-- Washer & Dryer (bottom-left to right) -->
        <rect x="24" y="316" width="118" height="148" rx="10" fill="#ffffff" stroke="#8d99ae" stroke-width="3"/>
        <circle cx="83" cy="396" r="38" fill="#a8dadc" stroke="#6c757d" stroke-width="6"/>
        <rect x="158" y="316" width="118" height="148" rx="10" fill="#ffffff" stroke="#8d99ae" stroke-width="3"/>
        <circle cx="217" cy="396" r="38" fill="#e9ecef" stroke="#6c757d" stroke-width="6"/>

        <!-- Boot bench (right) -->
        <rect x="292" y="388" width="88" height="72" rx="6" fill="#7f5539" stroke="#4a2e19" stroke-width="2.5"/>

        ${svgDoorway()}
      </svg>
    `,
    spots: [
      { id: 'cubbies', label: 'Cubby Garland', icon: '🌿', x: 34, y: 15, duration: 1.5, renderDecor: () => svgGarland(18, 92, 248, 92, true) },
      { id: 'hooks', label: 'Candy Hooks', icon: '🍬', x: 34, y: 28, duration: 1.4, renderDecor: () => svgCandyCanes(64, 152, 0.88) + svgCandyCanes(184, 152, 0.88) },
      { id: 'washer', label: 'Washer Wreath', icon: '🎀', x: 21, y: 73, duration: 1.55, renderDecor: () => svgWreath(83, 396, 1.35) },
      { id: 'dryer', label: 'Dryer Tree!', icon: '🎄', x: 54, y: 58, duration: 1.6, renderDecor: () => svgTree(217, 294, 0.78) },
      { id: 'bench', label: 'Boot Gifts', icon: '🎁', x: 84, y: 74, duration: 1.5, renderDecor: () => svgGiftsCluster(336, 384, 0.9) + svgPoinsettia(336, 442, 0.8) },
    ],
  },

  // 9. BACK PATIO / DECK
  {
    id: 'patio',
    name: 'The Back Patio',
    emoji: '🔥',
    renderBaseSVG: () => `
      <svg viewBox="0 0 400 540" preserveAspectRatio="none">
        <!-- Crisp starry twilight winter sky -->
        <rect width="400" height="280" fill="#1d3557"/>
        <circle cx="48" cy="48" r="3" fill="#fff8ee"/><circle cx="116" cy="36" r="2.5" fill="#ffe08a"/>
        <circle cx="192" cy="58" r="3" fill="#fff8ee"/><circle cx="242" cy="32" r="2" fill="#ffe08a"/>
        <!-- House siding & back door on right -->
        <rect x="252" y="16" width="148" height="264" fill="#d8cbb8" stroke="#8a7a68" stroke-width="2"/>
        <!-- Wood deck railing -->
        <rect x="0" y="188" width="252" height="12" fill="#7f5539"/>
        <rect x="0" y="264" width="252" height="16" fill="#7f5539"/>
        <g fill="#6b4226">
          <rect x="20" y="200" width="10" height="64"/><rect x="64" y="200" width="10" height="64"/>
          <rect x="108" y="200" width="10" height="64"/><rect x="152" y="200" width="10" height="64"/>
          <rect x="196" y="200" width="10" height="64"/><rect x="236" y="200" width="10" height="64"/>
        </g>
        <!-- Deck planks -->
        <rect x="0" y="280" width="400" height="260" fill="#9c6644"/>
        <line x1="0" y1="336" x2="400" y2="336" stroke="#7f4f24" stroke-width="2"/>
        <line x1="0" y1="398" x2="400" y2="398" stroke="#7f4f24" stroke-width="2"/>
        <line x1="0" y1="464" x2="400" y2="464" stroke="#7f4f24" stroke-width="2"/>

        <!-- BBQ Grill (bottom-left!) -->
        <path d="M40 354 Q94 298 148 354 Z" fill="#212529" stroke="#000" stroke-width="2.5"/>
        <rect x="38" y="354" width="112" height="28" rx="4" fill="#343a40"/>
        <rect x="64" y="346" width="60" height="6" rx="3" fill="#adb5bd"/>
        <line x1="56" y1="382" x2="48" y2="454" stroke="#212529" stroke-width="7"/>
        <line x1="132" y1="382" x2="140" y2="454" stroke="#212529" stroke-width="7"/>
        <circle cx="48" cy="456" r="10" fill="#495057"/>
        <circle cx="140" cy="456" r="10" fill="#495057"/>

        <!-- Patio Table (bottom-right) -->
        <ellipse cx="286" cy="404" rx="76" ry="26" fill="#4a5759" stroke="#2f3e46" stroke-width="3"/>
        <rect x="278" y="428" width="16" height="48" fill="#2f3e46"/>
        <ellipse cx="286" cy="476" rx="34" ry="10" fill="#2f3e46"/>

        ${svgDoorway('#fffaf0', '#2b2420', '#5b381e')}
      </svg>
    `,
    spots: [
      { id: 'railing', label: 'Deck Garland', icon: '✨', x: 31, y: 37, duration: 1.55, renderDecor: () => svgGarland(8, 194, 248, 194, false) },
      { id: 'grill', label: 'Santa BBQ Grill!', icon: '🎅', x: 24, y: 63, duration: 1.5, renderDecor: () => svgSantaHat(94, 314, 1.15, -8) + svgWreath(94, 368, 0.72) },
      { id: 'skyline', label: 'Patio Bulbs', icon: '💡', x: 32, y: 17, duration: 1.45, renderDecor: () => svgStringLights(8, 72, 250, 92) + svgStringLights(12, 114, 246, 134) },
      { id: 'table', label: 'Patio Tree', icon: '🎄', x: 72, y: 68, duration: 1.7, renderDecor: () => svgTree(286, 356, 0.85) },
      { id: 'deckgifts', label: 'Porch Gifts', icon: '🎁', x: 52, y: 84, duration: 1.5, renderDecor: () => svgGiftsCluster(206, 464, 0.95) + svgPoinsettia(154, 460, 0.8) },
    ],
  },
];

/**
 * Get room config for any 1-based room index (endless escalation!).
 */
export function getRoomConfig(roomNumber) {
  const idx = (roomNumber - 1) % ROOM_TEMPLATES.length;
  const cycle = Math.floor((roomNumber - 1) / ROOM_TEMPLATES.length);
  const base = ROOM_TEMPLATES[idx];

  const cycleSuffixes = ['', ' (Encore!)', ' (Max Tinsel!)', ' (North Pole Mode!)'];
  const suffix = cycle < cycleSuffixes.length ? cycleSuffixes[cycle] : ` (Lv.${cycle + 1})`;

  // 30 seconds max on Room 1, getting progressively tighter every room (down to 18s)
  const timeLimit = Math.max(18, Math.floor(30 - (roomNumber - 1) * 1.5));

  // Slightly punchier spot durations on higher rooms so tight timers remain skill-beatable
  const durationScale = Math.max(0.76, 1 - (roomNumber - 1) * 0.025);

  return {
    ...base,
    roomNumber,
    cycle,
    timeLimit,
    displayName: `${base.name}${suffix}`,
    spots: base.spots.map(s => ({
      ...s,
      duration: Number((s.duration * durationScale).toFixed(2)),
    })),
  };
}
