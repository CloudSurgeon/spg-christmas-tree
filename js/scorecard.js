/**
 * Shareable Canvas Score Card Renderer + Mobile Web Share / Clipboard Export
 */

import { getHolidayRank } from './dialogue.js';

const imageCache = {};

function loadImage(src) {
  if (imageCache[src]) return Promise.resolve(imageCache[src]);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache[src] = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function renderScoreCard(canvas, stats) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const [spgImg, hubbyImg] = await Promise.all([
    loadImage('assets/spg-head.png'),
    loadImage('assets/hubby-head.png'),
  ]);

  // Cozy festive evergreen card backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#14452f');
  bg.addColorStop(0.58, '#1a5a3d');
  bg.addColorStop(1, '#0d2e1f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative gold border frame
  ctx.strokeStyle = '#f2b830';
  ctx.lineWidth = 10;
  roundRect(ctx, 20, 20, W - 40, H - 40, 32);
  ctx.stroke();

  // Twinkling festive dots along top border
  const bulbColors = ['#ff4d5a', '#ffd166', '#52d17c', '#56cfe1'];
  for (let i = 0; i < 11; i++) {
    const bx = 76 + i * 57;
    ctx.beginPath();
    ctx.arc(bx, 56, 9, 0, Math.PI * 2);
    ctx.fillStyle = bulbColors[i % bulbColors.length];
    ctx.fill();
  }

  // Header Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe08a';
  ctx.font = '700 24px Fredoka, system-ui, sans-serif';
  ctx.fillText('OPERATION: STEALTH TINSEL', W / 2, 114);

  ctx.fillStyle = '#fffdf8';
  ctx.font = '700 48px Fredoka, system-ui, sans-serif';
  ctx.fillText('SPG’s Secret Christmas', W / 2, 168);

  // Cutout Photo Heads (SPG & Hubby)
  if (spgImg) {
    ctx.save();
    ctx.translate(215, 290);
    ctx.rotate(-0.1);
    const h = 195;
    const w = (spgImg.width / spgImg.height) * h;
    ctx.drawImage(spgImg, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  if (hubbyImg) {
    ctx.save();
    ctx.translate(505, 290);
    ctx.rotate(0.09);
    const h = 195;
    const w = (hubbyImg.width / hubbyImg.height) * h;
    ctx.drawImage(hubbyImg, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  // Center festive badge
  ctx.font = '48px system-ui, sans-serif';
  ctx.fillText('🎄', W / 2, 305);

  // Cream stats ticket card
  ctx.fillStyle = '#fff8ee';
  roundRect(ctx, 56, 405, W - 112, 330, 26);
  ctx.fill();

  // Holiday Rank Banner
  const rank = getHolidayRank(stats.roomsCleared);
  ctx.fillStyle = '#c82333';
  roundRect(ctx, 110, 428, W - 220, 56, 28);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px Fredoka, system-ui, sans-serif';
  ctx.fillText(`${rank.emoji} ${rank.title}`, W / 2, 466);

  // Big Stats Grid (Rooms Decorated + Total Score)
  ctx.fillStyle = '#14452f';
  ctx.font = '700 72px Fredoka, system-ui, sans-serif';
  ctx.fillText(String(stats.roomsCleared), 215, 568);
  ctx.fillText(stats.score.toLocaleString(), 505, 568);

  ctx.fillStyle = '#5c4638';
  ctx.font = '800 22px Nunito, system-ui, sans-serif';
  ctx.fillText(stats.roomsCleared === 1 ? 'ROOM DECKED' : 'ROOMS DECKED', 215, 602);
  ctx.fillText('FESTIVE POINTS', 505, 602);

  // Divider line
  ctx.strokeStyle = 'rgba(91, 56, 30, 0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2, 506);
  ctx.lineTo(W / 2, 610);
  ctx.stroke();

  // Room streak emoji strip
  const trees = '🎄'.repeat(Math.min(stats.roomsCleared, 10));
  const extra = stats.roomsCleared > 10 ? ` +${stats.roomsCleared - 10}` : '';
  ctx.fillStyle = '#241914';
  ctx.font = '700 28px system-ui, sans-serif';
  ctx.fillText(`${trees}${extra}🚨`, W / 2, 662);

  // Caught room + New Best line
  ctx.fillStyle = '#8e1420';
  ctx.font = '800 21px Nunito, system-ui, sans-serif';
  const endReason = stats.timedOut
    ? `Out of time in: ${stats.caughtRoomName}`
    : `Caught by Adam in: ${stats.caughtRoomName}`;
  ctx.fillText(endReason, W / 2, 706);

  if (stats.isNewBest) {
    ctx.fillStyle = '#f2b830';
    roundRect(ctx, W / 2 - 148, 756, 296, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#241914';
    ctx.font = '700 21px Fredoka, system-ui, sans-serif';
    ctx.fillText('🏆 NEW PERSONAL BEST!', W / 2, 782);
  } else {
    ctx.fillStyle = '#ffe08a';
    ctx.font = '700 22px Nunito, system-ui, sans-serif';
    ctx.fillText(`Personal Best: ${stats.bestRooms} Rooms • ${stats.bestScore.toLocaleString()} pts`, W / 2, 782);
  }

  // Footer play URL
  ctx.fillStyle = 'rgba(255, 248, 238, 0.72)';
  ctx.font = '700 19px Nunito, system-ui, sans-serif';
  ctx.fillText('cloudsurgeon.github.io/spg-christmas-tree', W / 2, 822);
}

export function buildShareText(stats) {
  const rank = getHolidayRank(stats.roomsCleared);
  const trees = '🎄'.repeat(Math.min(stats.roomsCleared, 12));
  const extra = stats.roomsCleared > 12 ? `+${stats.roomsCleared - 12}` : '';
  const endLine = stats.timedOut
    ? `${trees}${extra}⏱️ Ran out of time in ${stats.caughtRoomName}!`
    : `${trees}${extra}🚨 Caught by Adam in ${stats.caughtRoomName}!`;
  return [
    `🎄 SPG’s Secret Christmas`,
    `${rank.emoji} Rank: ${rank.title}`,
    `🏠 Rooms Decorated: ${stats.roomsCleared} (${stats.score.toLocaleString()} pts)`,
    endLine,
    `Can you beat my sneaky streak? 👉 https://cloudsurgeon.github.io/spg-christmas-tree/`,
  ].join('\n');
}

export async function shareScore(canvas, stats) {
  const text = buildShareText(stats);

  // Prefer native mobile share sheet (with image if supported!)
  if (navigator.share) {
    try {
      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
      if (blob && navigator.canShare) {
        const file = new File([blob], 'spg-secret-christmas-score.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'SPG’s Secret Christmas 🎄',
            text,
            files: [file],
          });
          return 'shared';
        }
      }
      await navigator.share({
        title: 'SPG’s Secret Christmas 🎄',
        text,
      });
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
    }
  }

  // Fallback: Copy share text cleanly to clipboard
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      // fall through
    }
  }
  return 'fallback';
}

export function downloadScoreCard(canvas) {
  const link = document.createElement('a');
  link.download = 'spg-secret-christmas-score.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}
