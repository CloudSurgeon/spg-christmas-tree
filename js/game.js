/**
 * SPG's Secret Christmas — Main Game Loop, Touch Controls & Hubby Stealth AI
 */

import { audio } from './audio.js';
import { getRoomConfig } from './rooms.js';
import { renderSPGRig, renderHubbyRig } from './characters.js';
import {
  HUBBY_APPROACHING,
  HUBBY_FOOLED,
  HUBBY_FAKEOUT,
  HUBBY_STRIKE_1,
  HUBBY_STRIKE_2,
  HUBBY_BUSTED_GENERIC,
  HUBBY_BUSTED_BY_ROOM,
  DISTRACTION_LINES,
  SPG_CASUAL_LINES,
  ROOM_CLEAR_SUBTITLES,
  pickRandom,
} from './dialogue.js';
import { renderScoreCard, shareScore, downloadScoreCard } from './scorecard.js';

const STORAGE_KEY = 'spg_secret_christmas_best_v1';
const RING_RADIUS = 37;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

// ==================== DOM REFERENCES ====================

const els = {
  titleScreen: document.getElementById('title-screen'),
  gameScreen: document.getElementById('game-screen'),
  gameoverScreen: document.getElementById('gameover-screen'),

  btnPlay: document.getElementById('btn-play'),
  btnTitleSound: document.getElementById('btn-title-sound'),
  btnGameSound: document.getElementById('btn-game-sound'),
  titleBestBar: document.getElementById('title-best-bar'),
  bestRoomsVal: document.getElementById('best-rooms-val'),
  bestScoreVal: document.getElementById('best-score-val'),

  hudRoomNum: document.getElementById('hud-room-num'),
  hudRoomName: document.getElementById('hud-room-name'),
  hudScore: document.getElementById('hud-score'),
  hudCombo: document.getElementById('hud-combo'),
  hudStrikes: document.getElementById('hud-strikes'),
  hudSpotsLeft: document.getElementById('hud-spots-left'),
  hudRoomProgress: document.getElementById('hud-room-progress'),
  hubbyRadar: document.getElementById('hubby-radar'),
  radarText: document.getElementById('radar-text'),

  roomStage: document.getElementById('room-stage'),
  roomBgLayer: document.getElementById('room-bg-layer'),
  decorLayer: document.getElementById('decor-layer'),
  spotsLayer: document.getElementById('spots-layer'),
  fxLayer: document.getElementById('fx-layer'),

  hallwayGlow: document.getElementById('hallway-warning-glow'),
  hallwayFootsteps: document.getElementById('hallway-footsteps'),
  hubbyActor: document.getElementById('hubby-actor'),
  hubbySpeech: document.getElementById('hubby-speech'),
  spgActor: document.getElementById('spg-actor'),
  spgSpeech: document.getElementById('spg-speech'),
  dangerVignette: document.getElementById('danger-vignette'),
  bustFlash: document.getElementById('bust-flash'),
  tutorialHint: document.getElementById('tutorial-hint'),

  roomClearBanner: document.getElementById('room-clear-banner'),
  clearTitle: document.getElementById('clear-title'),
  clearSubtitle: document.getElementById('clear-subtitle'),
  clearBonus: document.getElementById('clear-bonus'),
  clearRefill: document.getElementById('clear-refill'),

  poseIndicator: document.getElementById('pose-indicator'),
  poseEmoji: document.getElementById('pose-emoji'),
  poseText: document.getElementById('pose-text'),

  distTv: document.getElementById('dist-tv'),
  distSnacks: document.getElementById('dist-snacks'),
  distThermo: document.getElementById('dist-thermo'),
  countTv: document.getElementById('count-tv'),
  countSnacks: document.getElementById('count-snacks'),
  countThermo: document.getElementById('count-thermo'),

  goHeadline: document.getElementById('go-headline'),
  goHubbyQuote: document.getElementById('go-hubby-quote'),
  scorecardCanvas: document.getElementById('scorecard-canvas'),
  btnShare: document.getElementById('btn-share'),
  btnDownloadCard: document.getElementById('btn-download-card'),
  btnPlayAgain: document.getElementById('btn-play-again'),
  btnBackTitle: document.getElementById('btn-back-title'),
  toast: document.getElementById('toast'),
};

// ==================== GAME STATE ====================

