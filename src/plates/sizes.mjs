/**
 * Bytes as the edition's pages state them: KB of 1,000 bytes, one decimal below 10,000 bytes (rounded in whole
 * tenths so that a half rounds up whatever the binary fraction) and the nearest whole KB from 10,000 bytes.
 * @param {number} bytes
 */
export function kbText(bytes) {
  if (bytes >= 10000) return String(Math.round(bytes / 1000));
  const tenths = Math.round(bytes / 100);
  return tenths % 10 === 0 ? String(tenths / 10) : `${Math.floor(tenths / 10)}.${tenths % 10}`;
}
