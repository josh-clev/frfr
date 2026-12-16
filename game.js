"use strict";

const deck = globalThis.SlowBurnCards;
deck.validate();

const defaultFlameSteps = [0, 2, 4, 1];
const paces = {
  slow: { chance: 0.30 },
  steady: { chance: 0.42 },
  quick: { chance: 0.56 },
};
const app = document.querySelector("#app");
const endButton = document.querySelector("#end");
const debugMenu = document.querySelector("#debug-menu");
const debugStage = document.querySelector("#debug-stage");
const dialog = document.querySelector("#end-dialog");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let game;
let timer;
let animation;
let audio;
let wheelSound;
const setupStorageKey = "slow-burn.setup.v1";
let setupSettings;

function loadSetupSettings() {
  if (setupSettings) return setupSettings;
  try {
    const saved = JSON.parse(localStorage.getItem(setupStorageKey));
    if (saved && typeof saved === "object") setupSettings = saved;
  } catch {
    // The game can still run when browser storage is unavailable.
  }
  return setupSettings;
}

function validFlameSteps(values) {
  return defaultFlameSteps.map((fallback, index) => {
    const value = values?.[index];
    const min = index === 0 ? 0 : 1;
    return Number.isInteger(value) && value >= min && value <= 99 ? value : fallback;
  });
}

function saveSetupSettings(form) {
  const data = new FormData(form);
  const enteredSteps = data.getAll("flameSteps").map(value => value === "" ? NaN : Number(value));
  setupSettings = {
    first: data.get("first"),
    second: data.get("second"),
    genders: [data.get("firstGender"), data.get("secondGender")],
    pace: data.get("pace"),
    location: data.get("location"),
    items: data.getAll("item"),
    flameSteps: validFlameSteps(enteredSteps.map((value, index) =>
      Number.isNaN(value) ? setupSettings?.flameSteps?.[index] : value)),
  };
  try {
    localStorage.setItem(setupStorageKey, JSON.stringify(setupSettings));
  } catch {
    // Keep the current setup available for this tab.
  }
  return setupSettings;
}

function pick(values) {
  return values[Math.floor(Math.random() * values.length)];
}

function render(markup, moveFocus = true) {
  clearInterval(timer);
  app.innerHTML = markup;
  if (moveFocus) {
    const heading = app.querySelector("h1, h2");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function on(id, handler) {
  app.querySelector("#" + id).addEventListener("click", handler);
}

function enableSound() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {
    // The game also gives visual feedback for every sound cue.
  }
}

function chime(notes) {
  if (audio?.state !== "running") return;
  notes.forEach((frequency, index) => {
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    const start = audio.currentTime + index * 0.095;
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(0.001, start);
    volume.gain.exponentialRampToValueAtTime(0.14, start + 0.025);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.37);
  });
}

