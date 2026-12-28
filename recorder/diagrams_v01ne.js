// Ep5 "Dynamic Routes" (V01NE) diagrams. Load AFTER diagrams.js: <script src="diagrams_v01ne.js"></script>
// Extends window.DIAGRAMS (same step format: show = node / cluster / edge keys "A>B", hl = keys to highlight).
window.MERMAID_CLASSES += `
  classDef warn fill:#2a1517,stroke:#d9645a,stroke-width:2px,stroke-dasharray:7 5,color:#ffd9d4;
`;
Object.assign(window.DIAGRAMS, {
  // D2: folders make routes; one folder per slug would need a new folder for every event
  v01ne_routes: {
    src: `flowchart LR
  EV["📁 app/events<br/>📄 page.tsx"]:::folder
  R1["/events"]:::addr
  F1["📁 react-meetup<br/>📄 page.tsx"]:::file
  F2["📁 nextjs-workshop<br/>📄 page.tsx"]:::file
  F3["📁 typescript-night<br/>📄 page.tsx"]:::file
  F4["📁 … a new folder<br/>for every new event"]:::warn
  EV --> R1
  EV --> F1
  EV --> F2
  EV --> F3
  EV --> F4`,
    steps: [
      {show: ["EV"]},
      {show: ["R1", "EV>R1"], hl: ["EV", "R1"]},
      {show: ["F1", "F2", "F3", "EV>F1", "EV>F2", "EV>F3"]},
      {show: ["F4", "EV>F4"], hl: ["F4"]},
    ],
  },
  // D2B: one [slug] folder answers many addresses; slug = the word from the address
  v01ne_dynamic: {
    src: `flowchart LR
  SL["📁 app/events/[slug]<br/>📄 page.tsx"]:::file
  A1["/events/react-meetup"]:::addr
  A2["/events/hello"]:::addr
  K1["slug = react-meetup"]:::code
  K2["slug = hello"]:::code
  A1 --> SL
  A2 --> SL
  SL -.-> K1
  SL -.-> K2`,
    steps: [
      {show: ["SL"], hl: ["SL"]},
      {show: ["A1", "A2", "A1>SL", "A2>SL"], hl: ["A1", "A2"]},
      {show: ["K1", "K2", "SL>K1", "SL>K2"], hl: ["K1", "K2"]},
    ],
  },
});
