export const rs = (n) => (n === null || n === undefined ? '—' : `Rs ${Math.round(n).toLocaleString('en-US')}`);
export const shortId = (id) => `#${String(id || '').slice(-6).toUpperCase()}`;
export const dateTime = (d) =>
  new Date(d).toLocaleString('en-PK', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const PHONE_REGEX = /^03\d{2}-?\d{7}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