function showSetup(moveFocus = true) {
  clearInterval(timer);
  clearTimeout(animation);
  clearTimeout(wheelSound);
  const settings = loadSetupSettings();
  game = undefined;
  endButton.hidden = true;
  debugMenu.hidden = true;
  app.replaceChildren(document.querySelector("#setup").content.cloneNode(true));
  const form = app.querySelector("form");
  const flameSteps = validFlameSteps(settings?.flameSteps);
  form.querySelectorAll('[name="flameSteps"]').forEach((input, index) => {
    input.value = flameSteps[index];
  });
  form.addEventListener("invalid", event => {
    if (event.target.name === "flameSteps") event.target.closest("details").open = true;
  }, true);
  if (settings) {
    form.elements.first.value = typeof settings.first === "string" ? settings.first.slice(0, 24) : "";
    form.elements.second.value = typeof settings.second === "string" ? settings.second.slice(0, 24) : "";
    for (const [field, value] of [
      ["firstGender", settings.genders?.[0]],
      ["secondGender", settings.genders?.[1]],
      ["location", settings.location],
    ]) {
      const select = form.elements[field];
      if ([...select.options].some(option => option.value === value)) select.value = value;
    }
    if (Object.hasOwn(paces, settings.pace)) form.elements.pace.value = settings.pace;
    for (const item of form.querySelectorAll('[name="item"]')) {
      item.checked = Array.isArray(settings.items) && settings.items.includes(item.value);
    }
  }
  if (moveFocus) {
    const heading = app.querySelector("h1");
    heading.tabIndex = -1;
    heading.focus();
  }
  form.addEventListener("input", () => saveSetupSettings(form));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    enableSound();
    const saved = saveSetupSettings(form);
    const { pace, genders, location, flameSteps } = saved;
    const thresholds = [0];
    for (const step of flameSteps) thresholds.push(thresholds.at(-1) + step);
    const first = saved.first.trim();
    const second = saved.second.trim();
    const items = new Set(saved.items);
    game = {
      location,
      names: [first || "Player one", second || "Player two"],
      settings: { first, second, items, pace, genders, location },
      pace: { ...paces[pace], thresholds },
      wheelChance: paces[pace].chance,
      flames: 0,
      level: flameSteps[0] === 0 ? 1 : 0,
      lead: 0,
      seen: new Set(),
      last: null,
      layersOff: [0, 0],
    };
    endButton.hidden = false;
    debugMenu.hidden = !game.names.some(name => name.toLowerCase() === "debug");
    handoff();
  });
}

function status() {
  const { thresholds } = game.pace;
  const total = thresholds.at(-1);
  const next = thresholds[game.level + 1];
  const nextName = deck.levels[game.level + 1]?.name ?? "the finale";
  return `<div class="status">
    <div class="status-line"><span><i class="flame" aria-hidden="true"></i> ${game.flames} / ${total} flames</span><span>${deck.levels[game.level].name}</span></div>
    <div class="track" role="progressbar" aria-label="Flames toward the finale" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${game.flames}">
      <div class="track-fill" style="width:${game.flames / total * 100}%"></div>
      ${thresholds.slice(1, -1).filter(mark => mark > 0).map(mark => `<i style="left:${mark / total * 100}%"></i>`).join("")}
    </div>
    <p class="fine">${game.flames === total ? "Finale unlocked" : game.flames < next ? (next - game.flames) + " to " + nextName : ""}</p>
  </div>`;
}

function effects() {
  if (!game.layersOff.some(Boolean)) return "";
  return '<ul class="effects" aria-label="In effect for this game">' +
    game.layersOff.map((count, index) => count
      ? '<li><span data-player="' + index + '"></span> · ' + count + (count === 1 ? " layer off" : " layers off") + "</li>"
      : "").join("") + "</ul>";
}

function panel(markup) {
  render(`<section class="play">${status()}<div class="panel play-panel" data-tier="${game.level}">${markup}</div>${effects()}</section>`);
  for (const element of app.querySelectorAll("[data-player]")) {
    element.textContent = game.names[Number(element.dataset.player)];
  }
}

function handoff(levelUp = false) {
  debugStage.value = String(game.level);
  panel(`<div class="small-ornament" aria-hidden="true"><i class="flame"></i></div>
    <p class="eyebrow">${levelUp ? deck.levels[game.level].name + " unlocked" : "Pass the device"}</p>
    <h1><span data-player="${game.lead}"></span>’s turn</h1>
    <button id="reveal" class="primary" type="button">Reveal card <span aria-hidden="true">↗</span></button>`);
  on("reveal", revealCard);
}

function revealCard() {
  enableSound();
  const card = drawCard();
  playTexture(0.16, 900, 0.19);
  if (reducedMotion.matches) {
    showCard(card);
    return;
  }
  const button = app.querySelector("#reveal");
  button.disabled = true;
  const surface = app.querySelector(".play-panel");
  const intense = card.intense || card.kind === "sex" || (card.kind === "touch" && game.level >= 2);
  surface.insertAdjacentHTML("beforeend", `<div class="draw-stage${intense ? " intense-draw" : ""}" aria-hidden="true">
    <div class="draw-stack"></div>
    <div class="draw-card"><span><i class="flame"></i></span>${intense ? sparkMarkup("draw-sparks") : ""}</div>
  </div>`);
  if (intense) playChargedReveal(surface);
  animation = setTimeout(() => {
    playTexture(0.09, 2000, 0.22);
    showCard(card);
    app.querySelector(".play-panel").classList.add("card-face-in", ...(intense ? ["intense-face"] : []));
  }, intense ? 5560 : 760);
}

