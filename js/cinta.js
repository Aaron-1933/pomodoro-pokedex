// ================= Cinta: frases y actividades =================
// Lo que escribes en la página se guarda en el navegador.
// Si no hay nada escrito, la cinta muestra este mensaje:
const mensajeVacio = "escribe aquí abajo lo que no quieres olvidar";
let ribbon = { items: [] };
try {
  const saved = JSON.parse(localStorage.getItem("lofi-cinta"));
  if (Array.isArray(saved?.items)) ribbon.items = saved.items;
} catch {}
const saveRibbon = () => {
  try {
    localStorage.setItem("lofi-cinta", JSON.stringify(ribbon));
  } catch {}
};

const track = document.getElementById("marqueeTrack");
const ribbonList = document.getElementById("ribbonList");
const ribbonInput = document.getElementById("ribbonInput");
const urgentBtn = document.getElementById("ribbonUrgent");

// Los urgentes van primero
const sortedItems = () =>
  [...ribbon.items].sort((a, b) => Number(b.urgent) - Number(a.urgent));

function buildGroup(entries) {
  const g = document.createElement("div");
  g.className = "marquee-group";
  entries.forEach(({ text, urgent }) => {
    const name = document.createElement("span");
    name.className = "marquee-name";
    name.classList.toggle("urgent", !!urgent);
    name.textContent = urgent ? `⚡ ${text}` : text;
    const sep = document.createElement("span");
    sep.className = "marquee-sep";
    sep.textContent = "✦";
    g.append(name, sep);
  });
  return g;
}

function renderMarquee() {
  const entries = sortedItems();
  if (!entries.length) entries.push({ text: mensajeVacio });
  // Repite el grupo hasta llenar la cinta y lo duplica para un loop sin cortes
  const first = buildGroup(entries);
  track.replaceChildren(first);
  const width = track.parentElement.clientWidth;
  const reps = Math.max(1, Math.ceil(width / (first.offsetWidth || width)));
  for (let i = 1; i < reps * 2; i++) {
    const copy = first.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.appendChild(copy);
  }
  track.style.setProperty("--speed", track.scrollWidth / 2 / 60 + "s"); // ~60px por segundo
}

function renderRibbon() {
  ribbonList.replaceChildren(
    ...sortedItems().map((item) => {
      const li = document.createElement("li");
      li.classList.toggle("urgent", item.urgent);
      const label = document.createElement("button");
      label.type = "button";
      label.textContent = item.urgent ? `⚡ ${item.text}` : item.text;
      label.title = item.urgent ? "Quitar urgente" : "Marcar como urgente";
      label.setAttribute("aria-pressed", String(item.urgent));
      label.addEventListener("click", () => {
        item.urgent = !item.urgent;
        updateRibbon();
      });
      const del = document.createElement("button");
      del.type = "button";
      del.textContent = "×";
      del.setAttribute("aria-label", `Quitar de la cinta: ${item.text}`);
      del.addEventListener("click", () => {
        ribbon.items = ribbon.items.filter((x) => x !== item);
        updateRibbon();
      });
      li.append(label, del);
      return li;
    }),
  );
  renderMarquee();
}
function updateRibbon() {
  saveRibbon();
  renderRibbon();
}

document.getElementById("ribbonForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = ribbonInput.value.trim();
  if (!text) return;
  const urgent = urgentBtn.getAttribute("aria-pressed") === "true";
  ribbon.items.push({ text, urgent });
  ribbonInput.value = "";
  urgentBtn.setAttribute("aria-pressed", "false");
  updateRibbon();
});
urgentBtn.addEventListener("click", () => {
  const on = urgentBtn.getAttribute("aria-pressed") === "true";
  urgentBtn.setAttribute("aria-pressed", String(!on));
  ribbonInput.focus();
});
renderRibbon();
// Recalcula el ancho cuando cargan las fuentes o cambia la ventana
document.fonts?.ready.then(renderMarquee);
let marqueeResize;
addEventListener("resize", () => {
  clearTimeout(marqueeResize);
  marqueeResize = setTimeout(renderMarquee, 200);
});
