/**
 * app.js
 * Ana giriş noktası.
 * Tüm modülleri birleştirir ve global App nesnesini tanımlar.
 * HTML onclick="App.xyz()" çağrıları buradan karşılanır.
 */

import { showScreen, showTab } from './modules/screen.js';
import { createEvent, deleteEvent, selectEvent, renderEventList } from './modules/events.js';
import { addAttendee, deleteAttendee, downloadQR, downloadAllQRs, viewQR } from './modules/attendees.js';
import { toggleCamera, scanFromFile, processQR } from './modules/checkin.js';
import { renderDashboard } from './modules/dashboard.js';
import { exportJSON, importJSON } from './utils/storage.js';
import { showToast } from './utils/toast.js';

// ── Form yardımcıları ──────────────────────────────

function getVal(id) {
  return document.getElementById(id)?.value?.trim() ?? '';
}

function clearFields(...ids) {
  ids.forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
}

// ── Event form handler ─────────────────────────────

function handleCreateEvent() {
  const name = getVal('evt-name');
  const date = getVal('evt-date');
  const desc = getVal('evt-desc');
  if (createEvent(name, date, desc)) {
    clearFields('evt-name', 'evt-date', 'evt-desc');
  }
}

// ── Attendee form handler ──────────────────────────

function handleAddAttendee() {
  const name = getVal('att-name');
  const email = getVal('att-email');
  if (addAttendee(name, email)) {
    clearFields('att-name', 'att-email');
  }
}

// ── Import handler ─────────────────────────────────

function handleImport(file) {
  if (!file) return;
  importJSON(file)
    .then(() => {
      showToast('Veri içe aktarıldı', 'success');
      renderEventList();
      renderDashboard();
    })
    .catch(() => showToast('Geçersiz yedek dosyası!', 'error'));
}

// ── Global App nesnesi (HTML onclick hedefleri) ────

window.App = {
  // Ekran geçişleri
  showScreen,
  showTab,

  // Etkinlik
  createEvent: handleCreateEvent,
  deleteEvent,
  selectEvent,

  // Katılımcı
  addAttendee: handleAddAttendee,
  deleteAttendee,
  downloadQR,
  downloadAllQRs,
  viewQR,
  closeQRModal: () => {
    const m = document.getElementById('qr-modal');
    if(m) m.classList.remove('active');
  },

  // Check-in
  toggleCamera,
  scanFromFile: (e) => scanFromFile(e.target.files[0]),

  // Veri
  exportJSON,
  importJSON: (e) => handleImport(e.target.files[0]),
};

// ── Enter tuşu desteği ─────────────────────────────

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const active = document.activeElement;
  if (!active) return;

  if (['evt-name', 'evt-date', 'evt-desc'].includes(active.id)) {
    handleCreateEvent();
  }
  if (['att-name', 'att-email'].includes(active.id)) {
    handleAddAttendee();
  }
});

// ── İlk yükleme ────────────────────────────────────

showScreen('home');
