// Edit the lesson wording here. Each item in "steps" is one screen.
// Chemistry and displayed rounding follow Stoic-handout (1).pdf, page 4.
// The introduction uses the examples on pages 1, 2 and 4.
const basics = { lab: "scale" };
const reaction = {
  heading: "How do you read a reaction?",
  diagram: "sides",
  lines: ["Reactants are what you start with.", "Products are what you make."]
};
const coefficients = {
  heading: "Look at the numbers in front!",
  diagram: "numbers",
  lines: ["These numbers are called coefficients.", "For every 2 mol of Al, you need 6 mol of HCl."]
};
const ratioLab = { lab: "ratio" };
const convertMoles = {
  lines: ["To find moles of HCl, put mol Al on the bottom so it cancels out."],
  given: "0.0693 mol Al", numerator: "6 mol HCl", denominator: "2 mol Al",
  result: "0.208 mol HCl"
};
// Both chapters use the same progress bar and navigation.
const ratioSteps = [
  basics, reaction, coefficients, ratioLab,
  { diagram: "question", lines: ["How many moles of HCl react with 2 moles of Al?"] },
  { diagram: "numbers", lines: ["2 mol of Al react with 6 mol of HCl.", "The mole ratio of HCl to Al is 6 to 2."] }
];
const massSteps = [
  {
    heading: "What's molar mass?",
    diagram: "mass",
    lines: ["Molar mass tells you the mass of one mole of a substance.", "One mole of aluminum weighs 26.98 g."]
  },
  { lines: ["You have 1.87 g of Al.", "How many moles of Al is that?"], diagram: "given" },
  {
    lines: ["One mole of Al has a mass of 26.98 g."],
    given: "1.87 g Al", numerator: "1 mol Al", denominator: "26.98 g Al",
    result: "0.0693 mol Al"
  },
  { ...convertMoles, heading: "How much HCl reacts with that Al?" },
  {
    lines: ["How many grams of HCl is that?"],
    given: "0.208 mol HCl", numerator: "36.46 g HCl", denominator: "1 mol HCl",
    result: "7.58 g HCl"
  },
  {
    lines: ["The solution is 28.0% HCl by mass.", "How much solution do you need?"],
    given: "7.58 g HCl", numerator: "100 g solution", denominator: "28 g HCl",
    result: "27.1 g solution"
  },
  {
    lines: ["The density is 1.14 g/mL.", "What volume of solution do you need?"],
    given: "27.1 g solution", numerator: "1 mL", denominator: "1.14 g",
    result: "23.8 mL of solution"
  }
];
const steps = [...ratioSteps, ...massSteps];

const game = document.querySelector("#game");
const menu = document.querySelector("#menu");
const modes = document.querySelector("#modes");
const lesson = document.querySelector("#lesson");
const work = document.querySelector("#work");
const next = document.querySelector("#next");
const previous = document.querySelector("#previous");
const progress = document.querySelector("#progress");
const states = document.querySelector("#states");
// Only hide the parenthesized state labels. Keep formula subscripts and coefficients.
function setStatesHidden(hidden) {
  lesson.classList.toggle("hide-states", hidden);
  states.textContent = hidden ? "Show states" : "Hide states";
}
try {
  setStatesHidden(localStorage.getItem("chemi.hideStates") === "yes");
} catch { setStatesHidden(false); }
states.onclick = () => {
  const hidden = !lesson.classList.contains("hide-states");
  setStatesHidden(hidden);
  try { localStorage.setItem("chemi.hideStates", hidden ? "yes" : "no"); }
  catch { /* The switch still works when browser storage is unavailable. */ }
};
const lockHint = document.querySelector("#lock-hint");
const puzzleButton = document.querySelector("#puzzle");
let finished = false;
let mastered = 0;
// Progress stays on this device, even when the file is opened offline.
try {
  finished = localStorage.getItem("chemi.lessonDone") === "yes";
  const saved = Number(localStorage.getItem("chemi.repairs"));
  if (finished && Number.isInteger(saved) && saved >= 0 && saved <= 5) mastered = saved;
} catch { /* Storage is optional in private browsers. */ }

