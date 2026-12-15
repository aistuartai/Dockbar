// What the reset buttons put back at a level. Plain functions, so they can be tested.
import { pickLook, type DockbarConfig, type Layer } from "./config.ts";
import { clone, diffLayer } from "./merge.ts";
import { groupOrder } from "./sections.ts";
import type { Scope } from "./storage.ts";

/**
 * What Save writes at a level. An unedited "Reset everything" at Everyone saves an empty layer.
 * Only at Everyone: a reset left pending there must never empty another level.
 */
export function layerToSave(scope: Scope, resetPending: boolean, lower: DockbarConfig, working: DockbarConfig): Layer {
  if (resetPending && scope === "shared") return {};
  return diffLayer(lower, working, scope === "shared");
}

/** The button list back to `base`. The look and saved looks are left alone. */
export function resetButtons(working: DockbarConfig, base: DockbarConfig) {
  working.buttons = groupOrder(clone(base.buttons));
}

/** The look settings back to `base`. Buttons and saved looks (`custom_presets`) are left alone. */
export function resetLooks(working: DockbarConfig, base: DockbarConfig) {
  Object.assign(working, clone(pickLook(base)));
}
