// The on-screen diagnostics box (show_diagnostics): what Dockbar and Home Assistant think the screen looks like,
// for screenshots in bug reports. Read-only and click-through, so it never gets in the way of the page.
const BOX_ID = "dockbar-diagnostics";

/** Shows the lines in the box, or removes the box when given null. */
export function showDiagnostics(lines: string[] | null) {
  let box = document.getElementById(BOX_ID);
  if (!lines) {
    box?.remove();
    return;
  }
  if (!box) {
    box = document.createElement("pre");
    box.id = BOX_ID;
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = [
      "position:fixed",
      "z-index:99999",
      "top:calc(env(safe-area-inset-top, 0px) + 8px)",
      "left:50%",
      "transform:translateX(-50%)",
      "max-width:calc(100vw - 16px)",
      "box-sizing:border-box",
      "margin:0",
      "padding:6px 8px",
      "border-radius:6px",
      "font:11px/1.35 ui-monospace,monospace",
      "background:rgba(0,0,0,.82)",
      "color:#7CFC7C",
      "pointer-events:none",
      "white-space:pre-wrap",
    ].join(";");
    document.body.appendChild(box);
  }
  const text = lines.join("\n");
  if (box.textContent !== text) box.textContent = text;
}