function drawCard() {
  if (game.angleFollowUp && --game.angleFollowUp.drawsLeft === 0) {
    const { lead } = game.angleFollowUp;
    game.angleFollowUp = null;
    const card = deck.cards.find(card => card.id === "oral-angle-payoff");
    game.last = card.id;
    return { ...card, lead };
  }
  const eligible = deck.cards.filter(card =>
    card.min <= game.level && card.max >= game.level &&
    !card.followUpOnly &&
    (!game.angleFollowUp || card.id !== "oral-receiving-choice") &&
    (!card.actor || card.actor === game.settings.genders[game.lead]) &&
    (!card.recipient || card.recipient === game.settings.genders[1 - game.lead]) &&
    (!card.requires || game.settings.items.has(card.requires)));
  let fresh = eligible.filter(card => !game.seen.has(card.id));
  if (!fresh.length) {
    for (const card of eligible) game.seen.delete(card.id);
    fresh = eligible.filter(card => card.id !== game.last);
  }
  const infernoCard = game.level === 3 && fresh.find(card => card.kind === "sex");
  const openingCard = game.last === null && fresh.find(card => card.id === "held-gaze");
  const card = infernoCard || openingCard || pick(fresh.length ? fresh : eligible);
  game.seen.add(card.id);
  game.last = card.id;
  return card;
}

function nextTurn(levelUp = false) {
  game.lead = 1 - game.lead;
  handoff(levelUp);
}

function showCard(card, rolls) {
  const item = {
    blindfold: "Blindfold",
    oil: "Massage oil",
    drinks: "Drinks",
  }[card.requires];
  const label = card.kind === "sex"
    ? '<i class="flame" aria-hidden="true"></i> Inferno card'
    : card.effect ? "For the rest of the game" : "Your card";
  const travel = rolls && rolls[0] !== game.location ? 10 : 0;
  const seconds = rolls ? (card.kind === "sex" ? rolls[2] : 30) : card.seconds;
  panel(`${item ? `<img class="card-item" src="art/item-${card.requires}.svg" alt="${item} required" title="${item} required">` : ""}
    <p class="eyebrow">${label}</p>
    <h1>${card.title}</h1>
    <p id="instruction" class="instruction"></p>
    <ul id="alternates" class="alternates" aria-label="Alternative ways to play" hidden></ul>
    ${card.kind ? '<div id="reels" class="reels"></div>' : ''}
    ${card.kind === "sex" && rolls && game.settings.items.has("oil")
      ? '<p class="fine">If your massage product is also labeled as intimate lubricant, you can use it as directed. With latex condoms, use a water-based or silicone-based lubricant.</p>' : ''}
    ${travel ? '<p class="fine">10 extra seconds to move from ' + game.location + ' to ' + rolls[0] + '.</p>' : ''}
    ${seconds ? '<div id="clock" class="clock" role="timer" aria-label="Seconds remaining">' + seconds + '</div><p id="timer-status" role="status"></p>' : ''}
    <div class="actions">
      <button id="pass" class="secondary" type="button">Pass</button>
      <button id="act" class="primary" type="button">${card.kind && !rolls ? "Roll the reels" : seconds ? "Start timer" : "Done"}</button>
      ${seconds ? '<button id="complete" class="primary" type="button" hidden>Done</button>' : ''}
    </div>`);
  const instruction = app.querySelector("#instruction");
  const leadIndex = card.lead ?? game.lead;
  const lead = game.names[leadIndex];
  const partner = game.names[1 - leadIndex];
  const partnerGender = game.settings.genders[1 - leadIndex];
  if (card.kind) {
    const pools = reelPools(card.kind);
    const names = card.kind === "sex" ? ["Location", "Position", "Duration"] : ["Location", "Action", "Body area"];
    app.querySelector("#reels").innerHTML = names.map((name, index) =>
      `<div class="reel"><span>${name}</span><strong>${rolls ? reelLabel(rolls[index]) : "—"}</strong></div>`).join("");
    if (!rolls) {
      instruction.textContent = lead + ", roll to find out what you and " + partner + " will do.";
      on("act", () => spinReels(pools, results => showCard(card, results)));
    } else if (card.kind === "sex") {
      instruction.textContent = lead + " and " + partner + ", use the rolled position for " + seconds +
        " seconds at the location shown. Pause at the chime.";
      showAlternates(sexAlternates());
    } else {
      instruction.textContent = lead + ", use the action shown on " + partner + "’s " + rolls[2].toLowerCase() +
        " at the location shown until the chime.";
    }
  } else {
    instruction.textContent = card.text.replace(/\{(lead|partner)\}/g, (_, role) => role === "lead" ? lead : partner);
    const fallback = {
      "hand-slow": "slowly stroke around the base of their penis or massage their inner thighs",
      "hand-choice": "use your hands on their penis or balls with whatever light touch feels good",
      oral: "use your lips and tongue around the base of their penis or on their inner thighs",
      "internal-slow": "keep your touch external and very slow, near the vaginal opening or wherever they prefer",
      "internal-choice": "keep the same rhythm with external touch on their vagina",
    }[card.fallback];
    if (fallback && card.fallback.startsWith("internal")) {
      showAlternates([penetrationAlternate(partner, fallback)]);
    } else if (fallback && partnerGender === "man") {
      showAlternates([`If ${partner} isn’t hard yet, ${fallback} for the same time.`]);
    }
  }
  on("pass", () => {
    clearTimeout(animation);
    nextTurn();
  });
  if (seconds) {
    setUpTimer(seconds + travel, () => {
      if (rolls) game.location = rolls[0];
      finishCard(card);
    });
  } else if (!card.kind || rolls) {
    on("act", () => finishCard(card));
  }
}

