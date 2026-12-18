export const MAX_CONTACT_WORDS = 200;
export const MAX_CONTACT_MESSAGE_CHARACTERS = 3000;

export function countWords(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed.split(/\s+/u).length : 0;
}