const state = {
  screen: 'title', // 'title' | 'playing' | 'room_clear' | 'strike_pause' | 'gameover'
  roomNumber: 1,
  roomsCleared: 0,
  score: 0,
  combo: 1,
  strikes: 0,
  maxStrikes: 3,

  currentRoom: null,
  spots: [],
  activeSpotId: null,
  activePointerId: null,
  lastReleaseTime: 0,

  // Hubby Stealth AI Director
  // phase: 'away' | 'approaching' | 'imminent' | 'peeking' | 'distracted' | 'caught'
  hubbyPhase: 'away',
  hubbyTimer: 3.5,
  hubbyFootstepTick: 0,
  hubbyWillFakeout: false,
  hubbyDoublePeekLeft: 0,
  hubbyCaughtThisPeek: false,

  // Active distractions
  distractions: { tv: 1, snacks: 1, thermostat: 1 },
  turboTimer: 0, // 2x decorating speed from Fresh Snacks!

  // Timing & animations
  rafId: null,
  lastFrame: 0,
  particleThrottle: 0,
  speechTimers: { hubby: null, spg: null },
  lastRunStats: null,
  best: loadBest(),
};

// ==================== PERSISTENCE ====================

function loadBest() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        rooms: Number(parsed.rooms) || 0,
        score: Number(parsed.score) || 0,
      };
    }
  } catch {
    // ignore storage restrictions
  }
  return { rooms: 0, score: 0 };
}

function saveBest(rooms, score) {
  const isNewBest = rooms > state.best.rooms || (rooms === state.best.rooms && score > state.best.score);
  if (isNewBest) {
    state.best = { rooms, score };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.best));
    } catch {
      // ignore
    }
  }
  return isNewBest;
}

function updateTitleBestUI() {
  if (state.best.rooms > 0 || state.best.score > 0) {
    els.titleBestBar.classList.remove('hidden');
    els.bestRoomsVal.textContent = String(state.best.rooms);
    els.bestScoreVal.textContent = state.best.score.toLocaleString();
  } else {
    els.titleBestBar.classList.add('hidden');
  }
}

// ==================== SCREEN & TOAST HELPERS ====================

function showScreen(name) {
  els.titleScreen.classList.toggle('screen-active', name === 'title');
  els.gameScreen.classList.toggle('screen-active', name === 'game');
  els.gameoverScreen.classList.toggle('screen-active', name === 'gameover');
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.add('hidden');
  }, 2400);
}

function updateSoundButtons() {
  const muted = audio.muted;
  els.btnTitleSound.innerHTML = muted
    ? '<span class="sound-icon">🔇</span> Sound Off'
    : '<span class="sound-icon">🔊</span> Sound On';
  els.btnGameSound.textContent = muted ? '🔇' : '🔊';
}

// ==================== SPEECH BUBBLES & PARTICLES ====================

function showHubbySpeech(text, { angry = false, duration = 2200 } = {}) {
  els.hubbySpeech.textContent = text;
  els.hubbySpeech.classList.toggle('speech-angry', angry);
  els.hubbySpeech.classList.remove('hidden');
  clearTimeout(state.speechTimers.hubby);
  state.speechTimers.hubby = setTimeout(() => {
    els.hubbySpeech.classList.add('hidden');
  }, duration);
}

function hideHubbySpeech() {
  clearTimeout(state.speechTimers.hubby);
  els.hubbySpeech.classList.add('hidden');
}

function showSpgSpeech(text, duration = 1500) {
  const spgLeft = parseFloat(els.spgActor.style.left) || 35;
  const spgTop = parseFloat(els.spgActor.style.top) || 68;
  els.spgSpeech.style.left = `${Math.min(72, Math.max(28, spgLeft))}%`;
  els.spgSpeech.style.top = `${Math.max(18, spgTop - 16)}%`;
  els.spgSpeech.textContent = text;
  els.spgSpeech.classList.remove('hidden');
  clearTimeout(state.speechTimers.spg);
  state.speechTimers.spg = setTimeout(() => {
    els.spgSpeech.classList.add('hidden');
  }, duration);
}

function spawnParticles(xPct, yPct, count = 7, pool = ['✨', '🎄', '⭐', '🔴', '🟡', '❄️']) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'fx-particle';
    el.textContent = pickRandom(pool);
    const angle = Math.random() * Math.PI * 2;
    const dist = 30 + Math.random() * 64;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 18;
    const rot = `${Math.round((Math.random() - 0.5) * 260)}deg`;

    el.style.left = `${xPct}%`;
    el.style.top = `${yPct}%`;
    el.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    el.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    el.style.setProperty('--rot', rot);

    els.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 800);
  }
}

