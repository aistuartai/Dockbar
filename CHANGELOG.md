# Changelog

## Unreleased

A release for phones, tablets and kiosks. The phone settings now have their own section, the bar can use or fill the strip beside a phone's camera, and several touch-screen problems are fixed. New guide: [Phones and tablets](https://github.com/aistuartai/Dockbar/blob/main/docs/phones.md).

Nothing changes on an existing bar until you change a setting, apart from the fixes below.

**Upgrading on a phone or tablet:** after updating, clear the Companion app's cache (Android: Settings → Apps → Home Assistant → Storage → Clear cache, then reopen the app) or refresh the browser, so the new version loads.

**New**
- **Phones and screen edges.** All the phone settings are together in one section on the General tab: where the bar goes on phones, the phone width and bar thickness, camera and system bars, edge offset and **Page ends at the bar** (moved from the Home Assistant section). Set them under **This device** on each phone or tablet.
- **Camera and system bars** (`safe_area`). What the bar does about a camera cutout, status bar or gesture bar on its edge. Most noticeable on a phone turned sideways, where the camera side reports a strip the full height of the screen.
  - **Leave a gap** (`avoid`, the default): the bar starts past the strip, as before.
  - **Fill the gap with the bar** (`fill`): the bar's colour runs to the screen edge, with the buttons still clear of the camera.
  - **Bar at the screen edge** (`ignore`): the bar and its buttons go right to the edge and use the strip. The camera hole can sit over a button.
