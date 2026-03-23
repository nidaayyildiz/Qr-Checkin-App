/**
 * storage.js
 * localStorage veri katmanı — tüm okuma/yazma işlemleri burada
 */

const STORAGE_KEY = 'checkin_app_data';

const EMPTY_STATE = { events: [] };

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(EMPTY_STATE);
  } catch {
    console.warn('[storage] Veri okunamadı, sıfırlanıyor.');
    return structuredClone(EMPTY_STATE);
  }
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('[storage] Veri yazılamadı:', e);
  }
}

export function clearData() {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportJSON() {
  const data = loadData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `checkin-backup-${Date.now()}.json`;
  a.click();
}

export function importJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!data.events || !Array.isArray(data.events)) throw new Error('Geçersiz format');
        saveData(data);
        resolve(data);
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsText(file);
  });
}