function saveProgress() {
  try {
    if (finished) localStorage.setItem("chemi.lessonDone", "yes");
    localStorage.setItem("chemi.repairs", String(mastered));
  } catch { /* The current game still works without storage. */ }
}
// Keep a student's demo choices when they go back one slide.
const samples = {
  Cu: ["63.55", "#ffd592", "#f38a4b", "#aa4026"],
  C: ["12.011", "#a1afcd", "#4a577d", "#24324a"],
  Al: ["26.98", "#ffffff", "#bed9eb", "#6594b3"]
};
let sample = "Cu";
let aluminum = 1;

function setSample(symbol) {
  if (symbol !== "Cu") {
    document.querySelector(".tip").textContent = "Same atom count, different mass!";
  } else {
    document.querySelector(".tip").textContent = "Click to switch samples; check what changes!";
  }
  sample = symbol;
  const [grams, light, mid, dark] = samples[symbol];
  const metal = document.querySelector("#sample");
  metal.style.setProperty("--light", light);
  metal.style.setProperty("--mid", mid);
  metal.style.setProperty("--dark", dark);
  document.querySelector("#weight").textContent = grams + " g";
  document.querySelector("#symbol").textContent = symbol;
  for (const button of work.querySelectorAll("#samples button")) {
    button.setAttribute("aria-pressed", button.textContent === symbol);
  }
}

// The two coefficients from the handout give 6 mol HCl for every 2 mol Al.
function updateRatio() {
  const slider = document.querySelector("#amount");
  aluminum = slider.valueAsNumber;
  const hcl = aluminum * 6 / 2;
  slider.setAttribute("aria-valuetext", aluminum + " mol Al and " + hcl + " mol HCl");
  for (const [id, count, capacity, symbol] of [["al", aluminum, 2, "Al"], ["hcl", hcl, 6, "HCl"]]) {
    document.querySelector("#" + id + "-count").textContent = count + " mol " + symbol;
    const blocks = document.querySelector("#" + id + "-blocks");
    blocks.replaceChildren();
    for (let i = 0; i < capacity; i++) {
      const block = document.createElement("span");
      if (i < count) block.className = "filled";
      blocks.append(block);
    }
  }
}

function openLab(lab) {
  work.append(document.querySelector("#" + lab + "-lab").content.cloneNode(true));
  if (lab === "scale") {
    for (const button of work.querySelectorAll("#samples button")) {
      button.onclick = () => setSample(button.textContent);
    }
    setSample(sample);
  } else {
    const slider = document.querySelector("#amount");
    slider.value = aluminum;
    slider.oninput = updateRatio;
    updateRatio();
  }
}

function drawDiagram(type) {
  const diagram = document.createElement("div");
  diagram.className = "diagram " + type;
  if (type === "mass" || type === "given") {
    const known = type === "mass";
    diagram.innerHTML = known
      ? '<b>1 mol Al</b><span>=</span><b>26.98 g Al</b>'
      : '<b>1.87 g Al</b><span class="conversion-arrow" role="img" aria-label="converts to"></span><b>? mol Al</b>';
  } else {
    if (type === "sides") {
      // Start with the shorter reaction from page 2 of the handout.
      diagram.innerHTML = '<div>H<sub>2</sub><span class="state">(g)</span> + Cl<sub>2</sub><span class="state">(g)</span><small>Reactants</small></div>' +
        '<span>→</span><div>2HCl<span class="state">(g)</span><small>Products</small></div>';
    } else {
      diagram.innerHTML = '<div><b>2</b>Al<span class="state">(s)</span> + <b>6</b>HCl<span class="state">(aq)</span></div>' +
        '<span>→</span><div>2AlCl<sub>3</sub><span class="state">(aq)</span> + 3H<sub>2</sub><span class="state">(g)</span></div>';
    }
  }
  work.append(diagram);
}

