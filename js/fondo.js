// ================= Estrellas =================
const starsEl = document.getElementById("stars");
for (let i = 0; i < 140; i++) {
  const s = document.createElement("span");
  s.style.left = Math.random() * 100 + "%";
  s.style.top = Math.random() * 65 + "%";
  const size = Math.random() < 0.15 ? 3 : Math.random() * 2 + 1;
  s.style.width = s.style.height = size + "px";
  s.style.setProperty("--d", 2 + Math.random() * 5 + "s");
  s.style.setProperty("--delay", -Math.random() * 5 + "s");
  starsEl.appendChild(s);
}

// ================= Ventanitas encendidas =================
const winG = document.getElementById("windows");
const buildings = [
  [120, 200, 40],
  [170, 170, 30],
  [210, 215, 50],
  [980, 180, 36],
  [1025, 150, 28],
  [1060, 205, 55],
  [1240, 190, 40],
  [1290, 225, 60],
];
buildings.forEach(([x, y, w]) => {
  for (let wy = y + 12; wy < 300; wy += 18) {
    for (let wx = x + 6; wx < x + w - 6; wx += 12) {
      if (Math.random() < 0.35) {
        const r = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "rect",
        );
        r.setAttribute("x", wx);
        r.setAttribute("y", wy);
        r.setAttribute("width", 5);
        r.setAttribute("height", 7);
        r.style.animationDelay = -Math.random() * 6 + "s";
        r.style.animationDuration = 4 + Math.random() * 8 + "s";
        winG.appendChild(r);
      }
    }
  }
});

// ================= Lluvia =================
const canvas = document.getElementById("rain");
const ctx = canvas.getContext("2d");
let drops = [];
function resize() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  drops = Array.from({ length: Math.floor(innerWidth / 6) }, newDrop);
}
function newDrop() {
  return {
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    len: 8 + Math.random() * 16,
    speed: 4 + Math.random() * 6,
    alpha: 0.1 + Math.random() * 0.35,
  };
}
function drawRain() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  ctx.lineWidth = 1;
  for (const d of drops) {
    ctx.strokeStyle = `rgba(170, 210, 255, ${d.alpha})`;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 1.5, d.y + d.len);
    ctx.stroke();
    d.y += d.speed;
    d.x -= 0.3;
    if (d.y > innerHeight) {
      Object.assign(d, newDrop(), { y: -20 });
    }
  }
  requestAnimationFrame(drawRain);
}
addEventListener("resize", resize);
resize();
drawRain();

document.getElementById("rainToggle").addEventListener("click", (e) => {
  const on = document.body.classList.toggle("no-rain");
  e.currentTarget.setAttribute("aria-pressed", String(!on));
});
document.getElementById("themeToggle").addEventListener("click", (e) => {
  const off = document.body.classList.toggle("no-stars");
  e.currentTarget.classList.toggle("active", !off);
});
document.getElementById("themeToggle").classList.add("active");

// ================= Brillo del cursor =================
const glow = document.getElementById("glow");
addEventListener("pointermove", (e) => {
  glow.style.left = e.clientX + "px";
  glow.style.top = e.clientY + "px";
});