function spawnFloatText(xPct, yPct, text, variant = '') {
  const el = document.createElement('div');
  el.className = `fx-float-text ${variant}`;
  el.textContent = text;
  el.style.left = `${xPct}%`;
  el.style.top = `${yPct}%`;
  els.fxLayer.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

// ==================== HUD UPDATES ====================

function updateHUD() {
  els.hudRoomNum.textContent = `Room ${state.roomNumber}`;
  els.hudRoomName.textContent = state.currentRoom ? state.currentRoom.displayName : '';
  els.hudScore.textContent = state.score.toLocaleString();

  if (state.combo > 1) {
    els.hudCombo.textContent = `x${state.combo}`;
    els.hudCombo.classList.remove('hidden');
  } else {
    els.hudCombo.classList.add('hidden');
  }

  // Strikes pips
  const pips = els.hudStrikes.querySelectorAll('.strike-pip');
  pips.forEach((pip, idx) => {
    const used = idx < state.strikes;
    pip.classList.toggle('strike-used', used);
  });

  // Room progress
  const total = state.spots.length || 1;
  const done = state.spots.filter(s => s.done).length;
  els.hudSpotsLeft.textContent = `${done} / ${total} Decorated`;
  els.hudRoomProgress.style.width = `${(done / total) * 100}%`;

  // Distraction counts & button disabled state
  updateDistractionUI();
}

function updateDistractionUI() {
  const inPlay = state.screen === 'playing';
  const configs = [
    { key: 'tv', btn: els.distTv, countEl: els.countTv },
    { key: 'snacks', btn: els.distSnacks, countEl: els.countSnacks },
    { key: 'thermostat', btn: els.distThermo, countEl: els.countThermo },
  ];

  configs.forEach(({ key, btn, countEl }) => {
    const count = state.distractions[key];
    countEl.textContent = String(count);
    const blockedByPeek = state.hubbyPhase === 'peeking' && key !== 'thermostat';
    btn.disabled = !inPlay || count <= 0 || blockedByPeek;
    btn.classList.toggle('dist-active', key === 'snacks' && state.turboTimer > 0);
  });
}

function setPoseUI() {
  const isDecorating = Boolean(state.activeSpotId) && state.screen === 'playing';
  const isPeekingSafe = state.hubbyPhase === 'peeking' && !isDecorating && state.screen === 'playing';

  els.spgActor.classList.remove('spg-casual', 'spg-decorating', 'spg-caught', 'spg-whistling');

  if (state.screen === 'strike_pause' || state.screen === 'gameover') {
    els.spgActor.classList.add('spg-caught');
    els.poseIndicator.className = 'pose-indicator pose-decorating';
    els.poseEmoji.textContent = '😱';
    els.poseText.textContent = 'BUSTED!!';
    return;
  }

  if (isDecorating) {
    els.spgActor.classList.add('spg-decorating');
    if (state.turboTimer > 0) {
      els.poseIndicator.className = 'pose-indicator pose-turbo';
      els.poseEmoji.textContent = '⚡';
      els.poseText.textContent = '2x TURBO DECORATING!';
    } else {
      els.poseIndicator.className = 'pose-indicator pose-decorating';
      els.poseEmoji.textContent = '🎄';
      els.poseText.textContent = 'Decorating! (Release to hide)';
    }
  } else {
    els.spgActor.classList.add('spg-casual');
    if (isPeekingSafe) {
      els.spgActor.classList.add('spg-whistling');
      els.poseIndicator.className = 'pose-indicator';
      els.poseEmoji.textContent = '😗';
      els.poseText.textContent = 'Whistling Innocently… ♪';
    } else if (state.turboTimer > 0) {
      els.poseIndicator.className = 'pose-indicator pose-turbo';
      els.poseEmoji.textContent = '🥨';
      els.poseText.textContent = `Snacks 2x Active (${Math.ceil(state.turboTimer)}s)`;
    } else {
      els.poseIndicator.className = 'pose-indicator';
      els.poseEmoji.textContent = '😇';
      els.poseText.textContent = 'Acting Casual (Safe)';
    }
  }
}

function setHubbyVisuals() {
  const p = state.hubbyPhase;

  // Radar pill
  els.hubbyRadar.className = 'hubby-radar';
  if (p === 'away') {
    els.hubbyRadar.classList.add('radar-safe');
    els.radarText.textContent = 'Coast Clear';
  } else if (p === 'distracted') {
    els.hubbyRadar.classList.add('radar-distracted');
    els.radarText.textContent = `Distracted ${Math.ceil(state.hubbyTimer)}s`;
  } else if (p === 'approaching') {
    els.hubbyRadar.classList.add('radar-approaching');
    els.radarText.textContent = 'Footsteps! 👣';
  } else if (p === 'imminent') {
    els.hubbyRadar.classList.add('radar-imminent');
    els.radarText.textContent = 'ABOUT TO PEEK!';
  } else if (p === 'peeking') {
    els.hubbyRadar.classList.add('radar-peeking');
    els.radarText.textContent = 'HUBBY LOOKING! 👀';
  } else if (p === 'caught') {
    els.hubbyRadar.classList.add('radar-peeking');
    els.radarText.textContent = 'CAUGHT!! 🚨';
  }

  // Doorway warning glow & footsteps
  els.hallwayGlow.className = 'hallway-warning-glow';
  if (p === 'approaching') {
    els.hallwayGlow.classList.add('warn-amber');
  } else if (p === 'imminent' || p === 'peeking' || p === 'caught') {
    els.hallwayGlow.classList.add('warn-red');
  }

  els.hallwayFootsteps.classList.toggle('active', p === 'approaching' || p === 'imminent');
  els.dangerVignette.classList.toggle('active', p === 'imminent' || p === 'peeking');

  // Hubby bobblehead doorway slide
  els.hubbyActor.className = 'hubby-actor';
  if (p === 'away' || p === 'distracted') {
    els.hubbyActor.classList.add('hubby-hidden');
  } else if (p === 'approaching') {
    els.hubbyActor.classList.add('hubby-hidden');
  } else if (p === 'imminent') {
    els.hubbyActor.classList.add('hubby-lurk');
  } else if (p === 'peeking') {
    els.hubbyActor.classList.add('hubby-peek');
  } else if (p === 'caught') {
    els.hubbyActor.classList.add('hubby-busted');
  }

  audio.setMusicTense(p === 'approaching' || p === 'imminent' || p === 'peeking');
  updateDistractionUI();
}

// ==================== ROOM LOADING & SPOTS ====================

function loadRoom(roomNumber) {
  state.roomNumber = roomNumber;
  state.currentRoom = getRoomConfig(roomNumber);
  state.activeSpotId = null;
  state.activePointerId = null;

  // Render illustrated room SVG background
  els.roomBgLayer.innerHTML = state.currentRoom.renderBaseSVG();

  // Clear decorations layer & create SVG container for completed decorations
  els.decorLayer.innerHTML = '<svg id="decor-svg-canvas" viewBox="0 0 400 540" preserveAspectRatio="none"></svg>';

  // Build interactive decoration spots
  els.spotsLayer.innerHTML = '';
  state.spots = state.currentRoom.spots.map(cfg => ({
    ...cfg,
    progress: 0,
    done: false,
    el: null,
    arcEl: null,
    pillEl: null,
  }));

  state.spots.forEach(spot => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'decor-spot';
    btn.style.left = `${spot.x}%`;
    btn.style.top = `${spot.y}%`;
    btn.dataset.spotId = spot.id;
    btn.setAttribute('aria-label', `Hold to decorate ${spot.label}`);

    btn.innerHTML = `
      <span class="spot-ring-bg"></span>
      <svg class="spot-progress-svg" viewBox="0 0 88 88" aria-hidden="true">
        <circle class="spot-progress-track" cx="44" cy="44" r="${RING_RADIUS}"></circle>
        <circle class="spot-progress-arc" cx="44" cy="44" r="${RING_RADIUS}"
          stroke-dasharray="${RING_CIRCUMFERENCE.toFixed(1)}"
          stroke-dashoffset="${RING_CIRCUMFERENCE.toFixed(1)}"></circle>
      </svg>
      <span class="spot-icon">${spot.icon}</span>
      <span class="spot-label">${spot.label}</span>
      <span class="spot-thumb-pill">0%</span>
    `;

    btn.addEventListener('pointerdown', (e) => onSpotPointerDown(e, spot));
    btn.addEventListener('contextmenu', (e) => e.preventDefault());

    spot.el = btn;
    spot.arcEl = btn.querySelector('.spot-progress-arc');
    spot.pillEl = btn.querySelector('.spot-thumb-pill');
    els.spotsLayer.appendChild(btn);
  });

  // Reset SPG to a cozy starting spot away from the doorway
  moveSPGTo(26, 72);

  // Show gentle tutorial tip on Room 1 until player finishes first spot
  els.tutorialHint.classList.toggle('hidden', roomNumber !== 1);

  // Give player a fair initial breather before Hubby's first check
  state.hubbyPhase = 'away';
  state.hubbyTimer = roomNumber === 1 ? 3.2 : Math.max(1.8, 3.0 - roomNumber * 0.14);
  state.hubbyWillFakeout = false;
  state.hubbyDoublePeekLeft = 0;
  state.hubbyCaughtThisPeek = false;
  hideHubbySpeech();

  setHubbyVisuals();
  setPoseUI();
  updateHUD();
}

