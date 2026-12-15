/** The public booking link opens only after this branded host is commissioned. */
export function bookingUrl(): string | null {
  const value = process.env.BOOKING_URL;
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.origin !== "https://randevu.izbutuncul.com" || url.username || url.password) return null;
  return url.href;
}
