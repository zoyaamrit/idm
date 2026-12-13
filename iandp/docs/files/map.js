// Grand Central Wayfinding — station map with example destinations

const START = { x: 300, y: 405 }; // 42nd Street entrance ("You are here")

const DESTINATIONS = [
  {
    id: "clock",
    name: "Information Booth",
    x: 300, y: 215,
    route: [[300, 405], [300, 310], [300, 230]],
    directions: "Walk north through Vanderbilt Hall into the Main Concourse. The Information Booth and its four-faced clock stand at the centre."
  },
  {
    id: "whisper",
    name: "Whispering Gallery",
    x: 220, y: 305,
    route: [[300, 405], [300, 310], [235, 310]],
    directions: "Walk north towards the Main Concourse, then turn left down the ramp to the Dining Concourse. The tiled archway outside the Oyster Bar is the Whispering Gallery."
  },
  {
    id: "track34",
    name: "Track 34",
    x: 410, y: 75,
    route: [[300, 405], [300, 310], [380, 270], [410, 170], [410, 90]],
    directions: "Walk north through the Main Concourse, keeping the Information Booth on your left, and continue through the gate for Track 34."
  }
];

const els = {
  markers: document.getElementById("markers"),
  route: document.getElementById("route"),
  directions: document.getElementById("directions"),
  list: document.getElementById("dest-list")
};

const SVG_NS = "http://www.w3.org/2000/svg";
let selectedId = null;

function select(id) {
  selectedId = id;
  const dest = DESTINATIONS.find(d => d.id === id);

  els.route.setAttribute("points", dest.route.map(p => p.join(",")).join(" "));
  els.directions.textContent = dest.directions;

  document.querySelectorAll(".dest-marker").forEach(m =>
    m.classList.toggle("active", m.dataset.id === id));
  document.querySelectorAll("#dest-list .choice").forEach(b =>
    b.setAttribute("aria-pressed", b.dataset.id === id ? "true" : "false"));
}

function buildMarkers() {
  DESTINATIONS.forEach((d, i) => {
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("class", "dest-marker");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", d.name);
    g.dataset.id = d.id;

    const c = document.createElementNS(SVG_NS, "circle");
    c.setAttribute("cx", d.x);
    c.setAttribute("cy", d.y);
    c.setAttribute("r", 14);

    const num = document.createElementNS(SVG_NS, "text");
    num.setAttribute("x", d.x);
    num.setAttribute("y", d.y + 5);
    num.setAttribute("text-anchor", "middle");
    num.setAttribute("class", "map-label");
    num.style.fontWeight = "700";
    num.style.pointerEvents = "none";
    num.textContent = i + 1;

    g.append(c, num);
    g.addEventListener("click", () => select(d.id));
    g.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(d.id); }
    });
    els.markers.appendChild(g);
  });
}

function buildList() {
  DESTINATIONS.forEach((d, i) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.dataset.id = d.id;
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML = `<span class="label">${i + 1}. ${d.name}</span>`;
    btn.addEventListener("click", () => select(d.id));
    li.appendChild(btn);
    els.list.appendChild(li);
  });
}

buildMarkers();
buildList();