function moveSPGTo(spotX, spotY) {
  // Position SPG cleanly right beside the decoration spot without blocking doorway
  const targetX = spotX > 52 ? Math.max(16, spotX - 18) : Math.min(72, spotX + 18);
  const targetY = Math.min(82, Math.max(42, spotY + 9));
  els.spgActor.style.left = `${targetX}%`;
  els.spgActor.style.top = `${targetY}%`;
}

// ==================== TOUCH / POINTER CONTROLS ====================

function onSpotPointerDown(e, spot) {
  if (state.screen !== 'playing' || spot.done) return;
  e.preventDefault();
  audio.unlock();

  state.activeSpotId = spot.id;
  state.activePointerId = e.pointerId;
  spot.el.classList.add('active');
  moveSPGTo(spot.x, spot.y);
  setPoseUI();

  // If player taps/holds WHILE Hubby is ALREADY peeking in -> BUSTED immediately!
  if (state.hubbyPhase === 'peeking' && !state.hubbyCaughtThisPeek) {
    triggerCaught();
  }
}

function releaseDecorating(pointerId = null) {
  if (pointerId !== null && state.activePointerId !== null && pointerId !== state.activePointerId) {
    return;
  }
  if (!state.activeSpotId) return;

  const spot = state.spots.find(s => s.id === state.activeSpotId);
  if (spot && spot.el) {
    spot.el.classList.remove('active');
  }
  state.activeSpotId = null;
  state.activePointerId = null;
  state.lastReleaseTime = performance.now();
  setPoseUI();
}

