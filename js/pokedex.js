// ================= Pokédex (datos de pokeapi.co) =================
const DEX_API = "https://pokeapi.co/api/v2";
const DEX_TOTAL = 1025; // último número de la pokédex nacional
const DEX_TYPES = {
  normal: ["normal", "#b8bfd6"],
  fire: ["fuego", "#ff9d7a"],
  water: ["agua", "#7ab8ff"],
  electric: ["eléctrico", "#ffe08a"],
  grass: ["planta", "#8fe0a8"],
  ice: ["hielo", "#a8ecff"],
  fighting: ["lucha", "#ff9090"],
  poison: ["veneno", "#cf9cf5"],
  ground: ["tierra", "#e0c08c"],
  flying: ["volador", "#b0c4ff"],
  psychic: ["psíquico", "#ff9cc4"],
  bug: ["bicho", "#c4dc80"],
  rock: ["roca", "#d2c090"],
  ghost: ["fantasma", "#a99cf0"],
  dragon: ["dragón", "#8f9cff"],
  dark: ["siniestro", "#a3a3bd"],
  steel: ["acero", "#b5cbdc"],
  fairy: ["hada", "#ffb8e0"],
};
const dex = Object.fromEntries(
  ["Random", "Form", "Input", "Status", "Result", "Img", "Name", "Genus"]
    .concat(["Types", "Text", "Size", "Cry", "More", "MoreStatus", "MoreBody"])
    .concat(["Abilities", "Moves"])
    .map((k) => [k.toLowerCase(), document.getElementById("dex" + k)]),
);
let dexRequest = null,
  dexCurrent = null, // pokémon en pantalla
  dexMoreFor = null, // pokémon cuyo desplegable ya se pidió
  cry = null;

const inSpanish = (list) => list.findLast((x) => x.language.name === "es");

async function dexGet(path, signal) {
  const res = await fetch(DEX_API + path, { signal });
  if (!res.ok)
    throw Object.assign(new Error("HTTP " + res.status), {
      status: res.status,
    });
  return res.json();
}

// "Mr. Mime" -> "mr-mime", "Flabébé" -> "flabebe", "025" -> "25"
function dexSlug(text) {
  const slug = text
    .toLowerCase()
    .replace("♀", "-f")
    .replace("♂", "-m")
    .normalize("NFD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  return /^\d+$/.test(slug) ? String(Number(slug)) : slug;
}

function stopCry() {
  cry?.pause();
  cry = null;
}

async function loadPokemon(query) {
  dexRequest?.abort(); // solo cuenta la última búsqueda
  const request = (dexRequest = new AbortController());
  const { signal } = request;
  stopCry();
  dex.status.textContent = "buscando entre la hierba alta...";
  try {
    const species = await dexGet(`/pokemon-species/${query}`, signal);
    const p = await dexGet(`/pokemon/${species.id}`, signal);
    if (signal.aborted) return;
    showPokemon(species, p);
    dex.status.textContent = "";
  } catch (err) {
    if (signal.aborted) return;
    dex.result.hidden = true;
    dex.status.textContent =
      err.status === 404
        ? "no encontré ese pokémon. revisa el nombre o prueba con su número."
        : "no pude conectar con la pokédex. inténtalo en un ratito.";
  }
}

function typeTag(type) {
  const [label, color] = DEX_TYPES[type] || [type, "#a8d8ff"];
  const tag = document.createElement("span");
  tag.className = "dex-type";
  tag.textContent = label;
  tag.style.setProperty("--type", color);
  return tag;
}

// Ataques por nivel del juego más reciente en el que aparece el pokémon
function levelMoves(p) {
  const all = p.moves.flatMap(({ move, version_group_details }) =>
    version_group_details
      .filter((d) => d.move_learn_method.name === "level-up")
      .map((d) => ({
        name: move.name,
        level: d.level_learned_at,
        game: Number(d.version_group.url.split("/").at(-2)),
      })),
  );
  const latest = Math.max(...all.map((m) => m.game));
  return all
    .filter((m) => m.game === latest)
    .sort((a, b) => a.level - b.level);
}

function dexSpan(className, text) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  return span;
}