function penetrationAlternate(name, fallback) {
  const lube = game.settings.items.has("lube")
    ? ", or use lube if dryness is the only issue and they want penetration"
    : "";
  return `If ${name} isn’t ready for penetration, ${fallback}${lube}.`;
}

function sexAlternates() {
  return game.names.map((name, index) => game.settings.genders[index] === "man"
    ? `If ${name} isn’t hard yet, get into the rolled position or a comfortable version of it and kiss or touch each other externally.`
    : penetrationAlternate(name, "stay in the rolled position or a comfortable version of it and use external touch"));
}

function showAlternates(lines) {
  const list = app.querySelector("#alternates");
  for (const line of lines) {
    const item = document.createElement("li");
    item.textContent = line;
    list.append(item);
  }
  list.hidden = lines.length === 0;
}

function reelPools(kind) {
  const level = deck.levels[game.level];
  const intimateAreas = game.settings.genders[1 - game.lead] === "man"
    ? ["Balls", "Penis"] : ["Vagina", "Butt", "Breasts"];
  const areas = game.level >= 2 ? [...level.areas, ...intimateAreas] : level.areas;
  return kind === "sex" ? [deck.sexLocations, deck.positions, deck.durations]
    : [deck.locations, level.actions, areas];
}

function reelLabel(value) {
  return typeof value === "number" ? value + " sec" : value;
}

function playTexture(seconds, frequency, volume) {
  if (audio?.state !== "running") return;
  const time = audio.currentTime;
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(frequency, time);
  filter.frequency.exponentialRampToValueAtTime(frequency / 2, time + seconds);
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.exponentialRampToValueAtTime(volume, time + seconds * 0.15);
  gain.gain.exponentialRampToValueAtTime(0.001, time + seconds);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(time);
}

