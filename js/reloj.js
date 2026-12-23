// ================= Reloj + saludo + frases =================
const quotes = [
  "respira hondo, todo va a estar bien.",
  "un paso pequeño sigue siendo un paso.",
  "está bien ir despacio.",
  "la lluvia también hace crecer las flores.",
  "hoy solo tienes que hacer lo que puedas.",
  "tu calma es tu superpoder.",
  "descansar también es avanzar.",
  "una taza de té y a seguir ☕",
];
const clockEl = document.getElementById("clock");
const dateEl = document.getElementById("date");
const greetEl = document.getElementById("greeting");
function tick() {
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString("es", {
    hour: "2-digit",
    minute: "2-digit",
  });
  dateEl.textContent = now.toLocaleDateString("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const h = now.getHours();
  greetEl.textContent =
    h < 6
      ? "noche tranquila"
      : h < 12
        ? "buenos días"
        : h < 19
          ? "buenas tardes"
          : "buenas noches";
}
tick();
setInterval(tick, 1000);

const quoteEl = document.getElementById("quote");
let qi = 0;
setInterval(() => {
  quoteEl.classList.add("fade");
  setTimeout(() => {
    qi = (qi + 1) % quotes.length;
    quoteEl.textContent = quotes[qi];
    quoteEl.classList.remove("fade");
  }, 800);
}, 9000);