// Release ANYWHERE on window/blur/cancel immediately triggers Act Casual (super forgiving on mobile!)
window.addEventListener('pointerup', (e) => releaseDecorating(e.pointerId));
window.addEventListener('pointercancel', (e) => releaseDecorating(e.pointerId));
window.addEventListener('blur', () => releaseDecorating());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) releaseDecorating();
});

// ==================== HUBBY STEALTH AI DIRECTOR ====================

function scheduleNextAwayDuration() {
  // Escalates smoothly with room number, always keeping fun rhythm
  const difficulty = Math.min(state.roomNumber - 1, 12);
  const minT = Math.max(1.45, 3.1 - difficulty * 0.14);
  const maxT = Math.max(2.6, 5.2 - difficulty * 0.22);
  return minT + Math.random() * (maxT - minT);
}

function updateHubbyAI(dt) {
  state.hubbyTimer -= dt;

  if (state.hubbyPhase === 'distracted') {
    els.radarText.textContent = `Distracted ${Math.max(1, Math.ceil(state.hubbyTimer))}s`;
    if (state.hubbyTimer <= 0) {
      state.hubbyPhase = 'away';
      state.hubbyTimer = scheduleNextAwayDuration() * 0.7;
      setHubbyVisuals();
    }
    return;
  }

  if (state.hubbyPhase === 'away') {
    if (state.hubbyTimer <= 0) {
      // Hubby begins approaching down the hallway!
      const difficulty = Math.min(state.roomNumber - 1, 12);
      state.hubbyPhase = 'approaching';
      state.hubbyTimer = Math.max(0.85, 1.38 - difficulty * 0.042);
      state.hubbyFootstepTick = 0;
      state.hubbyWillFakeout = state.roomNumber >= 3 && Math.random() < 0.2;
      state.hubbyDoublePeekLeft = state.roomNumber >= 4 && Math.random() < 0.22 ? 1 : 0;
      audio.playFootstep();
      if (Math.random() < 0.75) {
        showHubbySpeech(pickRandom(HUBBY_APPROACHING), { duration: 1500 });
      }
      setHubbyVisuals();
    }
    return;
  }

  if (state.hubbyPhase === 'approaching') {
    state.hubbyFootstepTick += dt;
    if (state.hubbyFootstepTick >= 0.42) {
      state.hubbyFootstepTick = 0;
      audio.playFootstep();
    }

    if (state.hubbyTimer <= 0) {
      // Mischievous fakeout! Turns back before peeking
      if (state.hubbyWillFakeout) {
        state.hubbyWillFakeout = false;
        showHubbySpeech(pickRandom(HUBBY_FAKEOUT), { duration: 1600 });
        state.hubbyPhase = 'away';
        state.hubbyTimer = scheduleNextAwayDuration() * 0.65;
        setHubbyVisuals();
        return;
      }

      // Imminent! Door rattles & Hubby lurks at threshold — clear reaction window!
      const difficulty = Math.min(state.roomNumber - 1, 12);
      state.hubbyPhase = 'imminent';
      // Floor at 0.62s so mobile thumb release is ALWAYS 100% fair!
      state.hubbyTimer = Math.max(0.62, 0.92 - difficulty * 0.024);
      audio.playDoorCreak();
      setHubbyVisuals();
    }
    return;
  }

  if (state.hubbyPhase === 'imminent') {
    if (state.hubbyTimer <= 0) {
      // DOOR OPENS — HUBBY PEEKS IN!
      state.hubbyPhase = 'peeking';
      state.hubbyCaughtThisPeek = false;
      state.hubbyTimer = 1.45 + Math.random() * 0.7;
      audio.playDoorOpen();
      setHubbyVisuals();
      setPoseUI();

      // Check if SPG is still holding down a spot!
      if (state.activeSpotId) {
        triggerCaught();
      } else {
        // Survived! Check for clutch last-second release bonus!
        const msSinceRelease = performance.now() - state.lastReleaseTime;
        if (msSinceRelease > 0 && msSinceRelease <= 460) {
          state.score += 50;
          audio.playClutchBonus();
          spawnFloatText(50, 42, '+50 SMOOTH! 😎', 'fx-gold');
          updateHUD();
        } else {
          audio.playSafeWhistle();
        }
        if (Math.random() < 0.65) {
          showSpgSpeech(pickRandom(SPG_CASUAL_LINES), 1400);
        }
      }
    }
    return;
  }

  if (state.hubbyPhase === 'peeking') {
    // Continuously verify SPG stays casual while he's looking!
    if (state.activeSpotId && !state.hubbyCaughtThisPeek) {
      triggerCaught();
      return;
    }

    if (state.hubbyTimer <= 0) {
      // Fooled him!
      if (state.hubbyDoublePeekLeft > 0) {
        // Quick sneaky double-peek telegraph!
        state.hubbyDoublePeekLeft--;
        showHubbySpeech('“Wait a minute…”', { duration: 900 });
        state.hubbyPhase = 'imminent';
        state.hubbyTimer = 0.78;
        audio.playDoorCreak();
        setHubbyVisuals();
        setPoseUI();
      } else {
        showHubbySpeech(pickRandom(HUBBY_FOOLED), { duration: 1700 });
        state.hubbyPhase = 'away';
        state.hubbyTimer = scheduleNextAwayDuration();
        setHubbyVisuals();
        setPoseUI();
      }
    }
  }
}

