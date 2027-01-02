// The settings dialog: holds the working copy of the config, previews changes on the bar, and handles saving and the reset buttons.
// The tabs and the form controls live in the files beside it.
import { LitElement, html, nothing } from "lit";
import { type DockbarConfig, type Layer } from "../config.ts";
import { clone, merge } from "../merge.ts";
import { layerToSave, resetButtons, resetLooks } from "../reset.ts";
import { groupOrder } from "../sections.ts";
import { navTargets, type NavTarget } from "../ha.ts";
import { type Scope } from "../storage.ts";
import { SCOPES, getPath, setPath } from "./constants.ts";
import { editorStyles } from "./styles.ts";
import { askConfirm } from "../dialog.ts";
import { renderGeneral } from "./tab-general.ts";
import { yamlFromWorking, renderAdvanced } from "./tab-advanced.ts";
import { renderButtons } from "./tab-buttons.ts";

export interface EditorHost {
  isAdmin: boolean;
  /** Shared config is empty and config.yaml is being used as the base. */
  usingYaml: boolean;
  /** Nothing saved yet: the buttons mirror the viewer's HA sidebar. */
  usingSidebar: boolean;
  /** The Everyone layer as it is when nothing has been saved: config.yaml if there is one, else the sidebar copy. */
  defaultLayer(): Layer;
  lowerFor(scope: Scope): DockbarConfig;
  workingFor(scope: Scope): DockbarConfig;
  preview(scope: Scope, layer: Layer | null): void;
  save(scope: Scope, layer: Layer): Promise<void>;
}

/** The focused element, looking through shadow roots (the bar's Settings button lives in one). */
function deepActiveElement(): HTMLElement | null {
  let el = document.activeElement as HTMLElement | null;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement as HTMLElement;
  return el;
}

const FOCUSABLE = [
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  "a[href]",
  "ha-icon-picker",
  "dockbar-picker",
].join(",");

export class DockbarEditor extends LitElement {
  static properties = {
    scope: { state: true },
    tab: { state: true },
    working: { state: true },
    expanded: { state: true },
    saving: { state: true },
    error: { state: true },
    targets: { state: true },
    importText: { state: true },
    importMsg: { state: true },
    yamlText: { state: true },
    yamlMsg: { state: true },
    dragId: { state: true },
    resetPending: { state: true },
  };

  declare host_: EditorHost;
  declare scope: Scope;
  declare tab: "general" | "buttons" | "advanced";
  declare yamlText: string;
  declare yamlMsg: string;
  declare working: DockbarConfig;
  declare expanded: string | null;
  declare saving: boolean;
  declare error: string;
  declare targets: NavTarget[];
  declare importText: string;
  declare importMsg: string;
  declare dragId: string | null;
  lower!: DockbarConfig;
  private pristine = "";
  /** What had focus when the dialog opened, so closing it puts focus back there. */
  private opener: HTMLElement | null = null;
  /** "Reset everything" was clicked at Everyone and not yet saved: Save clears that level rather than writing a layer. */
  private declare resetPending: boolean;

  constructor() {
    super();
    this.tab = "general";
    this.expanded = null;
    this.saving = false;
    this.error = "";
    this.targets = [];
    this.importText = "";
    this.importMsg = "";
    this.yamlText = "";
    this.yamlMsg = "";
    this.dragId = null;
    this.resetPending = false;
  }

  open(host: EditorHost) {
    this.host_ = host;
    this.loadScope(host.isAdmin ? "shared" : "user");
    navTargets().then((t) => (this.targets = t));
    this.opener = deepActiveElement();
    document.body.appendChild(this);
  }

  firstUpdated() {
    this.renderRoot.querySelector<HTMLElement>(".dialog")?.focus();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    const opener = this.opener;
    this.opener = null;
    if (opener?.isConnected) opener.focus();
  }

  /** Keeps Tab inside the dialog, wrapping from the last control to the first and back. */
  private trapTab(e: KeyboardEvent) {
    const dialog = this.renderRoot.querySelector<HTMLElement>(".dialog");
    const items = [...this.renderRoot.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!dialog || !items.length) return;
    const active = (this.renderRoot as ShadowRoot).activeElement;
    if (e.shiftKey && (active === items[0] || active === dialog)) {
      e.preventDefault();
      items[items.length - 1].focus();
    } else if (!e.shiftKey && active === items[items.length - 1]) {
      e.preventDefault();
      items[0].focus();
    }
  }

