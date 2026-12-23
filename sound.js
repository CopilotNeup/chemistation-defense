// Soundtrack and effects edited from the supplied clip. The data script keeps
// everything local, including when the game runs directly from a file.
(() => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const clips = window.chemiClips;
  if (!Audio || !clips) return;

  const lesson = document.querySelector("#lesson");
  const work = document.querySelector("#work");
  let context, music, effects, bank, pendingCue;
  const voices = new Set();

  function decode(encoded) {
    const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
    return context.decodeAudioData(bytes.buffer);
  }

  // The same loop keeps its place while the reader moves between pages.
  function mix() {
    if (!music) return;
    const level = lesson.hidden ? 0.46 : work.classList.contains("repair") ? 0.36 : 0.26;
    music.gain.setTargetAtTime(level, context.currentTime, 0.15);
  }

  function loadClips() {
    decode(clips.effects).then(buffer => {
      bank = buffer;
      if (pendingCue && !document.hidden) play(...pendingCue);
      pendingCue = null;
    }).catch(() => console.warn("ChemiStation could not decode the sound effects."));
    decode(clips.loop).then(buffer => {
      const loop = context.createBufferSource();
      loop.buffer = buffer;
      loop.loop = true;
      loop.connect(music);
      loop.start();
      mix();
    }).catch(() => console.warn("ChemiStation could not decode the music."));
  }

  // Start from a tap or keypress, never from a page load. Resume the existing
  // context on mobile instead of creating another loop on the next tap.
  function start() {
    if (document.hidden) return;
    if (!context) {
      try { context = new Audio(); } catch { return; }
      music = context.createGain();
      effects = context.createGain();
      music.gain.value = 0;
      effects.gain.value = 0.40;
      music.connect(context.destination);
      effects.connect(context.destination);
      loadClips();
    }
    if (context.state !== "running") context.resume().catch(() => {});
  }

  function play(name, rate = 1) {
    if (!context || document.hidden) return;
    if (!bank) {
      pendingCue = [name, rate];
      return;
    }
    // All eight sounds share one WAV. Stop the oldest tail on rapid taps.
    if (voices.size >= 3) {
      const oldest = voices.values().next().value;
      oldest.stop();
      voices.delete(oldest);
    }
    const [offset, duration] = clips.slices[name];
    const voice = context.createBufferSource();
    voice.buffer = bank;
    voice.playbackRate.value = rate;
    voice.connect(effects);
    voice.onended = () => voices.delete(voice);
    voices.add(voice);
    voice.start(0, offset, duration);
  }

  // Puzzle buttons set data-cue in their own click handlers, before bubbling.
  document.addEventListener("click", event => {
    start();
    const target = event.target.closest("button, a");
    if (!target) return;
    if (target.dataset.cue) play(target.dataset.cue);
    else if (target.matches("[aria-disabled]")) play("lock");
    else if (target.matches("#samples button")) {
      play("tap", { Cu: 0.78, Al: 1, C: 1.26 }[target.textContent]);
    } else if (target.id === "states") {
      play(target.textContent === "Show states" ? "back" : "open");
    } else if (target.matches("#previous, #home")) play("back");
    else if (target.id === "next" &&
      (!target.hash.includes("/") || work.querySelector(".repair .result"))) play("finish");
    else if (target.matches("#lesson-mode, #puzzle, .topic")) play("open");
    else play("tap");
  });
  document.addEventListener("input", event => {
    if (event.target.id !== "amount") return;
    start();
    play("tap", [0.84, 1, 1.26][event.target.valueAsNumber]);
  });
  document.addEventListener("keydown", event => {
    if (!event.repeat) start();
  });
  const observer = new MutationObserver(mix);
  observer.observe(lesson, { attributes: true, attributeFilter: ["hidden"] });
  observer.observe(work, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", () => {
    if (!context) return;
    if (document.hidden) {
      pendingCue = null;
      context.suspend().catch(() => {});
    } else start();
  });
})();
