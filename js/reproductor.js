// ================= Reproductor (audio generado con Web Audio) =================
const stations = [
  {
    name: "rainy night radio",
    sub: "lluvia + acordes suaves",
    chords: [
      [57, 60, 64, 67],
      [53, 57, 60, 64],
      [55, 59, 62, 65],
      [52, 55, 59, 62],
    ],
    rain: 0.5,
  },
  {
    name: "blue hour beats",
    sub: "piano frío · 70 bpm",
    chords: [
      [62, 65, 69, 72],
      [58, 62, 65, 69],
      [60, 64, 67, 70],
      [57, 60, 64, 67],
    ],
    rain: 0.25,
  },
  {
    name: "ocean drift",
    sub: "pads lentos · mar lejano",
    chords: [
      [50, 57, 62, 66],
      [47, 54, 59, 62],
      [52, 59, 64, 67],
      [45, 52, 57, 61],
    ],
    rain: 0.7,
  },
];
let si = 0,
  audio = null,
  playing = false,
  chordTimer = null,
  step = 0;

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

function setupAudio() {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const master = ac.createGain();
  master.gain.value = 0;
  const analyser = ac.createAnalyser();
  analyser.fftSize = 64;
  master.connect(analyser).connect(ac.destination);

  // reverb sencillo
  const conv = ac.createConvolver();
  const len = ac.sampleRate * 3;
  const ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < len; i++)
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
  }
  conv.buffer = ir;
  const wet = ac.createGain();
  wet.gain.value = 0.5;
  conv.connect(wet).connect(master);

  // ruido de lluvia
  const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const nd = nb.getChannelData(0);
  let last = 0;
  for (let i = 0; i < nd.length; i++) {
    const w = Math.random() * 2 - 1;
    last = (last + 0.02 * w) / 1.02; // ruido marrón
    nd[i] = last * 3.5 + w * 0.04;
  }
  const noise = ac.createBufferSource();
  noise.buffer = nb;
  noise.loop = true;
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1400;
  const rainGain = ac.createGain();
  noise.connect(lp).connect(rainGain).connect(master);
  noise.start();

  // filtro "cálido" para el piano
  const tone = ac.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 1800;
  const dry = ac.createGain();
  dry.gain.value = 0.6;
  tone.connect(dry).connect(master);
  tone.connect(conv);

  return { ac, master, analyser, rainGain, tone };
}

function playNote(freq, when, dur, vel = 0.06) {
  const { ac, tone } = audio;
  const o1 = ac.createOscillator(),
    o2 = ac.createOscillator();
  o1.type = "triangle";
  o2.type = "sine";
  o1.frequency.value = freq;
  o2.frequency.value = freq * 2;
  o1.detune.value = Math.random() * 10 - 5;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(vel, when + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  const g2 = ac.createGain();
  g2.gain.value = 0.25;
  o1.connect(g).connect(tone);
  o2.connect(g2).connect(g);
  o1.start(when);
  o2.start(when);
  o1.stop(when + dur + 0.1);
  o2.stop(when + dur + 0.1);
}

function scheduleChord() {
  const st = stations[si];
  const chord = st.chords[step % st.chords.length];
  const t = audio.ac.currentTime + 0.05;
  const beat = 60 / 70;
  // bajo
  playNote(midi(chord[0] - 12), t, beat * 4, 0.08);
  // acorde arpegiado suave, con swing
  chord.forEach((n, i) => playNote(midi(n), t + i * 0.06, beat * 3.5, 0.045));
  // melodía aleatoria
  for (let b = 0; b < 4; b++) {
    if (Math.random() < 0.55) {
      const n = chord[Math.floor(Math.random() * chord.length)] + 12;
      playNote(
        midi(n),
        t + b * beat + (b % 2 ? beat * 0.12 : 0),
        beat * 1.5,
        0.03,
      );
    }
  }
  step++;
}

const playBtn = document.getElementById("play");
const vinyl = document.getElementById("vinyl");
const volume = document.getElementById("volume");
const bars = [...document.querySelectorAll("#bars i")];

function setStation(i) {
  si = (i + stations.length) % stations.length;
  document.getElementById("trackName").textContent = stations[si].name;
  document.getElementById("trackSub").textContent = stations[si].sub;
  step = 0;
  if (audio)
    audio.rainGain.gain.setTargetAtTime(
      stations[si].rain,
      audio.ac.currentTime,
      0.5,
    );
}

function togglePlay() {
  if (!audio) {
    audio = setupAudio();
    setStation(si);
  }
  playing = !playing;
  const now = audio.ac.currentTime;
  if (playing) {
    audio.ac.resume();
    audio.master.gain.setTargetAtTime(+volume.value, now, 0.6);
    scheduleChord();
    chordTimer = setInterval(scheduleChord, (60 / 70) * 4 * 1000);
    playBtn.textContent = "❚❚";
  } else {
    audio.master.gain.setTargetAtTime(0, now, 0.4);
    clearInterval(chordTimer);
    playBtn.textContent = "▶";
  }
  vinyl.classList.toggle("playing", playing);
}
playBtn.addEventListener("click", togglePlay);
document
  .getElementById("next")
  .addEventListener("click", () => setStation(si + 1));
document
  .getElementById("prev")
  .addEventListener("click", () => setStation(si - 1));
volume.addEventListener("input", () => {
  if (audio && playing)
    audio.master.gain.setTargetAtTime(+volume.value, audio.ac.currentTime, 0.1);
});

const freqData = new Uint8Array(32);
(function animateBars() {
  if (audio && playing) {
    audio.analyser.getByteFrequencyData(freqData);
    bars.forEach(
      (b, i) =>
        (b.style.height = Math.max(12, (freqData[i + 1] / 255) * 100) + "%"),
    );
  } else {
    bars.forEach(
      (b, i) =>
        (b.style.height = 12 + Math.sin(Date.now() / 900 + i) * 4 + "%"),
    );
  }
  requestAnimationFrame(animateBars);
})();