async function loadDexMore() {
  const p = dexCurrent;
  if (!dex.more.open || !p || dexMoreFor === p) return;
  dexMoreFor = p;
  const { signal } = dexRequest;
  dex.morebody.hidden = true;
  dex.morestatus.textContent = "leyendo la pokédex...";
  // si falla una traducción, se queda el nombre en inglés
  const info = (path) => dexGet(path, signal).catch(() => null);
  const nameOf = (data, slug) =>
    (data && inSpanish(data.names)?.name) || slug.replaceAll("-", " ");
  const moves = levelMoves(p);
  const [abilityData, moveData] = await Promise.all([
    Promise.all(p.abilities.map((a) => info(`/ability/${a.ability.name}`))),
    Promise.all(moves.map((m) => info(`/move/${m.name}`))),
  ]);
  if (signal.aborted) return;
  if (![...abilityData, ...moveData].some(Boolean)) {
    dexMoreFor = null; // permite reintentar al volver a abrir
    dex.morestatus.textContent =
      "no pude traer los datos. cierra y abre para reintentar.";
    return;
  }
  dex.abilities.replaceChildren(
    ...p.abilities.map(({ ability, is_hidden }, i) => {
      const data = abilityData[i];
      const li = document.createElement("li");
      const name = nameOf(data, ability.name) + (is_hidden ? " (oculta)" : "");
      const text = data && inSpanish(data.flavor_text_entries)?.flavor_text;
      li.append(dexSpan("dex-name", name));
      if (text) li.append(dexSpan("sub", text.replace(/\s+/g, " ")));
      return li;
    }),
  );
  dex.moves.replaceChildren(
    ...moves.map(({ name, level }, i) => {
      const data = moveData[i];
      const li = document.createElement("li");
      li.append(
        dexSpan("sub dex-level", level ? `nv. ${level}` : "evolución"),
        dexSpan("dex-name", nameOf(data, name)),
      );
      if (data?.power) li.append(dexSpan("sub", `poder ${data.power}`));
      if (data) li.append(typeTag(data.type.name));
      return li;
    }),
  );
  if (!moves.length)
    dex.moves.append(dexSpan("sub", "no hay ataques por nivel registrados."));
  dex.morestatus.textContent = "";
  dex.morebody.hidden = false;
}
dex.more.addEventListener("toggle", loadDexMore);

function showPokemon(species, p) {
  const name = inSpanish(species.names)?.name || species.name;
  dex.img.removeAttribute("src"); // no dejar la imagen anterior mientras carga
  const art =
    p.sprites.other?.["official-artwork"]?.front_default ||
    p.sprites.front_default;
  if (art) dex.img.src = art;
  dex.img.alt = name;
  dex.name.textContent = `${name} #${String(species.id).padStart(4, "0")}`;
  dex.genus.textContent = inSpanish(species.genera)?.genus || "";
  dex.types.replaceChildren(...p.types.map(({ type }) => typeTag(type.name)));
  dex.text.textContent = (
    inSpanish(species.flavor_text_entries)?.flavor_text || ""
  ).replace(/\s+/g, " ");
  // la API da decímetros y hectogramos
  const num = (n) => (n / 10).toLocaleString("es");
  dex.size.textContent = `altura ${num(p.height)} m · peso ${num(p.weight)} kg`;
  // el desplegable se cierra y se llena hasta que lo abras
  dexCurrent = p;
  dexMoreFor = null;
  dex.more.open = false;
  const sound = p.cries?.latest || p.cries?.legacy;
  dex.cry.hidden = !sound;
  dex.cry.dataset.src = sound || "";
  dex.result.hidden = false;
}

function randomPokemon() {
  dex.input.value = "";
  loadPokemon(1 + Math.floor(Math.random() * DEX_TOTAL));
}
dex.random.addEventListener("click", randomPokemon);
dex.form.addEventListener("submit", (e) => {
  e.preventDefault();
  const slug = dexSlug(dex.input.value);
  if (slug) loadPokemon(slug);
});
dex.cry.addEventListener("click", async () => {
  stopCry();
  const sound = (cry = new Audio(dex.cry.dataset.src));
  sound.volume = +volume.value * 0.6; // sigue el volumen del reproductor
  try {
    await sound.play();
  } catch {
    if (cry === sound)
      dex.status.textContent = "tu navegador no pudo reproducir este rugido.";
  }
});