// Each Canva page is 1366 × 1856. Keep the interactive middle band readable
// on laptops and allow vertical scrolling to the full sky and ground.
function fitPage() {
  const page = game.querySelector("section:not([hidden])");
  // On small screens CSS uses the available space directly, including rotation.
  if (getComputedStyle(game).getPropertyValue("--touch-layout").trim() === "1") {
    for (const section of game.querySelectorAll("section")) section.style.removeProperty("transform");
    game.removeAttribute("style");
    return;
  }
  const height = window.innerHeight;
  const preferred = page === menu
    ? Math.max(0.34, height / 1856, Math.min(0.47, height / 1680))
    : Math.max(height / 1856, Math.min(0.65, height / 850));
  const scale = Math.min(document.documentElement.clientWidth / 1366, preferred);
  page.style.transform = "scale(" + scale + ")";
  game.style.width = Math.round(1366 * scale) + "px";
  game.style.height = Math.round(1856 * scale) + "px";
  game.style.marginTop = Math.max(0, (height - 1856 * scale) / 2) + "px";
  if (page !== menu) window.scrollTo(0, Math.max(0, 928 * scale - height / 2));
}

function showStep(step) {
  work.replaceChildren();
  work.className = "panel " + (step.lab || "");
  if (step.lab) return openLab(step.lab);
  if (step.heading) {
    const heading = document.createElement("h3");
    heading.textContent = step.heading;
    work.append(heading);
  }
  if (step.diagram) drawDiagram(step.diagram);
  for (const line of step.lines) {
    const paragraph = document.createElement("p");
    paragraph.textContent = line;
    work.append(paragraph);
  }
  if (!step.given) return;

  const math = document.createElement("div");
  math.className = "math";
  math.setAttribute("role", "img");
  math.setAttribute("aria-label", step.given + " times " + step.numerator + " divided by " + step.denominator);
  // Cross out only the matching units, never the numbers.
  const unit = step.denominator.split(" ").slice(1).join(" ");
  function quantity(value) {
    const part = document.createElement("span");
    const start = value.indexOf(" " + unit);
    const cancelled = document.createElement("s");
    cancelled.textContent = unit;
    part.append(value.slice(0, start + 1), cancelled, value.slice(start + 1 + unit.length));
    return part;
  }
  const fraction = document.createElement("span");
  fraction.className = "fraction";
  const numerator = document.createElement("span");
  numerator.textContent = step.numerator;
  fraction.append(numerator, quantity(step.denominator));
  math.append(quantity(step.given), " × ", fraction);
  const answer = document.createElement("p");
  answer.className = "result";
  answer.textContent = "≈ " + step.result;
  work.append(math, answer);
}

// Each repair uses a conversion already shown in the lesson. Only the puzzle
// inserts a mistake. The correct tiles and result always come from the lesson.
const repairs = [
  {
    goal: "Convert 1.87 g Al to mol Al.",
    hint: "1 mol Al weighs 26.98 g.",
    why: "Grams cancel!",
    errors: [["denominator", "26.98 mol Al", "1 g Al"], ["numerator", "1 g Al", "2 mol Al"]]
  },
  {
    goal: "Convert 0.0693 mol Al to mol HCl.",
    hint: "2 mol Al react with 6 mol HCl.",
    why: "mol Al cancels!",
    errors: [["numerator", "2 mol HCl", "6 mol Al"], ["denominator", "6 mol Al", "2 mol HCl"]]
  },
  {
    goal: "Convert 0.208 mol HCl to g HCl.",
    hint: "1 mol HCl weighs 36.46 g.",
    why: "mol HCl cancels!",
    errors: [["given", "0.208 g HCl", "0.0693 mol HCl"], ["numerator", "36.46 mol HCl", "26.98 g HCl"]]
  },
  {
    goal: "Find the mass of the 28.0% solution.",
    hint: "100 g of solution has 28 g HCl.",
    why: "g HCl cancels!",
    errors: [["denominator", "100 g HCl", "28 g solution"], ["given", "7.58 g solution", "7.58 mol HCl"]]
  },
  {
    goal: "Find the volume at 1.14 g/mL.",
    hint: "1 mL of solution weighs 1.14 g.",
    why: "Grams cancel!",
    errors: [["numerator", "1 g", "1.14 mL"], ["denominator", "1.14 mL", "1 g"]]
  }
];
const conversions = massSteps.filter(step => step.given);
let replay = false;
let round = 0;

