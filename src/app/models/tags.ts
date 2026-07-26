export interface Tag {
  id: string;
  label: string;
  isCustom: boolean;
}

/**
 * Seed vocabulary shown on first launch. Kept small and constrained so
 * `averageByTag()` insights stay meaningful (free-text tags fragment data,
 * e.g. "workout" vs "exercise" vs "gym").
 */
export const DEFAULT_TAGS: Tag[] = [
  {id: 'sleep', label: 'Sleep', isCustom: false},
  {id: 'work', label: 'Work', isCustom: false},
  {id: 'social', label: 'Social', isCustom: false},
  {id: 'exercise', label: 'Exercise', isCustom: false},
  {id: 'family', label: 'Family', isCustom: false},
  {id: 'health', label: 'Health', isCustom: false},
  {id: 'weather', label: 'Weather', isCustom: false},
  {id: 'finances', label: 'Finances', isCustom: false},
];

export function allTags(customTags: Tag[] = []): Tag[] {
  return [...DEFAULT_TAGS, ...customTags];
}

export function resolveTagLabel(id: string, customTags: Tag[] = []): string {
  return allTags(customTags).find(tag => tag.id === id)?.label ?? id;
}

export function slugifyTagLabel(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