function playChargedReveal(surface) {
  setTimeout(() => {
    if (!surface.isConnected || audio?.state !== "running") return;
    const start = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(100, start);
    oscillator.frequency.exponentialRampToValueAtTime(490, start + 1.7);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 1.55);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 1.76);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + 1.77);
  }, 1000);
  [2720, 2790, 2870, 2980, 3110].forEach((delay, index) => {
    setTimeout(() => {
      if (surface.isConnected) playTexture(0.075, 2200 - index * 270, 0.3 - index * 0.038);
    }, delay);
  });
}

function spinReels(pools, reveal) {
  const results = pools.map(pick);
  enableSound();
  app.querySelector("#act").disabled = true;
  if (reducedMotion.matches) {
    playTexture(0.055, 1500, 0.24);
    reveal(results);
    return;
  }
  const faces = [...app.querySelectorAll(".reel strong")];
  const started = performance.now();
  const stopAt = [1500, 2600, 3700];
  let locked = 0;
  app.querySelector("#reels").setAttribute("aria-hidden", "true");
  function tick() {
    const elapsed = performance.now() - started;
    while (locked < faces.length && elapsed >= stopAt[locked]) {
      faces[locked].textContent = reelLabel(results[locked]);
      faces[locked].parentElement.classList.remove("rolling");
      playTexture(0.055, 1500 + 200 * locked, 0.28);
      locked++;
    }
    if (locked === faces.length) {
      reveal(results);
      return;
    }
    for (let index = locked; index < faces.length; index++) {
      faces[index].parentElement.classList.add("rolling");
      faces[index].textContent = "···";
    }
    playTexture(0.024, 820, 0.12);
    animation = setTimeout(tick, 180);
  }
  tick();
}

function setUpTimer(seconds, finish) {
  let remaining = seconds * 1000;
  let deadline = null;
  const button = app.querySelector("#act");
  const display = app.querySelector("#clock");
  const announcement = app.querySelector("#timer-status");
  const complete = app.querySelector("#complete");
  function update() {
    remaining = Math.max(0, deadline - performance.now());
    display.textContent = String(Math.ceil(remaining / 1000));
    if (remaining > 0) return;
    clearInterval(timer);
    deadline = null;
    announcement.textContent = "Time’s up.";
    button.hidden = true;
    complete.hidden = false;
    complete.focus();
    chime([480, 640, 800]);
  }
  button.addEventListener("click", () => {
    enableSound();
    if (deadline !== null) {
      update();
      if (remaining === 0) return;
      clearInterval(timer);
      deadline = null;
      button.textContent = "Resume";
      announcement.textContent = "Paused.";
      return;
    }
    deadline = performance.now() + remaining;
    button.textContent = "Pause";
    announcement.textContent = "";
    timer = setInterval(update, 80);
  });
  complete.addEventListener("click", finish);
}

function finishCard(card) {
  if (card.id === "oral-receiving-choice") {
    game.angleFollowUp = { lead: game.lead, drawsLeft: 2 + Math.floor(Math.random() * 4) };
  }
  if (card.effect === "layer-off") game.layersOff[game.lead]++;
  panel(`<p class="eyebrow">Card complete</p>
    <h1>Spin for a flame</h1>
    <div class="wheel-wrap" aria-hidden="true">
      <span class="pointer"></span>
      <div class="wheel" style="--zone:${game.wheelChance * 360}deg"></div>
      <div class="wheel-hub"><i class="flame"></i></div>
    </div>
    <p id="wheel-result" class="instruction" role="status"></p>
    <button id="spin" class="primary" type="button">Spin the wheel</button>`);
  on("spin", spinWheel);
}

function playWheelTicks() {
  const start = performance.now();
  const duration = 2500;
  function tick() {
    const elapsed = performance.now() - start;
    if (elapsed >= duration) return;
    if (audio?.state === "running") {
      const oscillator = audio.createOscillator();
      const volume = audio.createGain();
      const time = audio.currentTime;
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(780, time);
      oscillator.frequency.exponentialRampToValueAtTime(190, time + 0.025);
      volume.gain.setValueAtTime(0.055, time);
      volume.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
      oscillator.connect(volume).connect(audio.destination);
      oscillator.start(time);
      oscillator.stop(time + 0.04);
    }
    const progress = elapsed / duration;
    wheelSound = setTimeout(tick, 48 + 260 * progress ** 3);
  }
  tick();
}

