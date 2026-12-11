# Entrance Tablet Dashboard

A clean, fullscreen Home Assistant Lovelace card designed for wall-mounted tablets in the hallway or entrance area.

Zero external dependencies — a single vanilla Web Component (`.js`) with inline SVG icons, responsive CSS, and automatic visual alerts when doors or windows are still open before you leave.

## Screenshots

### All Closed (Default View)
![Entrance Tablet All Closed](./screenshots/all-closed.png)

### Open Door / Window Alert
![Entrance Tablet Open Alert](./screenshots/open-alert.png)

## Features

- **Door & Window Overview:** Shows "Alles geschlossen" at a glance, and switches the background and status card to high-contrast amber listing every open contact.
- **Weather & Clock:** Current outdoor temperature, condition icon, and large tabular-numeral clock.
- **Today Card:** Next calendar appointment plus an optional reminder sensor (e.g. waste collection or parcel status).
- **Presence Pills:** Compact home/away badges for household members.
- **Quick Actions:** One-tap hallway light toggle, front-door camera subview link, and a configurable "Leave Home / All Off" scene or script trigger.
- **Responsive & Accessible:** Works on landscape tablets and portrait screens; respects `prefers-reduced-motion`.

## Installation

1. Copy `entrance-tablet-card.js` to your Home Assistant `/config/www/entrance-tablet/` folder.
2. Register it as a Lovelace resource:
   - Go to **Settings → Dashboards → ⋮ → Resources → Add Resource**
   - **URL:** `/local/entrance-tablet/entrance-tablet-card.js`
   - **Resource type:** `JavaScript Module`
3. Create a new dashboard (e.g. URL path `entrance-tablet`) and paste [`dashboard.yaml`](./dashboard.yaml) into the raw configuration editor.
4. Replace the example entity IDs with your own Home Assistant entities.

## Configuration

| Option | Default | Description |
| --- | --- | --- |
| `room_name` | `Eingang` | Header room label |
| `subtitle` | `Zuhause` | Secondary header label |
| `weather_entity` | `weather.home` | Home Assistant `weather.*` entity |
| `doors_windows` | `[]` | List of `{ entity, name }` door/window sensors (`on`, `open`, `unlocked` trigger alert) |
| `persons` | `[]` | List of `{ entity, name }` `person.*` entities |
| `calendar_entity` | `''` | Optional `calendar.*` entity for the next event |
| `reminder_entity` | `''` | Optional sensor for a daily note (e.g. waste collection) |
| `reminder_label` | `Hinweis` | Prefix label for the reminder row |
| `hallway_light_entity` | `light.hallway` | Light entity toggled by the light button |
| `leave_service` | `scene.turn_on` | Service called by the leave button (`domain.service`) |
| `leave_entity` | `scene.leave_home` | Target entity for `leave_service` |
| `camera_path` | `/entrance-tablet/camera` | Local HA route for the camera subview button |
| `locale` | `de-DE` | BCP 47 locale for date/time/number formatting |

## License

[MIT](../LICENSE)