// ==================== CAUGHT / STRIKES / GAME OVER ====================

function triggerCaught() {
  state.hubbyCaughtThisPeek = true;
  releaseDecorating();

  state.strikes += 1;
  state.combo = 1;
  state.hubbyPhase = 'caught';
  state.screen = 'strike_pause';

  audio.playCaughtStrike();
  setHubbyVisuals();
  setPoseUI();
  updateHUD();

  // Animate the strike pip
  const pip = els.hudStrikes.querySelector(`.strike-pip[data-idx="${state.strikes - 1}"]`);
  if (pip) {
    pip.classList.add('strike-pop');
    setTimeout(() => pip.classList.remove('strike-pop'), 500);
  }

  // Camera flash + screen shake!
  els.bustFlash.classList.remove('flash-go');
  void els.bustFlash.offsetWidth;
  els.bustFlash.classList.add('flash-go');

  els.roomStage.classList.remove('shake');
  void els.roomStage.offsetWidth;
  els.roomStage.classList.add('shake');

  spawnFloatText(50, 36, `STRIKE ${state.strikes} / ${state.maxStrikes}! 🚨`, 'fx-danger');

  // Escalating Hubby reaction line
  let quote = '';
  if (state.strikes === 1) {
    quote = pickRandom(HUBBY_STRIKE_1);
  } else if (state.strikes === 2) {
    quote = pickRandom(HUBBY_STRIKE_2);
  } else {
    quote = HUBBY_BUSTED_BY_ROOM[state.currentRoom.id] || pickRandom(HUBBY_BUSTED_GENERIC);
  }
  showHubbySpeech(quote, { angry: true, duration: 2400 });

  if (state.strikes >= state.maxStrikes) {
    // GAME OVER after brief comedic freeze-frame!
    audio.stopMusic();
    setTimeout(() => {
      audio.playGameOver();
      enterGameOver(quote);
    }, 1450);
  } else {
    // Forgiving recovery pause, then Hubby walks off grumbling!
    setTimeout(() => {
      if (state.screen !== 'strike_pause') return;
      state.screen = 'playing';
      state.hubbyPhase = 'away';
      state.hubbyTimer = scheduleNextAwayDuration() + 0.9;
      setHubbyVisuals();
      setPoseUI();
    }, 1550);
  }
}

async function enterGameOver(finalQuote) {
  state.screen = 'gameover';
  const isNewBest = saveBest(state.roomsCleared, state.score);

  const stats = {
    roomsCleared: state.roomsCleared,
    score: state.score,
    caughtRoomName: state.currentRoom ? state.currentRoom.displayName : 'Living Room',
    isNewBest,
    bestRooms: state.best.rooms,
    bestScore: state.best.score,
  };
  state.lastRunStats = stats;

  els.goHeadline.textContent = state.roomsCleared >= 5
    ? 'What a Sneaky Holiday Run!'
    : 'Hubby Caught You!';
  els.goHubbyQuote.textContent = finalQuote;

  showScreen('gameover');
  await renderScoreCard(els.scorecardCanvas, stats);
}

