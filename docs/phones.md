# Phones, tablets and kiosks

[← Back to the Dockbar README](https://github.com/aistuartai/Dockbar#readme)

[Using Dockbar](https://github.com/aistuartai/Dockbar/blob/main/docs/using.md) · **Phones and tablets** · [Buttons](https://github.com/aistuartai/Dockbar/blob/main/docs/buttons.md) · [Looks, YAML and CSS](https://github.com/aistuartai/Dockbar/blob/main/docs/looks-and-yaml.md) · [All settings](https://github.com/aistuartai/Dockbar/blob/main/docs/settings-reference.md) · [Troubleshooting](https://github.com/aistuartai/Dockbar/blob/main/docs/troubleshooting.md) · [How it works](https://github.com/aistuartai/Dockbar/blob/main/docs/how-it-works.md)

Where the bar goes on a small screen, how it meets the edges of the screen, and what to check when it doesn't look right.

---

## Where the settings are

Open the settings, and on the **General** tab find **Phones and screen edges**. Everything on this page is there, except **Show diagnostics on screen**, which is on the **Advanced** tab.

Set them under **This device**, on the phone or tablet itself. A phone and a wall panel usually want different answers, and This device keeps each one's settings to itself. See [Everyone, just me, or this device](https://github.com/aistuartai/Dockbar/blob/main/docs/using.md#everyone-just-me-or-this-device).

| Setting | YAML | What it does |
|---|---|---|
| **On phones** | `mobile_position` | Where the bar goes on a phone: Top, Bottom, Left, Right, Hidden, or the same as **Position** |
| **Phone width below** | `mobile_breakpoint` | Screens narrower than this, in px, count as a phone. Default 600 |
| **Phone bar thickness** | `mobile_size` | The bar's thickness on a phone. Blank uses **Bar thickness** |
| **Camera and system bars** | `safe_area` | What the bar does about a camera cutout, status bar or gesture bar on its edge. See below |
| **Edge offset** | `edge_offset` | Lifts the bar off the screen edge, in px |
| **Page ends at the bar** | `reserve_space` | Top and bottom bars: the page stops at the bar instead of scrolling under it. Experimental |

## Phone or not: turning the phone sideways

Dockbar decides "phone" by the screen's width, not by the device. A phone held upright is about 360 to 430 px wide, so the default of 600 catches it. Turned sideways, the same phone is often 800 to 1100 px wide, so it stops counting as a phone and the bar moves to **Position** (for example from the bottom to the left).

- **To keep the phone layout when the phone is turned**, raise **Phone width below** above the phone's sideways width. About 1100 covers most phones. Check that a tablet you want treated as a big screen is still wider than that.
- **To let the bar move to the side when turned**, leave it at 600. That suits a side bar in landscape, where height is short.

The diagnostics box (below) shows the screen width and whether the phone layout is in use.

## Camera and system bars

Phones report a "safe area" along edges where something covers the screen: the camera hole, the status bar at the top, the gesture bar or navigation buttons at the bottom. Turned sideways, the camera side usually reports a strip the full height of the screen, even though the camera hole is small.

**Camera and system bars** decides what the bar does about it, on the edge the bar sits on:

| Choice | YAML | The bar | Best for |
|---|---|---|---|
| **Leave a gap** | `avoid` | Starts past the safe area, leaving an empty strip between the bar and the screen edge | The default. Nothing can ever sit under the camera |
| **Fill the gap with the bar** | `fill` | Reaches the screen edge, and its background covers the strip. The buttons stay where **Leave a gap** puts them | Bars with their own colour, so there's no strip of page showing beside them. On a bar the same colour as the page it looks the same as **Leave a gap** |
| **Bar at the screen edge** | `ignore` | The bar and its buttons go right to the screen edge, and the page moves over with them | Using the strip for the bar. The camera hole can sit over a button, which still works around the hole |

- The setting follows the phone as it turns. On the side with no camera there's no strip, so all three look the same there.
- It applies to whichever edge the bar is on, upright or sideways. With **Bar at the screen edge**, a bottom bar sits on the gesture bar when the phone is upright. Add an **Edge offset** of about 24 to lift it clear, or use **Leave a gap** if that bothers you.
- **Edge offset** is added on top of the choice: past the safe area for **Leave a gap** and **Fill**, from the screen edge for **Bar at the screen edge**. With **Fill** the offset is filled with the bar's colour too.

## Edge offset

Some phones don't report a navigation bar (the row of back and home buttons), so a bottom bar can end up under it. **Edge offset** lifts the bar off the edge by the given number of px, and the page leaves room for it too. About 48 clears a three-button navigation bar.

## Page ends at the bar

Without it, the page scrolls under a top or bottom bar and only gets room at the very end of the scroll, so a see-through bar shows the page behind it. With **Page ends at the bar** on, the whole page stops at the bar.

It works on top and bottom bars only. Side bars always keep the page clear. It's marked experimental because it changes how Home Assistant's page is laid out. If a page doesn't scroll or something sits under the bar, turn it off and [report it](https://github.com/aistuartai/Dockbar/issues/new/choose) with a diagnostics screenshot.

## Touch screens

- **Hover effects** (Brighten, Lift, Grow, Glow) only show with a mouse or trackpad. A tapped button on a touch screen doesn't keep its hover look.
- **Holding a finger on the bar** for two seconds opens the settings when the Settings button is hidden, for kiosks with no address bar. It doesn't select text or open the phone's long-press menu.
- **"Are you sure?" questions** (buttons with **Ask before running**, unsaved changes, resets, saved looks) use Dockbar's own dialog, so they work in kiosk apps and the Companion app, where the browser's own dialogs can be blocked.

## The Home Assistant Companion app

- **After installing an update, clear the app's cache** so it loads the new Dockbar: Android **Settings → Apps → Home Assistant → Storage → Clear cache**, then force-stop and reopen the app. Don't use **Clear storage**, which signs you out. On iPhone, pull down to refresh, or close and reopen the app.
- **Turning the phone keeps the page clear of the bar.** The Android app sends the screen's edge sizes to the page every time the phone turns. Dockbar keeps its own room separately, so the app's update doesn't move the page under the bar.

## Diagnostics for bug reports

When the bar or the page doesn't look right on a device, turn on **Advanced → Show diagnostics on screen** under **This device**. A small box at the top of the screen shows:

| Line | Means |
|---|---|
| `Dockbar … screen …` | Dockbar's version, the screen size in px and its pixel density |
| `phone layout` | Whether the phone settings are in use, and the width they start below |
| `bar` | The edge the bar is on, its thickness, edge offset and **Camera and system bars** choice, and whether the page ends at the bar |
| `room kept` | The room Home Assistant leaves on each side (Left, Right, Top, Bottom), which includes the bar |
| `app reports` | The edge sizes the Companion app sends, or `-` in a browser |
| `HA layout` | Home Assistant's own layout: narrow or wide, and how its sidebar opens |
| `page box` | How the page is laid out, and whether it ends at the bar |

Take a screenshot with the problem showing, in each orientation if turning the phone matters, and add it to the [issue](https://github.com/aistuartai/Dockbar/issues/new/choose). The box lets taps through, so the page underneath still works. Turn it off the same way.

## Recipes

**A bottom bar on phones, a side bar everywhere else**

**Position** Left. **On phones** Bottom. Leave **Phone width below** at 600 so a turned phone gets the side bar.

**Keep the bottom bar when the phone is turned**

Under **This device** on the phone, set **Phone width below** to 1100.

**No empty strip beside the camera**

Under **This device** on the phone, set **Camera and system bars** to **Fill the gap with the bar** if the bar has its own colour, or **Bar at the screen edge** to use the strip for the buttons.

**A bar the phone's navigation buttons cover**

Under **This device**, set **Edge offset** to about 48.
