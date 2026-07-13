# Meridian Desk — Office-Hours Express App

A small Express + Handlebars site with three pages (Home, Our Services, Contact Us)
that is **only reachable Monday–Friday, 09:00–17:00**. Outside those hours a custom
middleware returns a "closed" page.

## Run

```bash
npm install
npm start          # or: node server.js
# open http://localhost:3000
```

## Testing without waiting for the right time

The middleware accepts a `?now=` query param (any Date-parseable string) so you can
simulate any moment:

```
http://localhost:3000/?now=2025-06-10T14:00:00   # Tuesday 14:00 → open
http://localhost:3000/?now=2025-06-14T14:00:00   # Saturday       → closed
http://localhost:3000/?now=2025-06-10T08:00:00   # before 09:00   → closed
```

Remove the `?now=` param to use the real system clock.

## Structure

```
server.js                    Express server, routes, working-hours middleware
views/
  layouts/main.handlebars    Shared layout (nav bar + footer)
  home.handlebars
  services.handlebars
  contact.handlebars
  closed.handlebars          Shown outside working hours (HTTP 503)
public/css/style.css         Styling
```

## How the time check works

`workingHours` middleware reads the current day (`getDay()`, 1–5 = Mon–Fri) and hour
(`getHours()`, allowed range `9 <= hour < 17`). If both pass, it calls `next()` and the
requested page renders; otherwise it renders `closed` with status **503 Service
Unavailable**.