// ==================== DECORATING PROGRESS & ROOM CLEAR ====================

function completeSpot(spot) {
  spot.done = true;
  spot.progress = 1;
  spot.el.classList.remove('active');
  spot.el.remove();

  if (state.activeSpotId === spot.id) {
    state.activeSpotId = null;
    state.activePointerId = null;
  }

  // Hide Room 1 tutorial hint after first decoration!
  els.tutorialHint.classList.add('hidden');

  // Inject twinkling Christmas decoration SVG right onto the furniture!
  const svgCanvas = document.getElementById('decor-svg-canvas');
  if (svgCanvas) {
    svgCanvas.insertAdjacentHTML('beforeend', spot.renderDecor());
  }

  // Score + Combo + Burst FX!
  const pts = 100 * state.combo;
  state.score += pts;
  state.combo = Math.min(5, state.combo + 1);

  audio.playSpotComplete();
  spawnParticles(spot.x, spot.y, 12, ['🎄', '✨', '⭐', '🎁', '🔴', '🟡']);
  spawnFloatText(spot.x, Math.max(18, spot.y - 6), `+${pts}! ✨`, 'fx-gold');

  setPoseUI();
  updateHUD();

  // Check if entire room is decked out!
  if (state.spots.every(s => s.done)) {
    triggerRoomClear();
  }
}

function triggerRoomClear() {
  state.screen = 'room_clear';
  releaseDecorating();
  state.roomsCleared += 1;

  const bonus = 250 + state.roomsCleared * 50;
  state.score += bonus;

  // Restock +1 distraction every 2 rooms cleared!
  let refilledName = '';
  if (state.roomsCleared % 2 === 0) {
    const keys = ['tv', 'snacks', 'thermostat'];
    // Pick the distraction with the lowest stock
    keys.sort((a, b) => state.distractions[a] - state.distractions[b]);
    const pick = keys[0];
    state.distractions[pick] = Math.min(3, state.distractions[pick] + 1);
    const labels = { tv: '🏈 Game On!', snacks: '🥨 Fresh Snacks!', thermostat: '🌡️ Thermostat!' };
    refilledName = labels[pick];
  }

  audio.playRoomClear();
  spawnParticles(50, 45, 22, ['🎄', '❄️', '✨', '⭐', '🎁', '🔔']);
  updateHUD();

  els.clearTitle.textContent = `${state.currentRoom.name} Decked!`;
  els.clearSubtitle.textContent = pickRandom(ROOM_CLEAR_SUBTITLES);
  els.clearBonus.textContent = `+${bonus} Room Bonus`;
  if (refilledName) {
    els.clearRefill.textContent = `+1 Restocked: ${refilledName}`;
    els.clearRefill.classList.remove('hidden');
  } else {
    els.clearRefill.classList.add('hidden');
  }

  els.roomClearBanner.classList.remove('hidden');

  setTimeout(() => {
    els.roomClearBanner.classList.add('hidden');
    if (state.screen !== 'room_clear') return;
    state.screen = 'playing';
    loadRoom(state.roomNumber + 1);
  }, 1950);
}

// ==================== HUBBY DISTRACTIONS ====================

function useDistraction(type) {
  if (state.screen !== 'playing') return;
  if (state.distractions[type] <= 0) return;
  if (state.hubbyPhase === 'peeking' && type !== 'thermostat') return;

  audio.unlock();
  state.distractions[type] -= 1;
  audio.playDistraction(type);

  const durations = { tv: 7.0, snacks: 6.0, thermostat: 5.5 };
  state.hubbyPhase = 'distracted';
  state.hubbyTimer = Math.max(state.hubbyTimer, durations[type]);
  state.hubbyWillFakeout = false;
  state.hubbyDoublePeekLeft = 0;

  if (type === 'snacks') {
    state.turboTimer = 6.5;
    spawnFloatText(50, 52, '🥨 2x TURBO TINSEL!', 'fx-gold');
  } else if (type === 'tv') {
    spawnFloatText(50, 52, '🏈 HUBBY DISTRACTED! +7s', 'fx-gold');
  } else {
    spawnFloatText(50, 52, '🌡️ THERMOSTAT PANIC! +5.5s', 'fx-gold');
  }

  showHubbySpeech(pickRandom(DISTRACTION_LINES[type]), { duration: 2200 });
  spawnParticles(78, 28, 10, ['💨', '✨', type === 'tv' ? '🏈' : type === 'snacks' ? '🥨' : '🌡️']);

  setHubbyVisuals();
  setPoseUI();
  updateHUD();
}

