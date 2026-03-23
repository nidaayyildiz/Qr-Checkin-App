/**
 * modules/dashboard.js
 * Genel istatistikler ve son check-in akışı
 */

import { loadData } from '../utils/storage.js';
import { formatDateTime } from '../utils/time.js';

export function renderDashboard() {
  const data = loadData();

  let totalEvents = data.events.length;
  let totalAttendees = 0;
  let totalCheckedIn = 0;
  const recentCheckins = [];

  for (const event of data.events) {
    totalAttendees += event.attendees.length;
    for (const att of event.attendees) {
      if (att.checkedIn) {
        totalCheckedIn++;
        recentCheckins.push({
          name: att.name,
          eventName: event.name,
          time: att.checkInTime
        });
      }
    }
  }

  const pct = totalAttendees > 0
    ? Math.round((totalCheckedIn / totalAttendees) * 100)
    : 0;

  // Stat kartları
  setText('stat-events', totalEvents);
  setText('stat-attendees', totalAttendees);
  setText('stat-checkins', totalCheckedIn);
  setText('stat-pct', `${pct}%`);

  // Son check-in'ler (en yeni 10)
  recentCheckins.sort((a, b) => new Date(b.time) - new Date(a.time));
  const recent = recentCheckins.slice(0, 10);

  const container = document.getElementById('recent-checkins');
  if (!container) return;

  if (recent.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">📊</span>
        <p>Henüz check-in yok.</p>
      </div>`;
    return;
  }

  container.innerHTML = recent.map(r => `
    <div class="checkin-row">
      <div class="checkin-row__avatar">${r.name.charAt(0).toUpperCase()}</div>
      <div class="checkin-row__info">
        <span class="checkin-row__name">${escHtml(r.name)}</span>
        <span class="checkin-row__event">${escHtml(r.eventName)}</span>
      </div>
      <span class="checkin-row__time">${formatDateTime(r.time)}</span>
    </div>`).join('');
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function escHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
