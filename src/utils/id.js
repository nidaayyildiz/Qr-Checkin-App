/**
 * id.js
 * Benzersiz ID ve QR değer üretme yardımcıları
 */

export function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function buildQRValue(eventId, attendeeId) {
  return `${eventId}__${attendeeId}`;
}

export function parseQRValue(qrValue) {
  const parts = qrValue.split('__');
  if (parts.length !== 2) return null;
  return { eventId: parts[0], attendeeId: parts[1] };
}
