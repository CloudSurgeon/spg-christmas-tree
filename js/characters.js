/**
 * Animated Cutout Bobblehead Character Rigs (SPG & Hubby)
 * Uses real cutout head PNGs mounted onto illustrated festive SVG bodies!
 */

export function renderSPGRig() {
  return `
    <div class="spg-rig">
      <div class="spg-halo" aria-hidden="true"></div>
      <div class="spg-whistle" aria-hidden="true">♪ ♫</div>

      <div class="spg-head-wrap">
        <img src="assets/spg-head.png" alt="Sweetypie Gorgeous" class="spg-head-img" draggable="false" />
      </div>

      <svg class="spg-body-svg" viewBox="0 0 110 112" aria-hidden="true">
        <!-- Legs & cozy festive boots -->
        <rect x="35" y="76" width="14" height="24" rx="6" fill="#22384f"/>
        <rect x="61" y="76" width="14" height="24" rx="6" fill="#22384f"/>
        <!-- Red winter boots with white fur trim -->
        <rect x="31" y="93" width="20" height="14" rx="6" fill="#8b1e24"/>
        <rect x="59" y="93" width="20" height="14" rx="6" fill="#8b1e24"/>
        <rect x="32" y="90" width="18" height="6" rx="3" fill="#fff8ee"/>
        <rect x="60" y="90" width="18" height="6" rx="3" fill="#fff8ee"/>

        <!-- Cozy Nordic Christmas Sweater Torso -->
        <path d="M26 28 Q55 18 84 28 L88 78 Q55 86 22 78 Z" fill="#c82333" stroke="#7d111c" stroke-width="2.5"/>
        <!-- White collar & hem -->
        <rect x="36" y="21" width="38" height="9" rx="4.5" fill="#fff8ee"/>
        <rect x="23" y="71" width="64" height="8" rx="4" fill="#14452f"/>
        <!-- Sweater festive stripe & mini tree emblem -->
        <path d="M25 46 L85 46" stroke="#fff8ee" stroke-width="4" stroke-dasharray="6 5"/>
        <polygon points="55,34 45,56 65,56" fill="#1f6644"/>
        <rect x="52.5" y="56" width="5" height="6" fill="#f2b830"/>
        <circle cx="55" cy="34" r="3.2" fill="#ffd166"/>
        <circle cx="51" cy="48" r="2.2" fill="#ffd166"/>
        <circle cx="59" cy="51" r="2.2" fill="#fff8ee"/>

        <!-- CASUAL POSE: Hands tucked innocently behind back + sneaky hidden tinsel peeking out! -->
        <g class="props-casual">
          <path d="M27 36 Q14 52 24 68" fill="none" stroke="#c82333" stroke-width="11" stroke-linecap="round"/>
          <path d="M83 36 Q96 52 86 68" fill="none" stroke="#c82333" stroke-width="11" stroke-linecap="round"/>
          <!-- Tiny cheeky tinsel strand peeking out from behind her hip -->
          <path d="M85 64 Q102 60 104 74" fill="none" stroke="#f2b830" stroke-width="4" stroke-dasharray="3 3" stroke-linecap="round"/>
          <circle cx="104" cy="74" r="4" fill="#e63946"/>
        </g>

        <!-- DECORATING POSE: Frantic flailing arms holding tinsel + bright ornament! -->
        <g class="props-decorating">
          <g class="arm-left">
            <path d="M28 36 L7 22" stroke="#c82333" stroke-width="11" stroke-linecap="round"/>
            <circle cx="6" cy="21" r="6.5" fill="#f3c1a2"/>
            <!-- Ornament in left hand -->
            <circle cx="6" cy="11" r="7" fill="#f2b830" stroke="#fff" stroke-width="1.5"/>
          </g>
          <g class="arm-right">
            <path d="M82 36 L103 20" stroke="#c82333" stroke-width="11" stroke-linecap="round"/>
            <circle cx="104" cy="19" r="6.5" fill="#f3c1a2"/>
            <!-- Garland wand in right hand -->
            <path d="M98 14 Q108 4 102 26" fill="none" stroke="#2b9348" stroke-width="5" stroke-linecap="round"/>
            <circle cx="105" cy="10" r="3.5" fill="#e63946"/>
          </g>
        </g>

        <!-- CAUGHT POSE: Hands thrown up & tangled in glowing Christmas lights! -->
        <g class="props-caught">
          <path d="M28 36 L10 14" stroke="#c82333" stroke-width="11" stroke-linecap="round"/>
          <path d="M82 36 L100 14" stroke="#c82333" stroke-width="11" stroke-linecap="round"/>
          <circle cx="9" cy="12" r="6" fill="#f3c1a2"/>
          <circle cx="101" cy="12" r="6" fill="#f3c1a2"/>
          <!-- Tangled wire & glowing bulbs across her sweater -->
          <path d="M12 16 Q55 44 98 16 M20 52 Q55 72 90 48" fill="none" stroke="#1b4332" stroke-width="2.5"/>
          <circle cx="32" cy="30" r="4.5" fill="#ff4d5a" class="twinkle-a"/>
          <circle cx="55" cy="35" r="4.5" fill="#ffd166" class="twinkle-b"/>
          <circle cx="78" cy="30" r="4.5" fill="#52d17c" class="twinkle-a"/>
          <circle cx="42" cy="58" r="4.5" fill="#ffd166" class="twinkle-b"/>
          <circle cx="70" cy="56" r="4.5" fill="#ff4d5a" class="twinkle-a"/>
        </g>
      </svg>
    </div>
  `;
}

