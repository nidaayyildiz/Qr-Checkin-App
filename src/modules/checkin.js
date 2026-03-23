/**
 * modules/checkin.js
 * Kamera başlatma, jsQR tarama döngüsü ve check-in doğrulama
 */

import { loadData, saveData } from '../utils/storage.js';
import { parseQRValue } from '../utils/id.js';
import { nowISO, formatTime } from '../utils/time.js';
import { showToast } from '../utils/toast.js';

let stream = null;
let animFrameId = null;
let isProcessing = false;

// ── Kamera ────────────────────────────────────────────

export async function startCamera() {
  const video = document.getElementById('checkin-video');
  const btn = document.getElementById('checkin-camera-btn');

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
    });
    video.srcObject = stream;
    video.play();
    document.getElementById('checkin-video-wrap').classList.add('active');
    btn.textContent = '⛔ Kamerayı Kapat';
    video.addEventListener('playing', () => scanLoop(), { once: true });
  } catch (err) {
    console.error('[checkin] Kamera hatası:', err);
    showToast('Kamera erişimi sağlanamadı. Dosya yüklemeyi deneyin.', 'error');
  }
}

export function stopCamera() {
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null; }

  const video = document.getElementById('checkin-video');
  if (video) { video.srcObject = null; }

  document.getElementById('checkin-video-wrap')?.classList.remove('active');
  const btn = document.getElementById('checkin-camera-btn');
  if (btn) btn.textContent = '📷 Kamera ile Tara';
}

export function toggleCamera() {
  stream ? stopCamera() : startCamera();
}

// ── Tarama Döngüsü ────────────────────────────────────

function scanLoop() {
  if (!stream) return;

  const video = document.getElementById('checkin-video');
  const canvas = document.createElement('canvas');

  const tick = () => {
    if (!stream) return;
    if (video.readyState === video.HAVE_ENOUGH_DATA && !isProcessing) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      // eslint-disable-next-line no-undef
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert'
      });

      if (code) {
        isProcessing = true;
        processQR(code.data);
        return; // döngüyü durdur, processQR içinde yeniden başlatılır
      }
    }
    animFrameId = requestAnimationFrame(tick);
  };

  animFrameId = requestAnimationFrame(tick);
}

// ── QR Doğrulama & Check-in ───────────────────────────

export function processQR(qrValue) {
  const parsed = parseQRValue(qrValue);

  if (!parsed) {
    showCheckInResult('invalid');
    resumeScanAfterDelay();
    return;
  }

  const data = loadData();
  const event = data.events.find(e => e.id === parsed.eventId);
  const attendee = event?.attendees.find(a => a.id === parsed.attendeeId);

  if (!attendee) {
    showCheckInResult('invalid');
    resumeScanAfterDelay();
    return;
  }

  if (attendee.checkedIn) {
    showCheckInResult('duplicate', attendee.name, attendee.checkInTime);
    resumeScanAfterDelay();
    return;
  }

  // ✅ Başarılı check-in
  attendee.checkedIn = true;
  attendee.checkInTime = nowISO();
  saveData(data);

  showCheckInResult('success', attendee.name);
  resumeScanAfterDelay();
}

// ── Dosyadan Tarama ───────────────────────────────────

export function scanFromFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      // eslint-disable-next-line no-undef
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      if (code) processQR(code.data);
      else showCheckInResult('invalid');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// ── Sonuç Ekranı ─────────────────────────────────────

function showCheckInResult(type, name = '', checkInTime = null) {
  const overlay = document.getElementById('checkin-result');
  const icon = document.getElementById('result-icon');
  const title = document.getElementById('result-title');
  const sub = document.getElementById('result-sub');

  overlay.className = `checkin-result checkin-result--${type} checkin-result--visible`;

  const configs = {
    success: {
      icon: '✓',
      title: `Hoş geldin, ${name}!`,
      sub: 'Check-in başarılı'
    },
    duplicate: {
      icon: '⚠',
      title: `${name}`,
      sub: `Zaten check-in oldu — ${formatTime(checkInTime)}`
    },
    invalid: {
      icon: '✕',
      title: 'Geçersiz QR Kodu',
      sub: 'Bu QR bu etkinliğe ait değil'
    }
  };

  const cfg = configs[type] || configs.invalid;
  icon.textContent = cfg.icon;
  title.textContent = cfg.title;
  sub.textContent = cfg.sub;
}

function hideResult() {
  const overlay = document.getElementById('checkin-result');
  if (overlay) overlay.classList.remove('checkin-result--visible');
}

function resumeScanAfterDelay(ms = 3000) {
  setTimeout(() => {
    hideResult();
    isProcessing = false;
    if (stream) scanLoop();
  }, ms);
}
