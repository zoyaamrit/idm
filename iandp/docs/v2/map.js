// 370 Jay Street Wayfinding — floor map with example destinations

const START = { x: 659, y: 326 }; // Elevator lobby ("You are here")

const DESTINATIONS = [
  {
    id: "lecture",
    name: "Lecture Hall",
    icon: "icon-lecture.png",
    x: 821, y: 236,
    route: [[659, 326], [821, 326], [821, 256]],
    directions: "A · From the elevator lobby, turn right and walk along the corridor. The Lecture Hall is on your left."
  },
  {
    id: "lounge",
    name: "Lounge",
    icon: "icon-lounge.png",
    x: 824, y: 441,
    route: [[659, 326], [894, 326], [894, 416], [844, 441]],
    directions: "A · From the elevator lobby, turn right and walk to the end of the corridor, then turn right. The Lounge is at the far corner."
  },
  {
    id: "media",
    name: "Media Commons",
    icon: "icon-media.png",
    x: 379, y: 406,
    route: [[659, 326], [429, 326], [429, 381], [399, 396]],
    directions: "A · From the elevator lobby, turn left and walk along the corridor. The Media Commons studios are on your left."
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
    c.setAttribute("r", 20);

    const num = document.createElementNS(SVG_NS, "text");
    num.setAttribute("x", d.x);
    num.setAttribute("y", d.y + 6);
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
    btn.innerHTML = `<img src="${d.icon}" alt=""><span class="label">${i + 1}. ${d.name}</span>`;
    btn.addEventListener("click", () => select(d.id));
    li.appendChild(btn);
    els.list.appendChild(li);
  });
}

buildMarkers();
buildList();
