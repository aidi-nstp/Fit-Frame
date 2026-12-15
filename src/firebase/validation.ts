// Constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const MAX_ID_LENGTH = 128;
export const MAX_DISPLAY_NAME_LENGTH = 120;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_DESK_LENGTH = 80;
export const MAX_ORIGINAL_TEXT_LENGTH = 100000;
export const MAX_HEADLINE_LENGTH = 300;
export const MAX_PARAGRAPHS_COUNT = 100;
export const MIN_TARGET_WORDS = 30;
export const MAX_TARGET_WORDS = 20000;
export const MAX_WORD_COUNT = 100000;

export function isValidFirebaseId(id: string): boolean {
  return id.length >= 1 && id.length <= MAX_ID_LENGTH && ID_PATTERN.test(id);
}

export function sanitizeString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function sanitizeParagraphs(paragraphs: string[]): string[] {
  const cleaned = paragraphs
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, MAX_PARAGRAPHS_COUNT);
  return cleaned;
}

export function clampInt(value: number, min: number, max: number): number {
  const rounded = Math.round(Number.isFinite(value) ? value : min);
  return Math.min(max, Math.max(min, rounded));
}
