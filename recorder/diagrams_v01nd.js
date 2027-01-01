// Ep4 (V01ND, script v2) diagrams: extends window.DIAGRAMS (load after diagrams.js). Same step format as diagrams.js.
// Colours (owner's reviewer, 2027-01-01): server code blue (:::page), browser / client code orange (:::router).
Object.assign(window.DIAGRAMS, {
  // M5: the server runs the page and the cards, reads the data, and sends finished HTML; the component code stays there
  whereCode: {
    src: `flowchart LR
  subgraph SV["Server (our dev server)"]
    direction TB
    EP["EventsPage"]:::page
    EC["EventCard"]:::page
    LD["lib/events.ts"]:::file
    NT["🔒 this code stays here<br/><small>only the result goes to the browser</small>"]:::slot
    EP ~~~ EC ~~~ LD ~~~ NT
  end
  BR["Browser<br/><small>shows the three cards</small>"]:::router
  SV -- "finished HTML" --> BR`,
    steps: [
      {show: []},
      {show: ["SV", "EP", "EC", "LD"]},
      {show: ["BR", "SV>BR"], hl: ["BR"]},
      {show: ["NT"], hl: ["EP", "EC", "NT"]},
    ],
  },
  // N10D: on the FIRST page load, step 1 = the server runs every component (the client one too) and sends HTML;
  // step 2 = the browser downloads React + the SaveButton code, and React connects it to the buttons (hydration)
  hydration: {
    src: `flowchart LR
  subgraph SV["Server"]
    direction TB
    EP["EventsPage"]:::page
    EC["EventCard"]:::page
    SB["SaveButton<br/><small>use client</small>"]:::router
  end
  subgraph BR["Browser (first page load)"]
    direction TB
    CARD["Cards with Save buttons<br/><small>in the HTML from the start</small>"]:::code
    HY["⚡ hydration<br/><small>the buttons work</small>"]:::router
  end
  SV -- "HTML" --> CARD
  SB -- "React + SaveButton code" --> HY`,
    steps: [
      {show: ["SV", "BR"]},
      {show: ["EP", "EC", "SB", "CARD", "SV>CARD"], hl: ["CARD"]},
      {show: ["HY", "SB>HY"], hl: ["SB", "HY"]},
      {show: [], hl: ["EP", "EC"]},
    ],
  },
  // N10E: the three-row comparison (in the first HTML · code sent to the browser · state and clicks)
  compare: {
    src: `flowchart TB
  subgraph CC["Client Component"]
    direction TB
    C1["In the first HTML<br/><big>yes</big>"]:::router
    C2["Code sent to the browser<br/><big>yes</big>"]:::router
    C3["State and clicks<br/><big>yes</big>"]:::router
    C1 ~~~ C2 ~~~ C3
  end
  subgraph SC["Server Component"]
    direction TB
    S1["In the first HTML<br/><big>yes</big>"]:::page
    S2["Code sent to the browser<br/><big>no</big>"]:::page
    S3["State and clicks<br/><big>no</big>"]:::page
    S1 ~~~ S2 ~~~ S3
  end`,
    steps: [
      {show: ["SC", "CC"]},
      {show: ["S1", "C1", "S2", "C2"], hl: ["S2", "C2"]},
      {show: ["S3", "C3"], hl: ["S3", "C3"]},
      {show: [], hl: ["CC"]},
    ],
  },
});
