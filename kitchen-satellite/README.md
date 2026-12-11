# Kitchen Satellite Dashboard

A clean, fullscreen Home Assistant Lovelace card designed for kitchen tablets and Android [Kiosk Satellite](https://github.com/jxlarrea/kiosk-satellite) displays.

Zero external dependencies — just a single vanilla Web Component (`.js`) with inline SVG icons and responsive CSS.

## Screenshots

### Idle View (Clock & Weather)
![Kitchen Satellite Idle View](./screenshots/idle-tablet.png)

### Active Timer Mode
![Kitchen Satellite Timer Mode](./screenshots/timer-tablet.png)

## Features

- **Glanceable Clock & Date:** Large tabular-numeral clock with localized date formatting.
- **Live Kitchen Timer Mode:** Automatically switches from clock to a high-contrast amber countdown when a voice satellite timer is active (including multi-timer count).
- **Weather Summary:** Current temperature, condition label, and crisp inline SVG weather icon.
- **Voice Assistant Status Orb:** Subtle glowing orb that reacts to `listening`, `processing`, and `responding` states of your `assist_satellite` entity.
- **Quick Shopping List Button:** One-tap navigation to a Home Assistant shopping list subview.
- **Responsive & Accessible:** Adapts to tablets, phones, and landscape displays; respects `prefers-reduced-motion` and includes ARIA live regions.

## Installation

1. Copy `kitchen-satellite-card.js` to your Home Assistant `/config/www/kitchen-satellite/` folder.
2. Register it as a Lovelace resource:
   - Go to **Settings → Dashboards → ⋮ → Resources → Add Resource**
   - **URL:** `/local/kitchen-satellite/kitchen-satellite-card.js`
   - **Resource type:** `JavaScript Module`
3. Create a new dashboard (e.g. URL path `kitchen-satellite`) and paste the contents of [`dashboard.yaml`](./dashboard.yaml) into the raw configuration editor.
4. Replace the entity IDs with your own Home Assistant entities.

## Configuration

| Option | Default | Description |
| --- | --- | --- |
| `room_name` | `Küche` | Header room label |
| `assistant_name` | `Assist` | Idle label below the room name |
| `weather_entity` | `weather.home` | Home Assistant `weather.*` entity |
| `timers_count_entity` | `sensor.kitchen_satellite_timers` | Sensor reporting active timer count |
| `next_timer_entity` | `sensor.kitchen_satellite_next_timer` | Sensor reporting ISO timestamp of the next timer end |
| `assist_entity` | `assist_satellite.kitchen_satellite` | Assist satellite entity for voice status |
| `shopping_list_path` | `/kitchen-satellite/shopping` | Local HA route (`/dashboard/subview`) for the button |
| `shopping_list_label` | `Einkaufsliste` | Button text |
| `locale` | `de-DE` | BCP 47 locale for date/time/number formatting |
| `hints` | `[]` | Optional list of `{ wake_word, label }` footer hints |

## License

[MIT](../LICENSE)
