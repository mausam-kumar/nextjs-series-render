// Ep4 (V01ND) diagrams: extends window.DIAGRAMS (load after diagrams.js). Same step format as diagrams.js.
Object.assign(window.DIAGRAMS, {
  // M5: the server runs the page and the cards, reads the data, and sends finished HTML; the component code stays there
  whereCode: {
    src: `flowchart LR
  subgraph SV["Server (our dev server)"]
    direction TB
    EP["EventsPage"]:::code
    EC["EventCard"]:::code
    LD["lib/events.ts"]:::file
    NT["🔒 this code stays here"]:::slot
  end
  BR["Browser<br/><small>shows the three cards</small>"]:::client
  SV -- "finished HTML" --> BR`,
    steps: [
      {show: []},
      {show: ["SV", "EP", "EC", "LD"]},
      {show: ["BR", "SV>BR"], hl: ["BR"]},
      {show: ["NT"], hl: ["EP", "EC", "NT"]},
    ],
  },
  // N10D: step 1 = the server renders every component (the client one too) to HTML; step 2 = the browser downloads only
  // the client component code, and React connects it to the button (hydration)
  hydration: {
    src: `flowchart LR
  subgraph SV["Server"]
    direction TB
    EP["EventsPage"]:::code
    EC["EventCard"]:::code
    SB["SaveButton<br/><small>use client</small>"]:::client
  end
  subgraph BR["Browser"]
    direction TB
    CARD["Card with a Save button"]:::page
    HY["⚡ hydration: the button works"]:::addr
  end
  SV -- "HTML" --> CARD
  SB -- "SaveButton code" --> HY`,
    steps: [
      {show: ["SV", "BR"]},
      {show: ["EP", "EC", "SB", "CARD", "SV>CARD"], hl: ["CARD"]},
      {show: ["HY", "SB>HY"], hl: ["SB", "HY"]},
      {show: [], hl: ["EP", "EC"]},
    ],
  },
});