  private loadScope(scope: Scope) {
    this.scope = scope;
    this.lower = this.host_.lowerFor(scope);
    this.working = clone(this.host_.workingFor(scope));
    this.working.buttons = groupOrder(this.working.buttons);
    this.pristine = JSON.stringify(this.working);
    // A reset belongs to the level it was clicked at.
    this.resetPending = false;
    this.expanded = null;
    this.error = "";
  }

  /** Unsaved changes, including a reset that would clear the level even if the working copy looks the same. */
  private get dirty() {
    return this.resetPending || JSON.stringify(this.working) !== this.pristine;
  }

  /** A first-run list can be saved as it is, to keep it for everyone. */
  private get canSave() {
    return this.dirty || (this.scope === "shared" && this.host_.usingSidebar);
  }

  layer(): Layer {
    return layerToSave(this.scope, this.resetPending, this.lower, this.working);
  }

  private previewFrame = 0;

  changed() {
    this.resetPending = false;
    this.working = { ...this.working };
    // Sliders and colour pickers fire many times a frame; preview once per frame.
    if (this.previewFrame) return;
    this.previewFrame = requestAnimationFrame(() => {
      this.previewFrame = 0;
      this.host_.preview(this.scope, this.resetPending ? this.host_.defaultLayer() : this.layer());
    });
  }

  /** Drops the live preview, including one still waiting for its frame. */
  private clearPreview() {
    cancelAnimationFrame(this.previewFrame);
    this.previewFrame = 0;
    this.host_.preview(this.scope, null);
  }

  set(path: string, value: unknown) {
    // Clearing a field means "inherit", not "empty".
    if (value === "" || value === undefined) value = clone(getPath(this.lower, path) ?? null) ?? undefined;
    setPath(this.working, path, value);
    this.changed();
  }

  openAdvanced() {
    this.tab = "advanced";
    this.yamlText = yamlFromWorking(this);
    this.yamlMsg = "";
  }

  private async switchScope(scope: Scope) {
    if (scope === this.scope) return;
    if (this.dirty && !(await this.discardOk())) return;
    this.clearPreview();
    this.loadScope(scope);
    if (this.tab === "advanced") this.openAdvanced();
  }

  private async close() {
    if (this.dirty && !(await this.discardOk())) return;
    this.clearPreview();
    this.remove();
  }

  private async save() {
    this.saving = true;
    this.error = "";
    try {
      await this.host_.save(this.scope, this.layer());
      this.clearPreview();
      this.remove();
    } catch (err: any) {
      this.error = err?.message ?? String(err);
    } finally {
      this.saving = false;
    }
  }

  /** What a reset puts back: the level below, or at Everyone what a fresh install shows (or config.yaml). */
  private baseline(): DockbarConfig {
    return this.scope === "shared" ? merge([this.host_.defaultLayer()]) : this.lower;
  }

  private get shared() {
    return this.scope === "shared";
  }

  private get levelName() {
    return SCOPES.find((s) => s.scope === this.scope)!.label;
  }

  private discardOk() {
    return askConfirm("Discard unsaved changes?", { confirm: "Discard", danger: true });
  }

  /** Asks first, then applies the reset to the working copy. Nothing is saved until Save, like any other change. */
  private async confirmReset(title: string, what: string, apply: () => void): Promise<boolean> {
    const detail = `${what}\n\nNothing changes until you click Save.`;
    if (!(await askConfirm(title, { detail, confirm: "Reset", danger: true }))) return false;
    apply();
    this.changed();
    return true;
  }

  private resetButtons() {
    const to = this.shared
      ? "what a fresh install shows (your HA sidebar, with new dashboards added automatically)"
      : "the buttons from the level below";
    this.confirmReset(
      `Reset buttons at "${this.levelName}"?`,
      `Your buttons go back to ${to}. Custom buttons, order, sections, hidden buttons and any colours set on a single button are removed. The look (colours, presets, spacing) and saved looks stay.`,
      () => resetButtons(this.working, this.baseline()),
    );
  }

  private resetLooks() {
    const to = this.shared ? "what a fresh install shows (or your config.yaml, if you use one)" : "the level below";
    this.confirmReset(
      `Reset the look at "${this.levelName}"?`,
      `Background, opacity, blur, button names, current-page marker, hover effect and the every-button, current-page and alert styles go back to ${to}. Your buttons and your saved looks stay.`,
      () => resetLooks(this.working, this.baseline()),
    );
  }

