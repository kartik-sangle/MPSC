export const ALLOWED_PHONES = ['+917350170707', '+918767839834'] as const;

export const ACCESS_RESTRICTED_MESSAGE =
  'Access Restricted: This app is private and only authorized for registered members. / प्रवेश प्रतिबंधित: हे अ‍ॅप खाजगी असून केवळ नोंदणीकृत सदस्यांसाठीच मर्यादित आहे.';

export function isPhoneWhitelisted(normalizedPhone: string): boolean {
  return (ALLOWED_PHONES as readonly string[]).includes(normalizedPhone);
}
