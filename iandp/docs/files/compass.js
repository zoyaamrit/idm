// Grand Central Wayfinding — compass to nearest exit
// Exit coordinates are approximate street-level entrances.

const EXITS = [
  { id: "42nd",       name: "42nd Street Main Entrance", lat: 40.75200, lon: -73.97725 },
  { id: "vanderbilt", name: "Vanderbilt Avenue",         lat: 40.75300, lon: -73.97850 },
  { id: "lexington",  name: "Lexington Avenue",          lat: 40.75160, lon: -73.97610 },
  { id: "park45",     name: "Park Avenue & 45th Street", lat: 40.75430, lon: -73.97660 }
];

// Used when the device can't share its location (centre of the Main Concourse)
const FALLBACK_POSITION = { lat: 40.75273, lon: -73.97723 };

const state = {
  position: null,
  usingFallback: false,
  heading: 0,          // degrees clockwise from north the device is facing
  hasHeading: false,
  selectedId: null     // null = automatically use nearest
};

const els = {
  rose: document.getElementById("rose"),
  arrow: document.getElementById("arrow"),
  name: document.getElementById("target-name"),
  meta: document.getElementById("target-meta"),
  status: document.getElementById("status"),
  list: document.getElementById("exit-list"),
  enable: document.getElementById("enable-compass"),
  nearest: document.getElementById("use-nearest")
};

// ---------- Geometry ----------
const toRad = d => d * Math.PI / 180;
const toDeg = r => r * 180 / Math.PI;

function distanceMetres(a, b) {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function bearingDegrees(a, b) {
  const y = Math.sin(toRad(b.lon - a.lon)) * Math.cos(toRad(b.lat));
  const x = Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) -
            Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(toRad(b.lon - a.lon));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

const compassWord = deg =>
  ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"][Math.round(deg / 45) % 8];

function nearestExit(pos) {
  return EXITS.reduce((best, e) =>
    distanceMetres(pos, e) < distanceMetres(pos, best) ? e : best);
}

// ---------- Rendering ----------
function currentTarget() {
  if (!state.position) return null;
  return state.selectedId
    ? EXITS.find(e => e.id === state.selectedId)
    : nearestExit(state.position);
}

function render() {
  const target = currentTarget();
  if (!target) return;

  const bearing = bearingDegrees(state.position, target);
  const dist = Math.round(distanceMetres(state.position, target));
  const heading = state.hasHeading ? state.heading : 0;

  // Rose turns so "N" points to true north; arrow points at the exit.
  els.rose.style.transform = `rotate(${-heading}deg)`;
  els.arrow.style.transform = `rotate(${bearing - heading}deg)`;

  els.name.textContent = target.name;
  els.meta.textContent = `About ${dist} m to the ${compassWord(bearing)}` +
    (state.selectedId ? "" : " · nearest exit");

  els.nearest.hidden = !state.selectedId;
  renderList();
}

function renderList() {
  const auto = state.position ? nearestExit(state.position) : null;
  const activeId = state.selectedId || (auto && auto.id);

  els.list.innerHTML = "";
  EXITS.forEach(exit => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.setAttribute("aria-pressed", exit.id === activeId ? "true" : "false");
    const dist = state.position ? `${Math.round(distanceMetres(state.position, exit))} m` : "";
    btn.innerHTML = `<span class="label">${exit.name}</span><span class="dist">${dist}</span>`;
    btn.addEventListener("click", () => {
      state.selectedId = exit.id;
      render();
    });
    li.appendChild(btn);
    els.list.appendChild(li);
  });
}

function setStatus() {
  const parts = [];
  if (state.usingFallback) parts.push("Location unavailable — showing directions from the Main Concourse.");
  if (!state.hasHeading) parts.push("Compass off — the arrow is drawn with north at the top. Enable the compass to have it follow your phone.");
  else parts.push("Compass active — hold your phone flat and follow the green arrow.");
  els.status.textContent = parts.join(" ");
}

// ---------- Location ----------
function useFallback() {
  state.position = { ...FALLBACK_POSITION };
  state.usingFallback = true;
  setStatus();
  render();
}

function startLocation() {
  if (!("geolocation" in navigator)) return useFallback();

  // Show something straight away, then refine once GPS answers
  useFallback();

  navigator.geolocation.watchPosition(
    pos => {
      state.position = { lat: pos.coords.latitude, lon: pos.coords.longitude };
      state.usingFallback = false;
      setStatus();
      render();
    },
    () => { /* keep fallback */ },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
  );
}

// ---------- Orientation ----------
function onOrientation(e) {
  let heading = null;
  if (typeof e.webkitCompassHeading === "number") {
    heading = e.webkitCompassHeading;           // iOS: already clockwise from north
  } else if (e.absolute && typeof e.alpha === "number") {
    heading = (360 - e.alpha) % 360;            // Android absolute: alpha is counter-clockwise
  }
  if (heading === null) return;

  state.heading = heading;
  if (!state.hasHeading) {
    state.hasHeading = true;
    els.enable.hidden = true;
    setStatus();
  }
  render();
}

async function enableCompass() {
  try {
    if (typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function") {
      const result = await DeviceOrientationEvent.requestPermission(); // iOS 13+
      if (result !== "granted") {
        els.status.textContent = "Compass permission was declined. The arrow stays north-up.";
        return;
      }
    }
    if ("ondeviceorientationabsolute" in window) {
      window.addEventListener("deviceorientationabsolute", onOrientation);
    } else {
      window.addEventListener("deviceorientation", onOrientation);
    }
    setTimeout(() => {
      if (!state.hasHeading) {
        els.status.textContent = "No compass sensor found on this device. The arrow stays north-up.";
      }
    }, 2000);
  } catch {
    els.status.textContent = "Compass could not be started. The arrow stays north-up.";
  }
}

// ---------- Init ----------
els.enable.addEventListener("click", enableCompass);
els.nearest.addEventListener("click", () => {
  state.selectedId = null;
  render();
});

startLocation();