  /** Everything at this level, buttons and look. At Everyone that is a fresh install, cleared when Save is clicked. */
  private async resetEverything() {
    if (!this.shared) {
      this.confirmReset(
        `Reset everything at "${this.levelName}"?`,
        `Every "${this.levelName.toLowerCase()}" change is removed, buttons and look, and you'll see the config from the level below. Saved looks made at this level are removed too. Other levels stay.`,
        () => (this.working = clone(this.lower)),
      );
      return;
    }
    const applied = await this.confirmReset(
      "Reset everything at Everyone?",
      "The buttons and the look go back to what a fresh install shows, and all Everyone settings and saved looks are removed. Just me and This device changes stay.",
      () => {
        this.working = merge([this.host_.defaultLayer()]);
        this.working.buttons = groupOrder(this.working.buttons);
      },
    );
    // Set after changed() clears it. Any later edit saves the edited copy instead of clearing, and previews the same.
    if (applied) this.resetPending = true;
  }

  render() {
    if (!this.working) return nothing;
    const scopeInfo = SCOPES.find((s) => s.scope === this.scope)!;
    return html`
      <div class="scrim" @click=${() => this.close()}></div>
      <div
        class="dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Dockbar settings"
        tabindex="-1"
        @keydown=${(e: KeyboardEvent) => {
          e.stopPropagation();
          if (e.key === "Escape") this.close();
          else if (e.key === "Tab") this.trapTab(e);
        }}
      >
        <header>
          <h2>Dockbar settings</h2>
          <button class="icon" title="Close" aria-label="Close settings" @click=${() => this.close()}>✕</button>
        </header>
        <div class="scopes" role="tablist">
          ${SCOPES.map(
            (s) => html`<button
              role="tab"
              aria-selected=${s.scope === this.scope}
              ?disabled=${s.scope === "shared" && !this.host_.isAdmin}
              title=${s.hint}
              @click=${() => this.switchScope(s.scope)}
            >
              ${s.label}
            </button>`,
          )}
        </div>
        <p class="hint scope-hint">
          ${scopeInfo.hint} ${this.scope !== "shared" ? html`<strong>●</strong> marks a setting changed at this level.` : nothing}
        </p>
        ${this.host_.usingSidebar
          ? html`<p class="banner">
              These buttons are copied from your Home Assistant sidebar, so everyone sees their own until an admin saves under
              <strong>Everyone</strong>. Saving keeps this list for all users.
            </p>`
          : nothing}
        ${this.scope === "shared" && this.host_.usingYaml
          ? html`<p class="banner">
              Currently using <code>www/dockbar/config.yaml</code>. Saving here moves the config into Home Assistant, and the
              YAML file is ignored from then on.
            </p>`
          : nothing}
        <div class="tabs" role="tablist" aria-label="Settings sections">
          <button role="tab" aria-selected=${this.tab === "general"} @click=${() => (this.tab = "general")}>General</button>
          <button role="tab" aria-selected=${this.tab === "buttons"} @click=${() => (this.tab = "buttons")}>
            Buttons (${this.working.buttons.length})
          </button>
          <button role="tab" aria-selected=${this.tab === "advanced"} @click=${() => this.openAdvanced()}>Advanced</button>
        </div>
        <main role="tabpanel">
          ${this.tab === "general" ? renderGeneral(this) : this.tab === "buttons" ? renderButtons(this) : renderAdvanced(this)}
        </main>
        <footer>
          <div class="resets">
            <button class="text danger" @click=${() => this.resetButtons()}>Reset buttons</button>
            <button class="text danger" @click=${() => this.resetLooks()}>Reset look</button>
            ${this.shared && this.host_.usingSidebar
              ? nothing
              : html`<button class="text danger" @click=${() => this.resetEverything()}>Reset everything</button>`}
          </div>
          <span class="error">${this.error}</span>
          <button class="text" @click=${() => this.close()}>Cancel</button>
          <button class="primary" ?disabled=${!this.canSave || this.saving} @click=${() => this.save()}>
            ${this.saving ? "Saving…" : "Save"}
          </button>
        </footer>
      </div>
    `;
  }

  static styles = editorStyles;
}