function showPuzzle(topic, retry = false) {
  const total = repairs.length;
  const done = round === total;
  document.querySelector("#topic-title").textContent = "Puzzle";
  progress.textContent = Math.min(round + 1, total) + " / " + total;
  progress.style.setProperty("--done", (100 * Math.min(round + 1, total) / total) + "%");
  previous.textContent = "BACK";
  previous.href = topic;
  states.hidden = true;
  next.hidden = true;
  next.onclick = null;
  next.href = topic + "/puzzle";
  work.replaceChildren();
  work.className = "panel repair";
  const heading = document.createElement("h3");
  heading.tabIndex = -1;
  const goal = document.createElement("p");
  work.append(heading, goal);

  function revealNext(label, action) {
    next.hidden = false;
    next.textContent = label;
    next.onclick = event => {
      event.preventDefault();
      action();
    };
  }
  if (done) {
    heading.textContent = "Puzzle complete!";
    goal.textContent = "You fixed all 5 conversions!";
    const result = document.createElement("p");
    result.className = "result";
    result.textContent = "1.87 g Al → 23.8 mL of solution";
    work.append(result);
    revealNext("REPLAY", () => {
      replay = true;
      round = 0;
      showPuzzle(topic);
    });
    heading.focus({preventScroll:true});
    return;
  }

  const puzzle = repairs[round];
  const answer = conversions[round];
  const [wrong, mistake, distractor] = puzzle.errors[Number(retry !== replay)];
  let helped = false;
  heading.textContent = "Find the error!";
  goal.textContent = puzzle.goal;
  const board = document.createElement("div");
  board.className = "repair-board";
  const message = document.createElement("p");
  message.className = "repair-note";
  message.textContent = "Tap the tile that needs fixing.";
  const choices = document.createElement("div");
  choices.className = "repair-choices";
  const tiles = {};
  const labels = {given: "Given", numerator: "Numerator", denominator: "Denominator"};
  for (const key of Object.keys(labels)) {
    const tile = document.createElement("button");
    tile.className = key;
    tile.textContent = key === wrong ? mistake : answer[key];
    tile.setAttribute("aria-label", labels[key] + ", " + tile.textContent);
    tile.onclick = () => {
      if (key !== wrong) {
        helped = true;
        tile.dataset.cue = "retry";
        message.textContent = "That tile fits. " + puzzle.hint;
        return;
      }
      tile.dataset.cue = "found";
      for (const t of Object.values(tiles)) t.disabled = true;
      tile.textContent = "?";
      tile.setAttribute("aria-label", labels[key] + ", missing");
      tile.classList.add("missing");
      heading.textContent = "What goes here?";
      message.textContent = "";
      const options = [answer[key], distractor];
      if (Math.random() < 0.5) options.reverse();
      for (const option of options) {
        const pick = document.createElement("button");
        pick.textContent = option;
        pick.onclick = () => {
          if (option !== answer[key]) {
            helped = true;
            pick.dataset.cue = "retry";
            message.textContent = puzzle.hint;
            return;
          }
          pick.dataset.cue = "fixed";
          choices.replaceChildren();
          tile.className = key + " fixed";
          tile.textContent = option;
          tile.setAttribute("aria-label", labels[key] + ", " + option);
          heading.textContent = "You got it!";
          message.textContent = puzzle.why + " You get " + answer.result + ".";
          if (helped) {
            message.textContent += " Try it without a hint!";
            revealNext("RETRY", () => showPuzzle(topic, !retry));
          } else {
            mastered = Math.max(mastered, round + 1);
            saveProgress();
            revealNext("NEXT", () => { round++; showPuzzle(topic); });
          }
          next.focus({preventScroll:true});
        };
        choices.append(pick);
      }
      choices.firstChild.focus({preventScroll:true});
    };
    tiles[key] = tile;
    board.append(tile);
  }
  work.append(board, choices, message);
  heading.focus({preventScroll:true});
}

