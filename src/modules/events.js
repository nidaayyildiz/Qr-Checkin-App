/**
 * modules/events.js
 * Etkinlik oluşturma, silme, listeleme işlemleri
 */

import { loadData, saveData } from '../utils/storage.js';
import { generateId } from '../utils/id.js';
import { formatDate } from '../utils/time.js';
import { showToast } from '../utils/toast.js';
import { showScreen } from './screen.js';
import { renderAttendeeList, setActiveEvent } from './attendees.js';

export function createEvent(name, date, description) {
  if (!name.trim() || !date) {
    showToast('Etkinlik adı ve tarihi zorunludur!', 'error');
    return false;
  }

  const data = loadData();
  const event = {
    id: generateId('evt'),
    name: name.trim(),
    date,
    description: description.trim(),
    createdAt: new Date().toISOString(),
    attendees: []
  };

  data.events.unshift(event);
  saveData(data);
  showToast(`"${event.name}" oluşturuldu`, 'success');
  renderEventList();
  return true;
}

export function deleteEvent(eventId) {
  const data = loadData();
  data.events = data.events.filter(e => e.id !== eventId);
  saveData(data);
  showToast('Etkinlik silindi', 'default');
  // Eğer silinen etkinlik şu an aktif olan (görüntülenen) etkinlikse, aktifliği temizle
  import('./attendees.js').then(module => {
    if (module.getActiveEventId() === eventId) {
      module.setActiveEvent(null);
    }
  });
  renderEventList();
}

export function selectEvent(eventId) {
  const data = loadData();
  const event = data.events.find(e => e.id === eventId);
  if (!event) return;

  setActiveEvent(eventId);
  renderAttendeeList(eventId);

  document.getElementById('attendee-event-title').textContent = event.name;
  document.getElementById('attendee-event-date').textContent = formatDate(event.date);

  // sekmeyi attendees'e geçir
  showTab('attendees');
}

export function renderEventList() {
  const data = loadData();
  const container = document.getElementById('event-list');
  if (!container) return;

  if (data.events.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">📅</span>
        <p>Henüz etkinlik yok. Yukarıdan ilk etkinliğini oluştur.</p>
      </div>`;
    return;
  }

  container.innerHTML = data.events.map(event => {
    const checkedCount = event.attendees.filter(a => a.checkedIn).length;
    const total = event.attendees.length;
    const pct = total > 0 ? Math.round((checkedCount / total) * 100) : 0;

    return `
      <div class="event-card" data-id="${event.id}">
        <div class="event-card__header">
          <div>
            <h3 class="event-card__name">${escHtml(event.name)}</h3>
            <p class="event-card__date">${formatDate(event.date)}</p>
          </div>
          <button class="btn btn--icon btn--danger" onclick="App.deleteEvent('${event.id}')" title="Sil">✕</button>
        </div>
        ${event.description ? `<p class="event-card__desc">${escHtml(event.description)}</p>` : ''}
        <div class="event-card__stats">
          <span class="stat"><b>${total}</b> katılımcı</span>
          <span class="stat stat--green"><b>${checkedCount}</b> check-in</span>
          <span class="stat">${pct}% katılım</span>
        </div>
        <div class="progress-bar"><div class="progress-bar__fill" style="width:${pct}%"></div></div>
        <button class="btn btn--outline btn--full" onclick="App.selectEvent('${event.id}')">
          Katılımcıları Yönet →
        </button>
      </div>`;
  }).join('');
}

// --- yardımcı ---
function escHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function showTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tabId}`));
}
