// Mermaid diagrams for the real-screen recorder (premium dark theme). Each diagram has `steps`:
// step k = the list of node / cluster / edge keys that appear at that step (edges as "A>B"), plus `hl` = keys to highlight.
window.DIAGRAMS = {
  // E0[0-1]: a website has pages, each page has an address, the end of the address is the path
  paths: {
    src: `flowchart TB
  subgraph W["Event Desk website"]
    direction LR
    P1["🏠 <b>Home page</b>"]:::page
    P2["📅 <b>Events page</b>"]:::page
    P3["ℹ️ <b>About page</b>"]:::page
  end
  P1 --> A1["<small>localhost:3000</small><big>/</big>"]:::addr
  P2 --> A2["<small>localhost:3000</small><big>/events</big>"]:::addr
  P3 --> A3["<small>localhost:3000</small><big>/about</big>"]:::addr`,
    steps: [
      {show: ["W", "P1", "P2", "P3"]},
      {show: ["A1", "A2", "A3", "P1>A1", "P2>A2", "P3>A3"], hl: ["A2"]},
    ],
  },
  // E0[2]: the browser asks for a path; the server finds the page for that path (= routing) and sends it back
  request: {
    src: `flowchart LR
  B["🌐 <b>Browser</b><small>localhost:3000/events</small>"]:::client
  subgraph SV["Server"]
    direction TB
    R["🧭 <b>Routing</b><small>find the page for /events</small>"]:::route
    P["📄 <b>Events page</b>"]:::page
  end
  B -- "① asks for /events" --> R
  R --> P
  P -- "② sends the page" --> B`,
    steps: [
      {show: ["B"]},
      {show: ["SV", "R", "B>R"], hl: ["R"]},
      {show: ["P", "R>P", "P>B"], hl: ["R", "P"]},
    ],
  },
  // E0[3] + E0B: React lists routes in code; Next.js makes routes from folders; the app folder = the App Router
  folders: {
    side: `<div class="sidecard"><div class="sc-t">React app: routes in code</div><pre>{ path: "/events",
  element: &lt;EventsPage /&gt; }
{ path: "/about",
  element: &lt;AboutPage /&gt; }</pre></div>`,
    src: `flowchart TB
  AR["⭐ <b>App Router</b><small>routes from the app folder</small>"]:::router
  subgraph NX["Next.js: routes from folders"]
    direction TB
    APP["📁 <b>app</b>"]:::folder --> EV["📁 <b>events</b>"]:::folder --> PG["📄 <b>page.tsx</b><small>what the page shows</small>"]:::file
  end
  AR -.- APP
  APP -.-> R1["<big>/</big><small>home path</small>"]:::addr
  EV -.-> R2["<big>/events</big>"]:::addr
`,
    steps: [
      {side: true, show: []},
      {show: ["NX", "APP", "EV", "APP>EV", "R2", "EV>R2"], hl: ["EV", "R2"]},
      {show: ["R1", "APP>R1"], hl: ["APP", "R1"]},
      {show: ["AR", "AR>APP"], hl: ["AR", "APP"]},
      {show: ["PG", "EV>PG"], hl: ["PG"]},
    ],
  },
  // G4[2-6]: what a click does: anchor tag (whole new document) vs Link (keep the page, swap in the new part);
  // then the two names: client-side navigation, prefetching (live app)
  linkvsa: {
    src: `flowchart TB
  subgraph AT["Anchor tag  &lt;a&gt;"]
    direction LR
    A1["👆 <b>Click</b>"]:::code --> A2["🌐 <b>Ask the server</b><small>for a whole new page</small>"]:::server --> A3["🗑️ <b>Remove</b><small>the old page</small>"]:::warn --> A4["🔁 <b>Draw everything</b><small>again</small>"]:::warn
  end
  subgraph LK["Link"]
    direction LR
    L1["👆 <b>Click</b>"]:::code --> L2["✋ <b>Keep</b><small>the page</small>"]:::client --> L3["📦 <b>Get only</b><small>the new content</small>"]:::server --> L4["✨ <b>Put it in</b><small>the rest stays</small>"]:::client
  end
  subgraph TG[" "]
    direction TB
    CSN["<b>Client-side navigation</b><small>no new HTML document</small>"]:::tag
    PF["⚡ <b>Prefetching</b><small>live app: content loads early</small>"]:::tag
  end
  AT ~~~ LK ~~~ TG
  class TG ghost`,
    steps: [
      {show: ["AT", "LK"]},
      {show: ["A1", "A2", "A3", "A4", "A1>A2", "A2>A3", "A3>A4"], hl: ["A3", "A4"]},
      {show: ["L1", "L2", "L3", "L4", "L1>L2", "L2>L3", "L3>L4"], hl: ["L2", "L4"]},
      {show: ["TG", "CSN"], hl: ["CSN", "L2", "L3", "L4"]},
      {show: ["PF"], hl: ["PF", "L3"]},
    ],
  },
  // H4D: one root layout around every page; the page fills {children}; moving between pages keeps the layout
  layout: {
    src: `flowchart TB
  subgraph L["app/layout.tsx  ·  root layout  ·  &lt;html&gt; &lt;body&gt;"]
    direction TB
    HD["🧭 <b>Header</b><small>Home · Events</small>"]:::page
    CH["<b>{children}</b><small>the page goes here</small>"]:::slot
    HD ~~~ CH
  end
  P1["🏠 <big>/</big><small>app/page.tsx</small>"]:::file
  P2["📅 <big>/events</big><small>app/events/page.tsx</small>"]:::file
  CH <-.- P1
  CH <-.- P2`,
    steps: [
      {show: ["L"]},
      {show: ["HD"], hl: ["HD"]},
      {show: ["CH"], hl: ["CH"]},
      {show: ["P1", "CH>P1"], hl: ["P1", "CH"]},
      {show: ["P2", "CH>P2"], hl: ["P2", "CH", "HD"]},
    ],
  },
};

