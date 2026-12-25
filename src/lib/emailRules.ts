// Accept any well-formed email, including private, company and university domains.
const FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type EmailCheck = { valid: boolean; reason?: string };

export function validateEmail(raw: string): EmailCheck {
  const email = raw.trim().toLowerCase();
  if (!FORMAT.test(email)) return { valid: false, reason: "أدخل بريدًا إلكترونيًا صحيحًا مثل name@gmail.com" };
  return { valid: true };
}
