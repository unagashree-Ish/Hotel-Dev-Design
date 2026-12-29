# Master BOQ (Design team › Design & construction docs)

This folder adds the **Master BOQ** section to the Hotel-Dev-Design site.

- `index.html` – Master BOQ page with the three themes: 1. Pink & Sage (ready), 2. Rust & Green, 3. Uplift Olive (coming soon).
- `pink-and-sage.html` – the automated BOQ generator for Pink & Sage.
- `assets/pink-sage-library.js` – the item library (137 items) built from the OLIVE BELLANDUR 2, OLIVE HOSA ROAD and OLIVE BANASHANKARI BOQs.
- `assets/img/` – item images taken from those BOQs.
- `assets/boq-engine.js` – quantity rules, Excel and PDF builders.
- `assets/vendor/` – ExcelJS, jsPDF and jsPDF-AutoTable (MIT licences included), so the page needs no CDN.

## Where it sits on the site

The hub (`index.html`) links to `master-boq/index.html` from **Design team → Investment → Design & construction docs**. That page lists the three themes; Pink & Sage opens the generator.

## How quantities are worked out

| Input | Drives |
|---|---|
| Standard + suite rooms (= keys) | Beds, wardrobes, TV ledges, luggage racks, chairs, mirrors, coat hangers, TVs, kettles, bed throws & cushions, reading lamps (2 per key), bathroom mirrors & mirror lights, artwork behind bed, room plants, room door signage |
| Suite rooms | Pantry counter, centre table, arm chair, side table, sofa throw, rugs, cushions |
| Standard rooms | Study ledge with pantry unit, artwork above study table |
| Typical guest floors | Lift lobby seating, side table, rug, wall lights; corridor artwork, plants, no-smoking signs; staircase lights |
| Floors with wayfinding | Floor-number and room-number wayfinding signs |
| Dine area tables / booths | Dining tables, booth seats, dining chairs (4 per 4-seater, 6 per 6-seater, 2 per 2-seater) |
| Common washrooms, ops rooms, handwash points | Mirrors, mirror lights, toilet signage, staff-only signs |

Items such as paint, LED strip, recessed lights and blinds are set to "To be verified at site", as in the sample BOQs. Every quantity, location and description can be changed on the page before downloading. Prices are not shown: the unit cost and total columns are left out of every sheet, the PDF has no cost summary, and the item library holds no rates. Accessories get "QN. EXTRA FOR OPS" of half the quantity, rounded up.

## Adding the other themes

Rust & Green and Uplift Olive need their own item library (`assets/<theme>-library.js` + images) built from that theme's sample BOQs. Copy `pink-and-sage.html`, point it at the new library file, and switch the theme card in `index.html` from "Coming soon" to a link.
