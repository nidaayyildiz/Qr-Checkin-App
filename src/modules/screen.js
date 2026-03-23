/**
 * modules/screen.js
 * Ekranlar (home/organizer/checkin) ve sekmeler arasında geçiş
 */

import { stopCamera } from './checkin.js';
import { renderDashboard } from './dashboard.js';
import { renderEventList } from './events.js';

const SCREENS = ['home', 'organizer', 'checkin'];

export function showScreen(id) {
  // Checkin ekranından çıkıyorsa kamerayı kapat
  if (id !== 'checkin') stopCamera();

  SCREENS.forEach(s => {
    document.getElementById(`screen-${s}`)?.classList.toggle('active', s === id);
  });

  // Ekrana özgü ilk render
  if (id === 'organizer') {
    renderEventList();
    renderDashboard();
  }
}

export function showTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.tab === tabId)
  );
  document.querySelectorAll('.tab-panel').forEach(p =>
    p.classList.toggle('active', p.id === `tab-${tabId}`)
  );

  if (tabId === 'dashboard') renderDashboard();
  if (tabId === 'events') renderEventList();
}