// Keep bookmarks from the separate Mass-Mole lesson working after the merge.
function showPage() {
  lockHint.hidden = true;
  const legacy = location.hash.match(/^#mass(?:\/(\d+))?$/);
  if (legacy) {
    const oldPages = [0, 1, 7, 8, 9, 2, 3, 4, 10, 11, 12, 13];
    const page = oldPages[Number(legacy[1])];
    history.replaceState(null, "", page ? "#ratio/" + page : "#ratio");
  }
  const route = location.hash.match(/^#(ratio|mass-mole)(?:\/(\d+|puzzle))?$/);
  const massEntry = route?.[1] === "mass-mole";
  const topic = massEntry ? "#mass-mole" : "#ratio";
  const number = Number(route?.[2]);
  const step = steps[number - 1];
  menu.hidden = Boolean(route);
  const playing = route?.[2] === "puzzle" && finished;
  modes.hidden = !route || Boolean(step) || playing;
  lesson.hidden = !step && !playing;
  next.hidden = false;
  next.textContent = "NEXT";

  if (playing) {
    replay = false;
    round = mastered;
    showPuzzle(topic);
  } else if (step) {
    document.querySelector("#topic-title").textContent =
      number <= ratioSteps.length ? "Mole Ratio" : "Mass-Mole";
    progress.textContent = number + " / " + steps.length;
    progress.style.setProperty("--done", (100 * number / steps.length) + "%");
    previous.textContent = number === 1 ? "BACK" : "PREVIOUS";
    previous.href = number === 1 ? topic : topic + "/" + (number - 1);
    next.href = number === steps.length ? topic : topic + "/" + (number + 1);
    next.onclick = () => {
      if (number === steps.length) {
        finished = true;
        saveProgress();
      }
    };
    showStep(step);
    states.hidden = !work.querySelector(".state");
  } else if (route) {
    document.querySelector("#selected-topic").textContent = massEntry ? "Mass-Mole" : "Mole Ratio";
    document.querySelector("#lesson-mode").href = topic + "/" + (massEntry ? ratioSteps.length + 1 : 1);
    if (finished) {
      puzzleButton.removeAttribute("aria-disabled");
      puzzleButton.removeAttribute("aria-describedby");
    }
    puzzleButton.onclick = () => {
      if (finished) location.hash = topic + "/puzzle";
    };
    lockHint.textContent = finished ? "Practice Mode is still in progress." : "Finish the lesson first.";
  }
  window.scrollTo(0, 0);
  fitPage();
  if (route && !playing) document.querySelector(step ? "#topic-title" : "#selected-topic").focus({preventScroll:true});
}

// Keep the locked modes focusable so keyboard and touch users get the hint too.
for (const button of document.querySelectorAll('#mode-panel [aria-disabled]')) {
  function showHint() {
    lockHint.hidden = !button.hasAttribute("aria-disabled");
  }
  button.addEventListener("pointerenter", showHint);
  button.addEventListener("focus", showHint);
  button.addEventListener("click", showHint);
  button.addEventListener("pointerleave", event => {
    if (event.pointerType !== "touch") lockHint.hidden = true;
  });
  button.addEventListener("blur", () => { lockHint.hidden = true; });
}
document.addEventListener("pointerdown", event => {
  if (!event.target.closest("[aria-disabled]")) lockHint.hidden = true;
});

window.addEventListener("resize", fitPage);
window.addEventListener("hashchange", showPage);
window.addEventListener("keydown", event => {
  if (event.key === "Escape" && !lockHint.hidden) {
    lockHint.hidden = true;
    return;
  }
  if (event.target.matches("input:not([type=range])") || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target.matches("[type=range]") && event.key.startsWith("Arrow")) return;
  if (event.key === "Escape") {
    location.hash = lesson.hidden ? "" : location.hash.split("/")[0];
  } else if (!lesson.hidden && !next.hidden && event.key === "ArrowRight") {
    next.click();
  } else if (!lesson.hidden && event.key === "ArrowLeft") {
    previous.click();
  }
});
showPage();