function spinWheel() {
  enableSound();
  const button = app.querySelector("#spin");
  const wheel = app.querySelector(".wheel");
  button.disabled = true;
  const angle = Math.random() * 360;
  const won = angle < game.wheelChance * 360;
  if (!reducedMotion.matches) playWheelTicks();
  wheel.style.transform = `rotate(${360 * 5 + 360 - angle}deg)`;
  animation = setTimeout(() => {
    const previousLevel = game.level;
    const previousFlames = game.flames;
    const infernoThreshold = game.pace.thresholds[3];
    if (won && (game.level === 3 || game.flames < infernoThreshold)) game.flames++;
    const needsInfernoChoice = won && game.level === 2 && game.flames === infernoThreshold;
    const finale = game.level === 3 && game.flames >= game.pace.thresholds.at(-1);
    if (game.level < 2) {
      game.level = Math.min(2, game.pace.thresholds.findLastIndex(threshold => game.flames >= threshold));
    }
    const levelUp = game.level !== previousLevel;
    wheel.classList.toggle("won", won);
    const settle = () => {
      app.querySelector(".status").outerHTML = status();
      if (won) playTexture(0.045, 2400, 0.30);
      if (won && !reducedMotion.matches) {
        app.querySelector(".track").classList.add("flame-landed");
        const total = game.pace.thresholds.at(-1);
        app.querySelector(".track").insertAdjacentHTML("beforeend", sparkMarkup("meter-sparks", game.flames / total * 100));
        app.querySelector(".track-fill").animate([
          { width: previousFlames / total * 100 + "%" },
          { width: game.flames / total * 100 + "%" },
        ], { duration: 290, easing: "ease-out" });
      }
      app.querySelector("#wheel-result").textContent = won
        ? "Flame collected." + (levelUp ? " " + deck.levels[game.level].name + " unlocked." : "")
        : "No flame this spin.";
      chime(won ? [440, 554, 660] : [320]);
      const next = button.cloneNode();
      next.disabled = false;
      next.textContent = finale ? "Reveal the finale" : "Next turn";
      button.replaceWith(next);
      if (needsInfernoChoice) {
        next.addEventListener("click", showInfernoChoice);
        if (dialog.open) {
          dialog.addEventListener("close", () => {
            if (next.isConnected) showInfernoChoice();
          }, { once: true });
        } else {
          showInfernoChoice();
        }
        return;
      }
      next.addEventListener("click", () => finale ? showFinale() : nextTurn(levelUp));
      if (!dialog.open) next.focus();
    };
    if (won && !reducedMotion.matches) flyFlame(settle);
    else settle();
  }, reducedMotion.matches ? 0 : 2550);
}

function showInfernoChoice() {
  const prompt = document.createElement("dialog");
  prompt.className = "inferno-choice";
  prompt.setAttribute("aria-labelledby", "inferno-question");
  prompt.innerHTML = `<h2 id="inferno-question">Do you both want to move onto Inferno?</h2>
    <p>This level will include having sex.</p>
    <div class="inferno-votes">
      ${[0, 1].map(index => `<fieldset>
        <legend data-voter="${index}"></legend>
        <button type="button" class="primary" data-yes="${index}">Yes, I’m Ready</button>
        <button type="button" class="secondary" data-wait>I want more foreplay</button>
      </fieldset>`).join("")}
    </div>`;
  const finish = (ready) => {
    prompt.close();
    prompt.remove();
    if (ready) game.level = 3;
    else game.wheelChance *= 0.9;
    nextTurn(ready);
  };
  let readyCount = 0;
  prompt.querySelectorAll("[data-voter]").forEach((label, index) => {
    label.textContent = game.names[index];
  });
  for (const button of prompt.querySelectorAll("[data-yes]")) {
    button.addEventListener("click", () => {
      button.disabled = true;
      button.textContent = "Ready";
      readyCount++;
      if (readyCount === 2) finish(true);
      else prompt.querySelector("[data-yes]:enabled").focus();
    });
  }
  for (const button of prompt.querySelectorAll("[data-wait]")) {
    button.addEventListener("click", () => finish(false));
  }
  prompt.addEventListener("cancel", event => {
    event.preventDefault();
    finish(false);
  });
  app.append(prompt);
  prompt.showModal();
}

