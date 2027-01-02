// Dockbar's own "are you sure?" and "type a name" dialogs, in place of the browser's confirm() and prompt().
// Kiosk apps and app web views can block or ignore the browser's dialogs, which then answer "no" without asking.
// A <dialog> opened with showModal() sits in the top layer, above Home Assistant, the bar and the settings dialog.
import { html, nothing, render } from "lit";

interface AskOptions {
  title: string;
  /** More explanation under the title. Line breaks are kept. */
  detail?: string;
  /** Label of the button that says yes. */
  confirm?: string;
  /** Shows the yes button in the error colour, for something that removes things. */
  danger?: boolean;
  /** Present for a text prompt: the starting text. */
  value?: string;
  maxLength?: number;
}

/** Asks a yes/no question. Resolves true only if the yes button was pressed. */
export function askConfirm(title: string, opts: Omit<AskOptions, "title" | "value" | "maxLength"> = {}): Promise<boolean> {
  return ask({ ...opts, title }).then((answer) => answer !== null);
}

/** Asks for a line of text. Resolves null if cancelled. */
export function askText(title: string, value = "", opts: Pick<AskOptions, "confirm" | "maxLength"> = {}): Promise<string | null> {
  return ask({ ...opts, title, value });
}

function ask(o: AskOptions): Promise<string | null> {
  return new Promise((resolve) => {
    const host = document.createElement("dockbar-dialog");
    const root = host.attachShadow({ mode: "open" });
    if (!sheet) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(STYLES);
    }
    root.adoptedStyleSheets = [sheet];
    const isText = o.value !== undefined;
    let answer: string | null = null;
    /** The press started on the backdrop, so letting go there closes. Selecting text and letting go outside doesn't. */
    let pressedOutside = false;
    const finish = (value: string | null) => {
      answer = value;
      dialog.close();
    };
    render(
      html`<dialog
          aria-labelledby="title"
          aria-describedby=${o.detail ? "detail" : nothing}
          @close=${() => {
            host.remove();
            resolve(answer);
          }}
          @keydown=${(e: KeyboardEvent) => e.stopPropagation()}
          @pointerdown=${(e: PointerEvent) => (pressedOutside = e.target === dialog)}
          @click=${(e: MouseEvent) => {
            if (e.target === dialog && pressedOutside) finish(null);
          }}
        >
          <form
            @submit=${(e: SubmitEvent) => {
              e.preventDefault();
              finish(isText ? (input?.value ?? "") : "");
            }}
          >
            <h2 id="title">${o.title}</h2>
            ${o.detail ? html`<p id="detail">${o.detail}</p>` : nothing}
            ${isText ? html`<input .value=${o.value!} maxlength=${o.maxLength ?? nothing} aria-labelledby="title" autofocus />` : nothing}
            <div class="buttons">
              <button type="button" @click=${() => finish(null)}>Cancel</button>
              <button type="submit" class=${o.danger ? "yes danger" : "yes"}>${o.confirm ?? "OK"}</button>
            </div>
          </form>
        </dialog>`,
      root,
    );
    document.body.appendChild(host);
    const dialog = root.querySelector("dialog")!;
    const input = root.querySelector("input");
    dialog.showModal();
    input?.select();
  });
}

let sheet: CSSStyleSheet | undefined;

const STYLES = `
  dialog {
    box-sizing: border-box;
    width: min(400px, calc(100vw - 32px));
    padding: 0;
    border: none;
    border-radius: 16px;
    background: var(--card-background-color, #fff);
    color: var(--primary-text-color, #212121);
    font-family: var(--ha-font-family-body, Roboto, sans-serif);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  }
  dialog::backdrop {
    background: rgba(0, 0, 0, 0.5);
  }
  form {
    padding: 20px 24px 16px;
  }
  h2 {
    margin: 0 0 12px;
    font-size: 1.15rem;
    font-weight: 500;
  }
  p {
    margin: 0 0 16px;
    white-space: pre-line;
    color: var(--secondary-text-color, #727272);
    line-height: 1.45;
  }
  input {
    box-sizing: border-box;
    width: 100%;
    margin-bottom: 16px;
    padding: 10px 12px;
    font: inherit;
    color: inherit;
    background: var(--secondary-background-color, #f5f5f5);
    border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.2));
    border-radius: 8px;
  }
  .buttons {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
  button {
    min-height: 40px;
    padding: 0 16px;
    font: inherit;
    font-weight: 500;
    color: var(--primary-color, #03a9f4);
    background: none;
    border: none;
    border-radius: 20px;
    cursor: pointer;
  }
  button.yes {
    color: var(--text-primary-color, #fff);
    background: var(--primary-color, #03a9f4);
  }
  button.danger {
    background: var(--error-color, #db4437);
  }
  button:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--primary-color, #03a9f4);
    outline-offset: 2px;
  }
`;
