export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function passwordMeetsPolicy(value: string): boolean {
  return value.length >= 8;
}

export function calculateAge(dateOfBirth: Date, now = new Date()): number {
  let age = now.getFullYear() - dateOfBirth.getFullYear();
  const m = now.getMonth() - dateOfBirth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dateOfBirth.getDate())) age--;
  return age;
}

export function isSupportedChildAge(dateOfBirth: Date): boolean {
  const age = calculateAge(dateOfBirth);
  return age >= 2 && age <= 14;
}

export function splitListInput(value: string): string[] {
  return value.split(/[,،]/).map((s) => s.trim()).filter(Boolean).slice(0, 10);
}
