import crypto from 'crypto';
import QRCode from 'qrcode';

function getSecret() {
  return process.env.QR_SECRET || 'udaan_qr_hmac_secret_2026';
}

export function generateQrToken(registrationId, eventId, userId) {
  const payload = `${registrationId}:${eventId}:${userId}`;
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex').slice(0, 16);
  return `UDAAN:${payload}:${sig}`;
}

export function verifyQrToken(token) {
  if (!token || typeof token !== 'string') return { valid: false, reason: 'Empty QR token' };
  const parts = token.trim().split(':');
  if (parts.length !== 5 || parts[0] !== 'UDAAN') {
    return { valid: false, reason: 'Invalid UDAAN QR format' };
  }
  const [, registrationId, eventId, userId, sig] = parts;
  const payload = `${registrationId}:${eventId}:${userId}`;
  const expectedSig = crypto
    .createHmac('sha256', getSecret())
    .update(payload)
    .digest('hex')
    .slice(0, 16);

  if (sig !== expectedSig) {
    return { valid: false, reason: 'QR signature mismatch' };
  }

  return { valid: true, registrationId, eventId, userId };
}

export async function generateQrDataUrl(token) {
  return QRCode.toDataURL(token, {
    width: 320,
    margin: 2,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
}
