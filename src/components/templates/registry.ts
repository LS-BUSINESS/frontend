import { noneTemplate } from './none';
import { khmerNewYearTemplate } from './khmer-new-year';
import { christmasTemplate } from './christmas';
import { newYear2027Template } from './new-year-2027';
import type { UiTemplateDefinition, UiTemplateId } from './types';

/**
 * Central registry of all reusable storefront & admin-login UI templates.
 * To add a new seasonal/event template (e.g. Water Festival, Halloween):
 * 1. Create a folder under `components/templates/<event>/index.tsx` exporting a `UiTemplateDefinition`.
 * 2. Add it to `UI_TEMPLATES` below and allow its id in backend `SettingField.Type.UI_TEMPLATE`.
 */
export const UI_TEMPLATES: readonly UiTemplateDefinition[] = [
  noneTemplate,
  khmerNewYearTemplate,
  christmasTemplate,
  newYear2027Template,
];

const BY_ID: Record<string, UiTemplateDefinition> = Object.fromEntries(
  UI_TEMPLATES.map((t) => [t.id, t])
);

export function resolveUiTemplate(id?: string | null): UiTemplateDefinition {
  if (!id) return noneTemplate;
  return BY_ID[id.toLowerCase()] ?? noneTemplate;
}

export type { UiTemplateDefinition, UiTemplateId };
