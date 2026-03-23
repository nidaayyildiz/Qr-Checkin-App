/**
 * modules/attendees.js
 * Katılımcı ekleme, silme, listeleme ve QR üretme/indirme
 */

import { loadData, saveData } from '../utils/storage.js';
import { generateId, buildQRValue } from '../utils/id.js';
import { formatTime } from '../utils/time.js';
import { showToast } from '../utils/toast.js';

let _activeEventId = null;

export function setActiveEvent(eventId) {
  _activeEventId = eventId;
}

export function getActiveEventId() {
  return _activeEventId;
}

export function addAttendee(name, email) {
  if (!_activeEventId) return false;
  if (!name.trim()) { showToast('Ad soyad zorunludur!', 'error'); return false; }

  const data = loadData();
  const event = data.events.find(e => e.id === _activeEventId);
  if (!event) return false;

  // e-posta tekrar kontrolü
  if (email && event.attendees.some(a => a.email === email.trim())) {
    showToast('Bu e-posta zaten kayıtlı!', 'error');
    return false;
  }

  const attendee = {
    id: generateId('att'),
    name: name.trim(),
    email: email.trim(),
    checkedIn: false,
    checkInTime: null
  };
  attendee.qrValue = buildQRValue(event.id, attendee.id);

  event.attendees.push(attendee);
  saveData(data);
  showToast(`${attendee.name} eklendi`, 'success');
  renderAttendeeList(_activeEventId);
  return true;
}

export function deleteAttendee(attendeeId) {
  if (!_activeEventId) return;
  const data = loadData();
  const event = data.events.find(e => e.id === _activeEventId);
  if (!event) return;

  event.attendees = event.attendees.filter(a => a.id !== attendeeId);
  saveData(data);
  showToast('Katılımcı silindi');
  renderAttendeeList(_activeEventId);
}

export function renderAttendeeList(eventId) {
  const data = loadData();
  const event = data.events.find(e => e.id === eventId);
  const container = document.getElementById('attendee-list');
  if (!container || !event) return;

  const summary = document.getElementById('attendee-summary');
  if (summary) {
    const total = event.attendees.length;
    const checked = event.attendees.filter(a => a.checkedIn).length;
    summary.textContent = `${total} katılımcı · ${checked} check-in`;
  }

  if (event.attendees.length === 0) {
    container.innerHTML = `
      <tr><td colspan="6" class="empty-cell">
        <div class="empty-state">
          <span class="empty-icon">👥</span>
          <p>Henüz katılımcı yok. Formu kullanarak ekle.</p>
        </div>
      </td></tr>`;
    return;
  }

  container.innerHTML = event.attendees.map(a => `
    <tr class="${a.checkedIn ? 'row--checked' : ''}">
      <td>${escHtml(a.name)}</td>
      <td class="mono">${escHtml(a.email) || '—'}</td>
      <td><span class="badge badge--green">✓ Hazır</span></td>
      <td>${a.checkedIn
      ? `<span class="badge badge--success">✓ Check-in</span>`
      : `<span class="badge badge--muted">—</span>`}
      </td>
      <td class="mono">${formatTime(a.checkInTime)}</td>
      <td class="actions">
        <button class="btn btn--sm btn--outline" onclick="App.viewQR('${a.id}')">👁 QR Görüntüle</button>
        <button class="btn btn--sm btn--danger" onclick="App.deleteAttendee('${a.id}')">✕</button>
      </td>
    </tr>`).join('');
}

export function downloadQR(attendeeId) {
  const data = loadData();
  let targetAttendee = null;
  let targetEvent = null;

  for (const event of data.events) {
    const att = event.attendees.find(a => a.id === attendeeId);
    if (att) { targetAttendee = att; targetEvent = event; break; }
  }

  if (!targetAttendee) return;

  // Gizli div'de QR üret
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'position:fixed;left:-9999px;top:-9999px;background:white;padding:16px;border-radius:12px;';
  document.body.appendChild(wrapper);

  // eslint-disable-next-line no-undef
  new QRCode(wrapper, {
    text: targetAttendee.qrValue,
    width: 256, height: 256,
    colorDark: '#000000', colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.M
  });

  setTimeout(() => {
    const canvas = wrapper.querySelector('canvas');
    if (!canvas) { document.body.removeChild(wrapper); return; }

    // İsim + etkinlik etiketi ekle
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = 256;
    finalCanvas.height = 310;
    const ctx = finalCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 310);
    ctx.drawImage(canvas, 0, 0);

    ctx.fillStyle = '#111111';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(targetAttendee.name, 128, 276);

    ctx.fillStyle = '#666666';
    ctx.font = '11px sans-serif';
    ctx.fillText(targetEvent.name, 128, 296);

    const a = document.createElement('a');
    a.download = `qr-${targetAttendee.name.replace(/\s+/g, '-').toLowerCase()}.png`;
    a.href = finalCanvas.toDataURL('image/png');
    a.click();

    document.body.removeChild(wrapper);
    showToast(`${targetAttendee.name} için QR indirildi`, 'success');
  }, 300);
}

export function viewQR(attendeeId) {
  const data = loadData();
  let targetAttendee = null;

  for (const event of data.events) {
    const att = event.attendees.find(a => a.id === attendeeId);
    if (att) { targetAttendee = att; break; }
  }

  if (!targetAttendee) return;

  const modal = document.getElementById('qr-modal');
  const modalBody = document.getElementById('qr-modal-body');
  const downloadBtn = document.getElementById('qr-modal-download-btn');
  const title = document.getElementById('qr-modal-title');

  if (!modal || !modalBody || !downloadBtn || !title) return;

  title.textContent = `${targetAttendee.name} - QR Kod`;
  modalBody.innerHTML = ''; // Önceki içeriği temizle

  // eslint-disable-next-line no-undef
  new QRCode(modalBody, {
    text: targetAttendee.qrValue,
    width: 256, height: 256,
    colorDark: '#000000', colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.M
  });

  // İndir butonuna tıklama ataması
  downloadBtn.onclick = () => {
    downloadQR(attendeeId);
  };

  modal.classList.add('active');
}

export function downloadAllQRs() {
  if (!_activeEventId) return;
  const data = loadData();
  const event = data.events.find(e => e.id === _activeEventId);
  if (!event || event.attendees.length === 0) {
    showToast('İndirilecek katılımcı yok!', 'error');
    return;
  }

  event.attendees.forEach((att, i) => {
    setTimeout(() => downloadQR(att.id), i * 400);
  });

  showToast(`${event.attendees.length} QR kodu indiriliyor...`, 'success');
}

// --- yardımcı ---
function escHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
