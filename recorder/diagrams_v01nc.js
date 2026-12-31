// Ep3 (V01NC v5) diagrams: extends window.DIAGRAMS (load after diagrams.js). Same step format as diagrams.js.
Object.assign(window.DIAGRAMS, {
  // J1D: lib/events.ts holds the events + their type; the page imports the events, the card (later) imports the type;
  // a page file inside app gets an address, lib gets none
  v01nc_data: {
    src: `flowchart LR
  subgraph LIB["📁 lib"]
    EV["📦 <b>events.ts</b><small>our events + their type</small>"]:::file
  end
  PG["📄 <b>app/events/page.tsx</b><small>the events page</small>"]:::page
  CD["🧩 <b>components/event-card.tsx</b><small>later</small>"]:::slot
  A1["<small>localhost:3000</small><big>/events ✓</big>"]:::addr
  NA["<b>lib/events.ts</b><small>no address ✕</small>"]:::warn
  EV -- "import events" --> PG
  EV -. "import type" .-> CD
  PG --> A1
  LIB -. "an address?" .-> NA`,
    steps: [
      {show: ["LIB", "EV"], hl: ["EV"]},
      {show: ["PG", "EV>PG"], hl: ["PG"]},
      {show: ["CD", "EV>CD"], hl: ["CD"]},
      {show: ["A1", "PG>A1", "NA", "LIB>NA"], hl: ["A1", "NA"]},
      {show: [], hl: ["LIB"]},
    ],
  },
  // K1D: the page has the list and map; map makes one EventCard per event and passes it as props; each card shows its event
  v01nc_card: {
    src: `flowchart LR
  EP["📄 <b>EventsPage</b><small>app/events/page.tsx</small>"]:::page
  MP["<b>events.map(…)</b><small>one card per event</small>"]:::code
  C1["🧩 <b>EventCard</b>"]:::file
  C2["🧩 <b>EventCard</b>"]:::file
  C3["🧩 <b>EventCard</b>"]:::file
  O1["<b>React Meetup</b><small>Bengaluru, Sun 14 Feb · 42 seats left</small>"]:::slot
  O2["<b>Next.js Workshop</b><small>Pune, Sun 28 Feb · 18 seats left</small>"]:::slot
  O3["<b>TypeScript Night</b><small>Delhi, Fri 12 Mar · 30 seats left</small>"]:::slot
  EP --> MP
  MP -- "event" --> C1
  MP -- "event" --> C2
  MP -- "event" --> C3
  C1 --> O1
  C2 --> O2
  C3 --> O3`,
    steps: [
      {show: ["EP", "MP", "EP>MP"], hl: ["MP"]},
      {show: ["C1", "C2", "C3", "MP>C1", "MP>C2", "MP>C3"], hl: ["C1", "C2", "C3"]},
      {show: ["O1", "O2", "O3", "C1>O1", "C2>O2", "C3>O3"], hl: ["O1", "O2", "O3"]},
      {show: [], hl: ["EP", "C1", "C2", "C3"]},
    ],
  },
  // L5D: breakpoints: no prefix = every width (phone: 1 column), sm = 640 px and wider (2), lg = 1024 px and wider (3)
  v01nc_breakpoints: {
    src: `flowchart TB
  R0["<big>0 px</big><small>no prefix</small>"]:::code
  R1["<big>640 px</big><small>sm</small>"]:::addr
  R2["<big>1024 px</big><small>lg</small>"]:::addr
  Z0["📱 <b>grid</b><small>▭<br/>1 column</small>"]:::page
  Z1["<b>sm:grid-cols-2</b><small>▭ ▭<br/>2 columns</small>"]:::page
  Z2["<b>lg:grid-cols-3</b><small>▭ ▭ ▭<br/>3 columns</small>"]:::page
  R0 --> Z0
  R1 --> Z1
  R2 --> Z2`,
    steps: [
      {show: ["R0", "R1", "R2"], hl: ["R1", "R2"]},
      {show: ["Z0", "R0>Z0"], hl: ["Z0"]},
      {show: ["Z1", "R1>Z1"], hl: ["Z1"]},
      {show: ["Z2", "R2>Z2"], hl: ["Z2"]},
      {show: [], hl: []},
    ],
  },
});