- **Diagnostics on screen** (`show_diagnostics`, off by default). A small box at the top of the screen shows the screen size, whether the phone layout is in use, where the bar is, and the room kept on each side. Turn it on under **Advanced** at **This device**, and add a screenshot to bug reports. [What each line means](https://github.com/aistuartai/Dockbar/blob/main/docs/phones.md#diagnostics-for-bug-reports).

**Fixes**
- **Turning a phone no longer puts the page under the bar** in the Android Companion app. The app resends the screen's edge sizes every time the phone turns, which overwrote the room Dockbar keeps for the bar, so a side bar covered the dashboard. Dockbar now keeps its room separately and leaves the app's sizes alone on the other edges.
- **Hover effects no longer stick on touch screens.** Brighten, Lift, Grow and Glow only show with a mouse or trackpad, so a tapped button doesn't stay raised or lit.
- **"Are you sure?" questions use Dockbar's own dialog** instead of the browser's. Kiosk apps and the Companion app can block the browser's dialogs, which made a button with **Ask before running** silently do nothing and stopped **Save current look** from asking for a name. Covers button confirms, unsaved changes, the reset buttons and saved looks.
- **Holding a finger on the bar** no longer selects a button's name or opens the phone's long-press menu, so the two-second hold that opens the settings on a kiosk works on iPhone too.
- **Page ends at the bar** keeps Home Assistant's own bottom tabs (Integrations, Devices, Entities, Helpers on a phone) and its + buttons above a bottom bar, instead of under it.
- **Page ends at the bar** is no longer marked experimental.
- **Reset everything at Everyone no longer empties another level.** Clicking it, switching to **Just me** or **This device** without saving, then clicking **Save** there saved an empty layer and removed that level's changes. A reset now only applies at the level it was clicked at, and switching level or closing asks first.

**Docs**
- New [Phones and tablets](https://github.com/aistuartai/Dockbar/blob/main/docs/phones.md) guide: the phone settings, turning the phone sideways, camera cutouts, edge offset, touch screens, the Companion app and diagnostics.

**Tooling**
- The nightly Home Assistant check now tests the stable image as well as beta and dev.
- Every GitHub Action in the workflows is pinned to a commit, with Dependabot keeping them current, so a moved tag can't change what builds a release.
- Vite 8.4 builds the bundle.
- Each release's `dockbar.zip` comes with a build provenance attestation, so you can check it was built by this repository's release workflow from the tagged commit. [How to verify](https://github.com/aistuartai/Dockbar/blob/main/SECURITY.md#verifying-a-release).

## 0.9.0

**New**
- **Fonts.** Choose the bar's font and weight (`font_family`, `font_weight`) in the editor, or in YAML for the bar or a single button.
- **Page ends at the bar** (`reserve_space`, experimental, off by default). On top and bottom bars the page stops at the bar instead of scrolling under it.
- **Edge offset** (`edge_offset`, px) lifts the bar off the screen edge, for phones whose navigation bar covers it.
- **Open the settings from a dashboard.** A button card with the tap action Navigate and path `?dockbar=edit` opens the settings without a reload.
- **Open the settings on a kiosk.** With the Settings button hidden, hold a finger on the bar for two seconds.

**Changes**
- **Three reset buttons** replace Reset and Reset to defaults, at every level, each with a warning: **Reset buttons**, **Reset look** and **Reset everything**. Only Reset everything removes saved looks.
- The README is now a short front page, with the guides in `docs/`.

**Fixes**
- The pinned buttons (settings, menu, header, turn off) no longer hang off narrow side bars or short top and bottom bars. They now have a smaller icon and less padding.

**Tooling**
- A nightly check runs Dockbar in Home Assistant's beta and dev images and fails if the bar doesn't appear.
- The README image scripts live in `scripts/screenshots`, and the reset logic has tests.

## 0.8.0

**Action buttons**
- A button can now do something in Home Assistant when tapped: **Run a Home Assistant action** (any action, with an optional target and data), **Toggle an entity**, or **Open an entity's details**. Pick it under "Does" in the button's settings, or use `action: perform_action`, `toggle` or `more_info` in YAML. A button with a `service` and no `action` is an action button.
- Actions run as the signed-in user, so Home Assistant's own permissions apply, and a failure shows Home Assistant's message at the bottom of the screen.
- **Ask before running** adds a confirmation, for buttons you could press by accident, like a garage door.
- The editor warns when a button is missing its action or entity.
- Entity, action, page and attribute fields are now searchable pickers: type any words (for example "kitchen light") to narrow the list, with friendly names shown, arrow keys and Enter to choose, and Escape to close just the list. You can still type something that isn't in the list. Target entities are added one at a time as chips.
- **Icon colour when on.** A button with an entity can change its icon colour while the entity is on, open, unlocked, playing or otherwise active, so a toggle button shows at a glance whether the light is on. Set it under Live value in the editor, or with `on_icon_color` in YAML.
- **Show the value on the button** can be switched off for a button with an entity, so a toggle shows just its icon (with the on colour) and not "On" or "Off" written under the name. Screen readers still hear the value.
- Toggle picks the right action for each kind of entity: locks lock or unlock, covers open or close, scenes and scripts run, buttons are pressed, everything else toggles.

**Fixes**
- Shadows on the bar's buttons are no longer cut off at the sides. The Soft preset (and 3D and glow shadows) were clipped at the edge of the buttons because the row of buttons scrolls; it now clips at the edge of the bar. The Soft shadow also scales with the bar's padding, so it fits in the room it has.
- With "Add new dashboards automatically" on, the button for a new dashboard now appears as soon as you create it. Before, the bar only looked for new dashboards when its settings changed or the page loaded, so it needed a reload.

**Dependencies and tooling**
- Updated Vite to 8, TypeScript to 7 and js-yaml to 5 (with its YAML parsing hardening), plus the GitHub Actions the workflows use. `@types/node` stays on 24 to match the Node version CI uses.
- Added a security policy, Dependabot, CodeQL scanning and issue and pull request templates.

## 0.7.0

**New dashboards**
- **Add new dashboards automatically.** A switch under General → Home Assistant (Everyone level) adds a button at the end of the bar for each dashboard you create from then on. A dashboard you remove stays removed, because saving records the dashboards that already exist (`seen_panels`).
- It is on for a fresh install and off for an existing one, so updating changes nothing on a bar you've already set up.

**Reset**
- A **Reset to defaults** button at the Everyone level takes the bar back to what a fresh install shows (your HA sidebar, with new dashboards added automatically) and removes the Everyone settings and saved looks. It previews first and only applies when you click Save. Just me and This device changes stay; those levels already had their own Reset buttons.

**Accessibility**
- The settings dialog is now a proper modal: focus moves into it, Tab stays inside it, and focus goes back to the Settings button when it closes. Its tabs have the right roles.
- Icon-only buttons in the editor (move, hide, delete, remove) have names a screen reader can read, and buttons show a focus ring when tabbed to.
- Bar buttons are announced with their live value and badge count, for example "Solar, 1.2 kW, 2 pending".
- Animations and transitions are switched off for people who ask their device for reduced motion.

**Robustness**
- If a page was disabled with `?dockbar=off`, turning the Dockbar integration off and on again now brings the bar back. The README's install steps also mention `?dockbar=on` for a bar that doesn't show after installing.
- Five seconds after load Dockbar checks the parts of Home Assistant it relies on, and says in the browser console which one is missing if an HA update has moved it.
- If the Dockbar switch disappears (the integration was disabled or removed) the bar steps aside even when Home Assistant doesn't announce it. A switch that is only "unavailable" while HA restarts does not hide the bar.
- Saved configs are now version 2. A 0.6.2 tab that is still open refuses to save over a version 2 config instead of dropping the new settings.

**Under the hood**
- The settings editor is split into a module per tab, with its styles, field helpers and labels in their own files.
- More tests: saving and loading layers, the Home Assistant lookups, new dashboards and the hook check. The tests are now type-checked too.

## 0.6.2

**Security**
- A button's link must start with `http:`, `https:`, `mailto:` or `tel:`. Links like `javascript:` are dropped with a warning, and checked again when the button is clicked.

**Fixes**
- Moving a button up or down in the editor keeps sections together: a section moves with its buttons, and a button stays inside its section.
- A button added by one level no longer clashes with a button of the same name added later at a lower level. The lower level's button wins.
- Clearing a field on a shared button (such as its entity or badge) at the Just me or This device level now sticks instead of coming back on reload.
- `hide_sidebar`, `hide_header` and `show_names` written as `"false"` in YAML are read as false, and values that aren't true or false give a warning.
- Dockbar no longer waits forever if Home Assistant doesn't answer at startup, and a failure while building the first-run bar no longer stops it loading.
- Saving to This device reports an error when the browser's storage is full or blocked.
- Saved configs carry a version, so an older Dockbar tab won't overwrite settings written by a newer one.
- The Dockbar switch no longer polls every 30 seconds.

**Checks and warnings**
- Typos now say so in the browser console instead of being ignored: an unknown setting (`postion`), a button `action`, `badge` or `entity` that isn't valid.
- Sizes, spacing and breakpoints have generous upper limits (for example a bar thickness over 600), so an extra zero gives a warning instead of a bar wider than the screen.
- If the built `dockbar.js` is missing, the integration fails to load with a clear message.
- If Dockbar can't watch for the integration being disabled, it says so in the console.

**Performance**
- Dragging a slider or colour picker in the editor updates the live preview once per frame, not on every input event.
- The bar stops polling while the tab is hidden and catches up when it's shown, finds the Dockbar switch once instead of scanning every entity each time, and skips recomputing live values and badges when no entity has changed.

**Releases**
- The release build stops if the tag, `package.json` and `manifest.json` disagree, checks that the zip contains the built JavaScript, and marks tags like `v0.7.0-beta` as pre-releases.

## 0.6.1

**Docs**
- Dockbar is now in the HACS default store. The README leads the install section with searching for Dockbar in HACS, plus a one-click button, instead of the custom repository steps.

## 0.6.0

**Looks**
- **Save current look:** keep your own looks as named presets beside the built-in ones. They follow the three levels (Everyone, Just me, This device), add up across levels, and appear in the Advanced YAML as `custom_presets`.
- A saved look shared from a lower level can't be deleted, but if you've changed it, **↺** puts it back.
- **Soft UI on dark colours:** the light and shade are now a fixed step in perceived lightness (OKLCH) from the button's colour, so dark buttons get a subtle rim and a deep shadow instead of a white halo. Browsers without relative colour support keep the previous look.
- New **Soft Dark** preset: soft UI on dark grey with purple accents.

**Fixes**
- A saved look written in YAML without `defaults` or `active` no longer resets your every-button and current-page styles.
- `size`, `mobile_size`, `button_length` and `button_min_length` of 0 are now rejected with a warning instead of drawing a bar or buttons with no size. `padding` and `gap` can still be 0.
- The integration's setup text names the Dockbar settings button (sliders) rather than ⚙.

**Docs**
- The ☰ Menu button and `toggle_sidebar` are described as they behave: they open HA's sidebar when it's hidden, or collapse and expand it when it's docked.
- `navigation_path` is documented as another name for `path`.
- `examples/config.yaml` now has `custom_presets`, `badge`, `attribute`, `hidden`, `state_color` and `badge_color`, and a test checks that it loads without warnings.

**Under the hood**
- Every call into HA's frontend storage and page-change events now goes through `ha.ts`, so an HA upgrade only needs checking in one file.

## 0.5.1

**Looks**
- New **Soft** preset (neumorphism): light grey, shaped by soft light and shade, sage accents, uppercase spaced labels, and the current page pressed into the surface.
- New **Soft UI** button shadow, which works on any colour (including dark), with presses and the current page sinking in.
- New label style keys: `text_transform` (e.g. `uppercase`) and `letter_spacing`.

**Fixes**
- Divider lines (above the pinned buttons, and beside an open section) follow the button text colour, so they show on light bars.

**Docs**
- README: a tab overview, a Looks section with every preset, an Advanced (YAML and CSS) section, the full list of button keys, and the HACS submission.
- `examples/config.yaml` covers every current option (looks, sections, badges, live values). It also fixes an unquoted `border: 1px solid #9C88FF`, which YAML read as a comment, dropping the colour.

## 0.5.0

**Sections**
- Group buttons under a top-level button that opens in place to show them, like folders. One section is open at a time, and the section for the current page opens by itself.
- A closed section highlights when you're on one of its pages and adds up its buttons' badges.
- Set it with **Inside section** on any button, or `parent:` in YAML. A section can have its own page, or only open its buttons (`action: section`).

**Badges**
- Count badges like HA's sidebar: Settings shows pending updates and repairs, Notifications shows unread notifications, plus Updates and Repairs on their own.
- One-click **+ Settings**, **+ Notifications**, **+ Updates**, **+ Repairs** and **+ Profile** buttons.
- New `notifications` action opens HA's notifications drawer.
- Badge colour, a "Button with a badge" style, and a per-button icon colour while there's a badge.

**Looks**
- Presets: Glass, Flat, Neon, Material, 3D and Dock.
- Current page marker: fill, line, pill, dot or glow, with its own colour.
- Hover effects (brighten, lift, grow, glow) and button shadows (soft, raised, glow, 3D, or your own CSS).
- 3D buttons that press in, with the current page's button pushed down.
- New **Advanced** tab with a YAML editor for every setting, and custom CSS.

**Works out of the box**
- On first install the bar mirrors your HA sidebar, in your order, followed by Notifications, Settings and Profile.
- Buttons for pages a user can't open (Settings, HACS and so on for non-admins) are left off their bar.

**Fixes**
- A see-through bar on the left now shows a view's background image behind it instead of HA's base colour.
- Section buttons grow to fit their text instead of cutting it off.
- The pinned Dockbar settings button has its own icon, so it isn't confused with HA's Settings.

## 0.4.1
- On phones: a **Hidden** option, and a separate bar thickness.
- A fuller README.

## 0.4.0
- First public release: a Home Assistant integration with UI settings on three levels (everyone, per user, per device), drag to reorder, hide or delete buttons, live entity values, hiding on chosen dashboards, background opacity, `switch.dockbar`, and its own icon.
