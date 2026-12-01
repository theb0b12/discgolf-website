# Disc Golf Calc

A lightweight, mobile-first disc golf scorecard, round tracker, and bag visualizer built with vanilla HTML, CSS, and JavaScript. All data is stored locally in the browser using `localStorage` with no backend required.

## Features

* **Scorecard & Course Management:** Create custom rounds (up to 21 holes), set default or per-hole pars, save course layouts for reuse, and track live scores relative to par.
* **Round History & Analytics:** Browse past rounds grouped by course with expandable hole-by-hole breakdowns color-coded by performance, plus Chart.js visualizations for score trends (with a trend line) and hole-by-hole average performance.
* **Disc Bag Visualizer:** Manage your bag with custom sorting (by type, speed, or name) and inspect two scatter charts powered by Chart.js: a modeled flight distance/lateral shot profile and a Speed vs. Stability (`Turn + Fade`) chart.

## Usage

Open `index.html` in a web browser or serve the directory over any static HTTP server (such as GitHub Pages). Chart.js is loaded via CDN on the stats and bag pages.

## License

GNU Affero General Public License v3.0 (AGPL-3.0). See `LICENSE` for details.