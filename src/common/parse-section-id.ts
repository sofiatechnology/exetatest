/**
 * Normalize API section_id values ("02", 2, "2") to a positive integer.
 * Returns undefined for empty input; NaN-producing input is left for validators.
 */
export function parseSectionIdInput(value: unknown): number | undefined {
  if (value === '' || value === undefined || value === null) {
    return undefined;
  }
  if (typeof value === 'number') {
    return value;
  }
  const parsed = parseInt(String(value).trim(), 10);
  return Number.isNaN(parsed) ? (value as number) : parsed;
}