window.MERMAID_INIT = {
  startOnLoad: false,
  theme: "base",
  fontFamily: "Inter, 'Segoe UI', sans-serif",
  flowchart: {curve: "basis", padding: 26, nodeSpacing: 56, rankSpacing: 74, htmlLabels: true, wrappingWidth: 420},
  themeVariables: {
    darkMode: true,
    background: "transparent",
    fontSize: "25px",
    primaryColor: "#1b2333",
    primaryBorderColor: "#3b4a66",
    primaryTextColor: "#e8edf7",
    lineColor: "#8fa2c9",
    secondaryColor: "#161c29",
    tertiaryColor: "#121826",
    clusterBkg: "rgba(255,255,255,0.03)",
    clusterBorder: "#2c3954",
    edgeLabelBackground: "#0e1320",
  },
};
window.MERMAID_CLASSES = `
  classDef page fill:#14223d,stroke:#5b8cf0,stroke-width:2.5px,color:#eaf1ff;
  classDef addr fill:#221c0e,stroke:#d6ad4f,stroke-width:2.5px,color:#ffe7a8;
  classDef client fill:#0f2638,stroke:#4fb0ea,stroke-width:2.5px,color:#e0f3ff;
  classDef server fill:#1d1736,stroke:#9a7cf0,stroke-width:2.5px,color:#efe9ff;
  classDef route fill:#0e2a2a,stroke:#3cc7b0,stroke-width:2.5px,color:#dcfbf5;
  classDef router fill:#2a1d08,stroke:#f0a83c,stroke-width:2.5px,color:#ffeccc;
  classDef warn fill:#2a1418,stroke:#e0697a,stroke-width:2.5px,color:#ffe3e7;
  classDef tag fill:#13233a,stroke:#7fd1ff,stroke-width:2.5px,color:#eef8ff;
  classDef code fill:#131a26,stroke:#66748f,stroke-width:2.5px,color:#d6dfec;
  classDef folder fill:#14261a,stroke:#62c06a,stroke-width:2.5px,color:#e3f7e4;
  classDef file fill:#122131,stroke:#5aaee0,stroke-width:2.5px,color:#e1f2fc;
  classDef ghost fill:none,stroke:none;
  classDef slot fill:#0d1320,stroke:#9fb4dc,stroke-width:2.5px,stroke-dasharray:8 6,color:#d7e2f5;
`;