function sparkMarkup(className, left = 50) {
  const charged = className === "draw-sparks";
  const count = charged ? 24 : 8;
  const particles = Array.from({ length: count }, (_, index) => {
    const angle = index * Math.PI * 2 / count;
    const distance = charged ? 62 + (index % 4) * 20 : index % 2 ? 26 : 46;
    const delay = charged ? 2720 + (index % 4) * 130 : 0;
    return `<b style="--spark-x:${Math.cos(angle) * distance}px;--spark-y:${Math.sin(angle) * distance}px;--spark-delay:${delay}ms"></b>`;
  }).join("");
  return `<span class="spark-burst ${className}" aria-hidden="true" style="left:${left}%">${particles}</span>`;
}

function flyFlame(settle) {
  playTexture(0.46, 1250, 0.20);
  const hub = app.querySelector(".wheel-hub").getBoundingClientRect();
  const track = app.querySelector(".track").getBoundingClientRect();
  const x = hub.left + hub.width / 2;
  const y = hub.top + hub.height / 2;
  const dx = track.left + track.width * game.flames / game.pace.thresholds.at(-1) - x;
  const dy = track.top + track.height / 2 - y;
  const token = document.createElement("span");
  token.className = "flame-flight";
  token.setAttribute("aria-hidden", "true");
  token.style.left = x + "px";
  token.style.top = y + "px";
  token.innerHTML = '<i class="flame"></i>';
  app.append(token);
  token.animate([
    { transform: "translate(-50%, -50%) scale(.4)" },
    { transform: "translate(calc(-50% + 22px), calc(-50% - 36px)) scale(1.6)", offset: 0.25 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.35)`, opacity: 0.65 },
  ], { duration: 680, easing: "cubic-bezier(.22,.7,.32,1)", fill: "forwards" });
  animation = setTimeout(() => {
    token.remove();
    settle();
  }, 680);
}

function showFinale(results) {
  endButton.hidden = true;
  render(`<section class="play finale">
    <div class="panel play-panel">
      <div class="ornament" aria-hidden="true"><i class="flame"></i></div>
      <p class="eyebrow">${game.flames} flames · Finale</p>
      <h1>It’s time for you two to have sex.</h1>
      <p class="instruction">Here’s how you’ll start.</p>
      <div id="reels" class="reels finale-reels">
        <div class="reel"><span>Location</span><strong>${results?.[0] ?? "—"}</strong></div>
        <div class="reel"><span>Position</span><strong>${results?.[1] ?? "—"}</strong></div>
      </div>
      <ul id="alternates" class="alternates" aria-label="Alternative ways to start" hidden></ul>
      <div class="actions">
        ${results ? "" : '<button id="act" class="primary" type="button">Roll the reels</button>'}
        <button id="again" class="secondary" type="button">Back to the menu</button>
      </div>
    </div>
  </section>`);
  if (results) showAlternates(sexAlternates());
  if (!results) on("act", () => spinReels([deck.sexLocations, deck.positions], showFinale));
  on("again", showSetup);
}

document.querySelector("#debug-jump").addEventListener("click", () => {
  if (!game || debugMenu.hidden) return;
  clearTimeout(animation);
  clearTimeout(wheelSound);
  game.level = Number(debugStage.value);
  game.flames = game.pace.thresholds[game.level];
  game.seen.clear();
  game.last = null;
  game.angleFollowUp = null;
  endButton.hidden = false;
  handoff();
});

endButton.addEventListener("click", () => {
  dialog.returnValue = "";
  dialog.showModal();
});
dialog.addEventListener("close", () => {
  if (dialog.returnValue === "end") showSetup();
});
showSetup(false);

