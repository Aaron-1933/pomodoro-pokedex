// ================= Pomodoro =================
const timerEl = document.getElementById("timer");
const ring = document.getElementById("ring");
const startBtn = document.getElementById("timerStart");
const CIRC = 2 * Math.PI * 52;
let total = 25 * 60,
  left = total,
  tInt = null;

function renderTimer() {
  const m = String(Math.floor(left / 60)).padStart(2, "0");
  const s = String(left % 60).padStart(2, "0");
  timerEl.textContent = `${m}:${s}`;
  ring.style.strokeDashoffset = CIRC * (1 - left / total);
  document.title = tInt ? `${m}:${s} · lofi` : "lofi · chill";
}
function stopTimer() {
  clearInterval(tInt);
  tInt = null;
  startBtn.textContent = "▶";
  renderTimer();
}
startBtn.addEventListener("click", () => {
  if (tInt) return stopTimer();
  startBtn.textContent = "❚❚";
  tInt = setInterval(() => {
    left--;
    if (left <= 0) {
      left = 0;
      stopTimer();
      chime();
    }
    renderTimer();
  }, 1000);
  renderTimer();
});
document.getElementById("timerReset").addEventListener("click", () => {
  stopTimer();
  left = total;
  renderTimer();
});
document.querySelectorAll(".modes .chip").forEach((b) =>
  b.addEventListener("click", () => {
    document
      .querySelectorAll(".modes .chip")
      .forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    stopTimer();
    total = left = +b.dataset.min * 60;
    renderTimer();
  }),
);
function chime() {
  if (!audio) audio = setupAudio();
  audio.ac.resume();
  audio.master.gain.setTargetAtTime(
    Math.max(+volume.value, 0.3),
    audio.ac.currentTime,
    0.05,
  );
  [76, 79, 84].forEach((n, i) =>
    playNote(midi(n), audio.ac.currentTime + i * 0.25, 1.5, 0.08),
  );
  if (!playing)
    audio.master.gain.setTargetAtTime(0, audio.ac.currentTime + 2, 0.5);
}
renderTimer();
