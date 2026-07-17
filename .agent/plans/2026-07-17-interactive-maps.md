# Interactive Maps

## Goal

Replace passive map embeds with optional MapLibre maps and add an administrator coordinate picker without adding paid APIs, geocoding, or routing.

## Implementation

- Use MapLibre GL JS with configurable OpenFreeMap Positron vector tiles.
- Load the public map client and tiles only after explicit activation.
- Keep listing coordinates as the source of truth; synchronize the administrator picker with the existing fields.
- Preserve localized unavailable, loading, failure, retry, and external-map states.
- Keep attribution visible, isolate map CSP access, and retain manual coordinate editing during provider outages.

## Acceptance

- Detail maps support pan, zoom, keyboard, fullscreen, reset, and an OpenStreetMap link.
- Administrator map clicks and marker drags update both validated coordinate fields.
- English, Dari, and Pashto controls work in LTR and RTL layouts.
- Component tests, lint, typecheck, build, and focused browser evidence pass where the environment supports them.
