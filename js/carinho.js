const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let audio,
  lastAction = Date.now(),
  touching = false,
  lastHeart = 0,
  idleIndex = 0;
function soundReady() {
  if (state.sound && window.AudioContext) {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  }
}
function feedback(freq = 530) {
  if (
    state.haptic &&
    navigator.vibrate &&
    navigator.userActivation?.hasBeenActive
  )
    navigator.vibrate(30);
  if (!state.sound || !audio) return;
  const oscillator = audio.createOscillator(),
    gain = audio.createGain();
  oscillator.frequency.value = freq;
  gain.gain.value = 0.05;
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.35);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + 0.36);
}
function boost() {
  return state.love?.date === day() ? state.love.n : 0;
}
function installTouch() {
  const pet = $("#pet");
  const wake = () => {
    lastAction = Date.now();
    delete pet.dataset.idle;
    soundReady();
  };
  document.addEventListener("pointerdown", wake);
  document.addEventListener("keydown", wake);
  pet.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    touching = true;
    pet.setPointerCapture(e.pointerId);
    pet.dataset.cuddle = "yes";
    strokePet(e);
  };
  pet.onpointermove = strokePet;
  pet.onlostpointercapture = () => {
    touching = false;
    delete pet.dataset.cuddle;
    if (boost() < 5) {
      state.love = { date: day(), n: boost() + 1 };
      persist();
      const bar = $(".stats .heart .bar div");
      if (bar)
        bar.style.width = Math.min(100, parseFloat(bar.style.width) + 1) + "%";
    }
  };
  function strokePet(e) {
    if (!touching) return;
    const rect = pet.getBoundingClientRect();
    pet.style.setProperty(
      "--lean",
      (e.clientX - rect.left - rect.width / 2) / 20 + "deg",
    );
    if (Date.now() - lastHeart < 370) return;
    lastHeart = Date.now();
    feedback(340);
    if (reduced()) return;
    const heart = document.createElement("span");
    heart.className = "love";
    heart.textContent = "♥";
    heart.style.left = e.clientX - rect.left + "px";
    pet.append(heart);
    setTimeout(() => heart.remove(), 1200);
  }
  visibleInterval(() => {
    if (
      touching ||
      document.hidden ||
      reduced() ||
      Date.now() - lastAction < 12000 ||
      tab === 4
    )
      return;
    pet.dataset.idle =
      Date.now() - lastAction > 150000
        ? "nap"
        : ["stretch", "look", "sniff", "scratch", "yawn"][idleIndex++ % 5];
    setTimeout(() => {
      if (pet.dataset.idle !== "nap") delete pet.dataset.idle;
    }, 3200);
  }, 17500);
}
function levelUp(before, after) {
  if (Math.floor(before / 100) === Math.floor(after / 100)) return;
  const evolve =
    before < 600 && Math.floor(before / 200) !== Math.floor(after / 200);
  say("nível");
  confetti();
  feedback(780);
  if (!reduced())
    $("#pet svg").animate(
      [
        { scale: ".8" },
        { scale: "1.1", filter: "brightness(1.6)" },
        { scale: "1" },
      ],
      { duration: evolve ? 1500 : 750 },
    );
  toast(
    evolve ? "Nova evolução!" : "Nível " + (1 + Math.floor(after / 100)) + "!",
  );
}