export function renderHubbyRig() {
  return `
    <div class="hubby-rig">
      <div class="hubby-gaze-cone" aria-hidden="true"></div>

      <div class="hubby-head-wrap">
        <img src="assets/hubby-head.png" alt="Hubby" class="hubby-head-img" draggable="false" />
        <!-- Expressive comic suspicious eyebrows overlay when peeking/busted -->
        <svg class="hubby-eyebrows" viewBox="0 0 80 26" aria-hidden="true">
          <path d="M8 10 L33 17" stroke="#241914" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M72 10 L47 17" stroke="#241914" stroke-width="5.5" stroke-linecap="round"/>
        </svg>
      </div>

      <!-- Iconic Pink-and-Navy Paisley Button-Down Shirt matching photo-6.jpg! -->
      <svg class="hubby-body-svg" viewBox="0 0 110 116" aria-hidden="true">
        <defs>
          <pattern id="paisleyShirt" width="22" height="22" patternUnits="userSpaceOnUse">
            <rect width="22" height="22" fill="#f7a8c4"/>
            <!-- Navy paisley swirls -->
            <path d="M5 13 C5 6, 13 4, 14 10 C15 15, 9 18, 5 13 Z" fill="#1d2d50"/>
            <circle cx="10" cy="10" r="2.2" fill="#ffccd5"/>
            <path d="M16 4 C19 3, 21 6, 18 9" fill="none" stroke="#1d2d50" stroke-width="2" stroke-linecap="round"/>
            <circle cx="4" cy="4" r="1.8" fill="#1d2d50"/>
            <circle cx="18" cy="18" r="2" fill="#3a506b"/>
            <circle cx="12" cy="19" r="1.4" fill="#ffffff"/>
          </pattern>
        </defs>

        <!-- Khaki pants -->
        <rect x="33" y="84" width="18" height="28" rx="5" fill="#c7a982"/>
        <rect x="59" y="84" width="18" height="28" rx="5" fill="#c7a982"/>
        <!-- Belt -->
        <rect x="27" y="80" width="56" height="8" rx="3" fill="#4a2e19"/>
        <rect x="50" y="80" width="10" height="8" rx="1.5" fill="#d9b25f"/>

        <!-- Pink & Navy Paisley Shirt Torso -->
        <path d="M24 24 Q55 15 86 24 L89 82 L21 82 Z" fill="url(#paisleyShirt)" stroke="#7a3e58" stroke-width="2.5"/>
        <!-- Button placket & collar -->
        <path d="M38 18 L55 34 L72 18" fill="none" stroke="#fff0f5" stroke-width="4" stroke-linejoin="round"/>
        <line x1="55" y1="32" x2="55" y2="81" stroke="#fff0f5" stroke-width="2.2"/>
        <circle cx="55" cy="44" r="2.2" fill="#ffffff"/>
        <circle cx="55" cy="58" r="2.2" fill="#ffffff"/>
        <circle cx="55" cy="72" r="2.2" fill="#ffffff"/>

        <!-- Arms (leaning on doorframe / hands on hips!) -->
        <path d="M25 32 Q6 52 24 72" fill="none" stroke="url(#paisleyShirt)" stroke-width="13" stroke-linecap="round"/>
        <path d="M25 32 Q6 52 24 72" fill="none" stroke="#7a3e58" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
        <path d="M85 32 Q102 52 86 72" fill="none" stroke="url(#paisleyShirt)" stroke-width="13" stroke-linecap="round"/>
        <circle cx="24" cy="73" r="6" fill="#f0b89e"/>
        <circle cx="86" cy="73" r="6" fill="#f0b89e"/>
      </svg>
    </div>
  `;
}
