// Mermaid diagrams for the real-screen recorder (premium dark theme). Each diagram has `steps`:
// step k = the list of node / cluster / edge keys that appear at that step (edges as "A>B"), plus `hl` = keys to highlight.
window.DIAGRAMS = {
  // E0[0-1]: a website has pages, each page has an address, the end of the address is the path
  paths: {
    src: `flowchart TB
  subgraph W["Website"]
    direction LR
    P1["Home page"]:::page
    P2["Events page"]:::page
    P3["About page"]:::page
  end
  P1 --> A1["localhost:3000 <b>/</b>"]:::addr
  P2 --> A2["localhost:3000 <b>/events</b>"]:::addr
  P3 --> A3["localhost:3000 <b>/about</b>"]:::addr`,
    steps: [
      {show: ["W", "P1", "P2", "P3"]},
      {show: ["A1", "A2", "A3", "P1>A1", "P2>A2", "P3>A3"], hl: ["A2"]},
    ],
  },
  // E0[2]: the browser asks for a path, the server sends back the page for that path = routing
  request: {
    src: `flowchart LR
  B["Browser<br/><small>localhost:3000/events</small>"]:::client
  S["Server"]:::server
  B -- "asks for /events" --> S
  S -- "sends the events page" --> B`,
    steps: [
      {show: ["B"]},
      {show: ["S", "B>S"]},
      {show: ["S>B"]},
    ],
  },
  // E0[3] + E0B: React lists routes in code; Next.js makes routes from folders
  folders: {
    side: `<div class="sidecard"><div class="sc-t">React app: routes in code</div><pre>{ path: "/events",
  element: &lt;EventsPage /&gt; }
{ path: "/about",
  element: &lt;AboutPage /&gt; }</pre></div>`,
    src: `flowchart TB
  subgraph NX["Next.js: routes from folders"]
    direction LR
    APP["📁 app"]:::folder --> EV["📁 events"]:::folder --> PG["📄 page.tsx"]:::file
  end
  APP -.-> R1["/"]:::addr
  EV -.-> R2["/events"]:::addr
  PG -.-> UI["Events page"]:::page`,
    steps: [
      {side: true, show: []},
      {show: ["NX", "APP", "EV", "APP>EV", "R2", "EV>R2"]},
      {show: ["R1", "APP>R1"], hl: ["APP", "R1"]},
      {show: ["PG", "EV>PG", "UI", "PG>UI"], hl: ["PG", "UI"]},
    ],
  },
  // G4[2-4]: what a click does: anchor tag (full page load) vs Link (keep the page, swap in the new part)
  linkvsa: {
    src: `flowchart LR
  subgraph AT["Anchor tag &lt;a&gt;"]
    direction TB
    A1["Click an<br/>anchor tag"]:::code --> A2["Ask the server<br/>for a whole page"]:::server --> A3["Remove<br/>the old page"]:::page --> A4["Draw everything<br/>again"]:::page
  end
  subgraph LK["Link"]
    direction TB
    L1["Click<br/>a Link"]:::code --> L2["Keep<br/>the page"]:::client --> L3["Ask only for<br/>the new content"]:::server --> L4["Put the new<br/>content in"]:::client
  end
  AT ~~~ LK`,
    steps: [
      {show: ["AT", "LK"]},
      {show: ["A1", "A2", "A3", "A4", "A1>A2", "A2>A3", "A3>A4"], hl: ["A4"]},
      {show: ["L1", "L2", "L3", "L4", "L1>L2", "L2>L3", "L3>L4"], hl: ["L2", "L4"]},
    ],
  },
  // H4D: one layout frame around every page; the page fills {children}
  layout: {
    src: `flowchart TB
  subgraph L["app/layout.tsx"]
    direction TB
    HB["&lt;html&gt;  &lt;body&gt;"]:::code
    HD["header: Home, Events"]:::page
    CH["{children}"]:::slot
    HB ~~~ HD ~~~ CH
  end
  P1["/ → app/page.tsx"]:::file
  P2["/events → app/events/page.tsx"]:::file
  CH <-.- P1
  CH <-.- P2`,
    steps: [
      {show: ["L"]},
      {show: ["HB", "HD"], hl: ["HD"]},
      {show: ["CH"], hl: ["CH"]},
      {show: ["P1", "CH>P1"], hl: ["P1", "CH"]},
      {show: ["P2", "CH>P2"], hl: ["P2", "CH"]},
    ],
  },
};

window.MERMAID_INIT = {
  startOnLoad: false,
  theme: "base",
  fontFamily: "Inter, 'Segoe UI', sans-serif",
  flowchart: {curve: "basis", padding: 22, nodeSpacing: 60, rankSpacing: 80, htmlLabels: true},
  themeVariables: {
    darkMode: true,
    background: "transparent",
    fontSize: "26px",
    primaryColor: "#1b2333",
    primaryBorderColor: "#3b4a66",
    primaryTextColor: "#e8edf7",
    lineColor: "#7d8db0",
    secondaryColor: "#161c29",
    tertiaryColor: "#121826",
    clusterBkg: "rgba(255,255,255,0.03)",
    clusterBorder: "#2c3954",
    edgeLabelBackground: "#0e1320",
  },
};
window.MERMAID_CLASSES = `
  classDef page fill:#16233b,stroke:#4c7dd9,stroke-width:2px,color:#e8f0ff;
  classDef addr fill:#1d1a10,stroke:#c9a14a,stroke-width:2px,color:#ffe6a6,font-size:24px;
  classDef client fill:#13263a,stroke:#4aa3df,stroke-width:2px,color:#dff2ff;
  classDef server fill:#1b1630,stroke:#8b6fe0,stroke-width:2px,color:#ece6ff;
  classDef code fill:#141a24,stroke:#55627a,stroke-width:2px,color:#cfd8e6,font-family:'JetBrains Mono',monospace;
  classDef folder fill:#1a2418,stroke:#69b36b,stroke-width:2px,color:#e3f5e3;
  classDef file fill:#18202c,stroke:#5aa0c8,stroke-width:2px,color:#e1f1fb;
  classDef slot fill:#0f1420,stroke:#8aa0c8,stroke-width:2px,stroke-dasharray:7 5,color:#cfd8ea,font-family:'JetBrains Mono',monospace;
`;
