SMART POULTRY WATER QUALITY DASHBOARD — INTERACTIVE FRONT-END PROTOTYPE

Files: index.html, style.css, script.js.

Open index.html in a browser or use VS Code Live Server.

Working interactions:
- Add manual sensor readings; new rows appear in the records table.
- Readings are classified as Normal, Warning, or Critical using the current demo thresholds.
- Edit threshold settings from the sidebar.
- Export records to CSV.
- Search/filter the history table.
- Switch the pump's demo state and see feedback.
- Change analytics period and use notification/navigation controls.

Important:
This is a front-end prototype only. Readings are sample/manual browser data and reset on refresh.
The pump toggle does NOT control physical hardware. The dashboard is not connected to ESP32,
sensors, pumps, valves, filtration, Laravel, or MySQL. The chart is illustrative.
Water quality thresholds are placeholders and must be validated with a qualified poultry/water
specialist before any real use. pH/TDS/turbidity/temperature readings alone do not establish
microbiological safety; the concept paper notes periodic laboratory testing is still required.