// ==================== MAIN 60FPS GAME LOOP ====================

function tick(now) {
  if (!state.lastFrame) state.lastFrame = now;
  const dt = Math.min(0.08, (now - state.lastFrame) / 1000);
  state.lastFrame = now;

  if (state.screen === 'playing') {
    // Turbo snacks countdown
    if (state.turboTimer > 0) {
      state.turboTimer = Math.max(0, state.turboTimer - dt);
      if (state.turboTimer === 0) {
        setPoseUI();
        updateDistractionUI();
      }
    }

    // Active spot decorating fill
    if (state.activeSpotId) {
      const spot = state.spots.find(s => s.id === state.activeSpotId);
      if (spot && !spot.done) {
        const speedMult = state.turboTimer > 0 ? 1.95 : 1.0;
        spot.progress = Math.min(1, spot.progress + (dt * speedMult) / spot.duration);

        const offset = RING_CIRCUMFERENCE * (1 - spot.progress);
        spot.arcEl.style.strokeDashoffset = offset.toFixed(1);
        spot.pillEl.textContent = `${Math.round(spot.progress * 100)}%`;

        audio.playDecorateTick(spot.progress);

        state.particleThrottle += dt;
        if (state.particleThrottle >= 0.16) {
          state.particleThrottle = 0;
          spawnParticles(spot.x, spot.y, 2, ['✨', '⭐', '🔴', '🟢', '🟡']);
        }

        if (spot.progress >= 1) {
          completeSpot(spot);
        }
      }
    }

    // Update Hubby AI Director (only if still playing after potential room clear)
    if (state.screen === 'playing') {
      updateHubbyAI(dt);
    }
  }

  state.rafId = requestAnimationFrame(tick);
}

// ==================== LIFECYCLE & EVENTS ====================

function startNewGame() {
  audio.unlock();
  audio.playButtonTap();

  state.screen = 'playing';
  state.roomNumber = 1;
  state.roomsCleared = 0;
  state.score = 0;
  state.combo = 1;
  state.strikes = 0;
  state.distractions = { tv: 1, snacks: 1, thermostat: 1 };
  state.turboTimer = 0;
  state.lastReleaseTime = 0;

  els.roomClearBanner.classList.add('hidden');
  showScreen('game');
  loadRoom(1);
  audio.startMusic('safe');
}

function init() {
  // Mount bobblehead character rigs
  els.spgActor.innerHTML = renderSPGRig();
  els.hubbyActor.innerHTML = renderHubbyRig();

  updateTitleBestUI();
  updateSoundButtons();

  // Prevent accidental long-press context menus on stage
  els.roomStage.addEventListener('contextmenu', (e) => e.preventDefault());

  // Button bindings
  els.btnPlay.addEventListener('click', startNewGame);
  els.btnPlayAgain.addEventListener('click', startNewGame);

  els.btnBackTitle.addEventListener('click', () => {
    audio.playButtonTap();
    audio.stopMusic();
    state.screen = 'title';
    updateTitleBestUI();
    showScreen('title');
  });

  const onToggleSound = () => {
    audio.unlock();
    audio.toggleMute();
    updateSoundButtons();
    if (!audio.muted) audio.playButtonTap();
  };
  els.btnTitleSound.addEventListener('click', onToggleSound);
  els.btnGameSound.addEventListener('click', onToggleSound);

  // Distraction buttons
  els.distTv.addEventListener('click', () => useDistraction('tv'));
  els.distSnacks.addEventListener('click', () => useDistraction('snacks'));
  els.distThermo.addEventListener('click', () => useDistraction('thermostat'));

  // Share & Download Score Card
  els.btnShare.addEventListener('click', async () => {
    if (!state.lastRunStats) return;
    audio.playButtonTap();
    const res = await shareScore(els.scorecardCanvas, state.lastRunStats);
    if (res === 'shared') {
      showToast('Score shared! 🎄');
    } else if (res === 'copied') {
      showToast('Score copied to clipboard! 📋');
    } else if (res === 'fallback') {
      downloadScoreCard(els.scorecardCanvas);
      showToast('Score card downloaded! 🖼️');
    }
  });

  els.btnDownloadCard.addEventListener('click', () => {
    audio.playButtonTap();
    downloadScoreCard(els.scorecardCanvas);
    showToast('Score card saved! 🖼️');
  });

  // Start main animation loop
  state.lastFrame = performance.now();
  state.rafId = requestAnimationFrame(tick);
}

init();
