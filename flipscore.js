const state = {
  scores: {
    left: 0,
    right: 0,
  },
  serving: "left",
  winner: null,
  isClockRunning: false,
  elapsedSeconds: 0,
  timerId: null,
};

const scoreboard = document.querySelector("#scoreboard");
const clockDisplay = document.querySelector("#clock");
const startPauseClockButton = document.querySelector("#start-pause-clock");
const resetClockButton = document.querySelector("#reset-clock");
const resetAllButton = document.querySelector("#reset-all");
const swapSidesButton = document.querySelector("#swap-sides");
const serviceToggleButton = document.querySelector("#service-toggle");
const serviceIndicatorArrow = document.querySelector("#service-indicator-arrow");
const serviceIndicatorTeam = document.querySelector("#service-indicator-team");
const deuceIndicator = document.querySelector("#deuce-indicator");
const scoreValues = {
  left: document.querySelector("#left-score"),
  right: document.querySelector("#right-score"),
};
const teamNameInputs = {
  left: document.querySelector("#left-team-name"),
  right: document.querySelector("#right-team-name"),
};
const teamPanels = {
  left: document.querySelector('.team-panel[data-team="left"]'),
  right: document.querySelector('.team-panel[data-team="right"]'),
};
const digitSegments = {
  "0": ["a", "b", "c", "d", "e", "f"],
  "1": ["b", "c"],
  "2": ["a", "b", "g", "e", "d"],
  "3": ["a", "b", "g", "c", "d"],
  "4": ["f", "g", "b", "c"],
  "5": ["a", "f", "g", "c", "d"],
  "6": ["a", "f", "g", "e", "c", "d"],
  "7": ["a", "b", "c"],
  "8": ["a", "b", "c", "d", "e", "f", "g"],
  "9": ["a", "b", "c", "d", "f", "g"],
};
const STORAGE_KEY = "volleyball-flip-scoreboard-state";

function getWinnerTeam(scores) {
  const leftScore = Number(scores.left) || 0;
  const rightScore = Number(scores.right) || 0;
  const highScore = Math.max(leftScore, rightScore);
  const difference = Math.abs(leftScore - rightScore);

  if (highScore < 25 || difference < 2) {
    return null;
  }

  return leftScore > rightScore ? "left" : "right";
}

function loadPersistedState() {
  try {
    const rawState = window.localStorage.getItem(STORAGE_KEY);
    if (!rawState) {
      return;
    }

    const parsedState = JSON.parse(rawState);
    state.scores.left = Number.isFinite(parsedState?.scores?.left) ? Math.max(0, parsedState.scores.left) : 0;
    state.scores.right = Number.isFinite(parsedState?.scores?.right) ? Math.max(0, parsedState.scores.right) : 0;
    state.serving = parsedState?.serving === "right" ? "right" : "left";
    state.elapsedSeconds = Number.isFinite(parsedState?.elapsedSeconds) ? Math.max(0, parsedState.elapsedSeconds) : 0;
    state.winner = getWinnerTeam(state.scores);
    state.isClockRunning = Boolean(parsedState?.isClockRunning) && state.winner === null;

    if (typeof parsedState?.leftTeamName === "string" && parsedState.leftTeamName.trim()) {
      teamNameInputs.left.value = parsedState.leftTeamName;
    }

    if (typeof parsedState?.rightTeamName === "string" && parsedState.rightTeamName.trim()) {
      teamNameInputs.right.value = parsedState.rightTeamName;
    }

    if (parsedState?.isFlipped) {
      scoreboard.classList.add("flipped");
    }
  } catch (_error) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

function persistState() {
  state.winner = getWinnerTeam(state.scores);

  const persistedState = {
    scores: state.scores,
    serving: state.serving,
    winner: state.winner,
    elapsedSeconds: state.elapsedSeconds,
    isClockRunning: state.isClockRunning,
    isFlipped: scoreboard.classList.contains("flipped"),
    leftTeamName: teamNameInputs.left.value,
    rightTeamName: teamNameInputs.right.value,
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persistedState));
}

function formatElapsedTime(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
  }

  return [minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

function renderScores() {
  state.winner = getWinnerTeam(state.scores);
  setDigitImmediately(scoreValues.left, state.scores.left);
  setDigitImmediately(scoreValues.right, state.scores.right);
  renderWinnerState();
  renderDeuceState();
}

function renderService() {
  const servingTeamName = teamNameInputs[state.serving].value.trim() || (state.serving === "left" ? "Team A" : "Team B");
  const isFlipped = scoreboard.classList.contains("flipped");
  const servingScreenSide = isFlipped
    ? (state.serving === "left" ? "right" : "left")
    : state.serving;
  const directionArrow = servingScreenSide === "left" ? "➡" : "⬅";
  const directionClass = servingScreenSide === "left" ? "serve-right" : "serve-left";

  serviceToggleButton.setAttribute("aria-pressed", "true");
  serviceToggleButton.setAttribute("aria-label", `Serving team: ${servingTeamName}. Toggle serving team.`);
  serviceIndicatorTeam.textContent = servingTeamName;
  serviceIndicatorArrow.textContent = directionArrow;
  serviceToggleButton.classList.remove("serve-left", "serve-right");
  serviceToggleButton.classList.add(directionClass);

  Object.entries(teamPanels).forEach(([team, panel]) => {
    panel.classList.toggle("serving", state.serving === team);
  });
}

function renderClock() {
  clockDisplay.innerHTML = renderClockMarkup(formatElapsedTime(state.elapsedSeconds));
  startPauseClockButton.textContent = state.isClockRunning ? "Pause" : "Start";
  startPauseClockButton.disabled = state.winner !== null;
}

function renderDeuceState() {
  const isDeuce = state.scores.left >= 24 && state.scores.right >= 24 && state.scores.left === state.scores.right && state.winner === null;
  deuceIndicator.classList.toggle("active", isDeuce);
  deuceIndicator.setAttribute("aria-hidden", String(!isDeuce));
}

function renderClockMarkup(formattedTime) {
  return formattedTime
    .split("")
    .map((char) => {
      if (char === ":") {
        return '<span class="clock-colon" aria-hidden="true"><span></span><span></span></span>';
      }

      const activeSegments = digitSegments[char] ?? [];
      const segmentsMarkup = ["a", "b", "c", "d", "e", "f", "g"]
        .map((segment) => `<span class="clock-segment ${segment}${activeSegments.includes(segment) ? " on" : ""}"></span>`)
        .join("");

      return `<span class="clock-digit" aria-hidden="true">${segmentsMarkup}</span>`;
    })
    .join("");
}

function clampScore(nextScore) {
  return Math.max(0, nextScore);
}

function renderWinnerState() {
  state.winner = getWinnerTeam(state.scores);

  Object.entries(teamPanels).forEach(([team, panel]) => {
    panel.classList.toggle("won", state.winner === team);
  });

  document.querySelectorAll(".score-button").forEach((button) => {
    button.disabled = state.winner !== null;
  });
}

function updateScore(team, delta) {
  if (getWinnerTeam(state.scores) !== null) {
    return;
  }

  const shouldAutoStartClock = delta > 0 && state.elapsedSeconds === 0 && !state.isClockRunning;
  const nextScore = clampScore(state.scores[team] + delta);

  if (nextScore === state.scores[team]) {
    return;
  }

  state.scores[team] = nextScore;
  if (delta > 0) {
    setServingTeam(team);
  }
  animateDigit(scoreValues[team], nextScore);
  state.winner = getWinnerTeam(state.scores);
  if (state.winner !== null) {
    stopClock();
  } else if (shouldAutoStartClock) {
    startClock();
  }
  renderWinnerState();
  renderDeuceState();
  persistState();
}

function setServingTeam(team) {
  state.serving = team;
  renderService();
  persistState();
}

function toggleService() {
  setServingTeam(state.serving === "left" ? "right" : "left");
}

function stopClock() {
  if (state.timerId !== null) {
    window.clearInterval(state.timerId);
    state.timerId = null;
  }
  state.isClockRunning = false;
  renderClock();
  persistState();
}

function startClock() {
  if (state.winner !== null) {
    return;
  }

  if (state.timerId !== null) {
    return;
  }

  state.isClockRunning = true;
  renderClock();
  persistState();
  state.timerId = window.setInterval(() => {
    state.elapsedSeconds += 1;
    renderClock();
    persistState();
  }, 1000);
}

function toggleClock() {
  if (state.isClockRunning) {
    stopClock();
    return;
  }

  startClock();
}

function resetClock() {
  stopClock();
  state.elapsedSeconds = 0;
  renderClock();
  persistState();
}

function resetMatch() {
  state.scores.left = 0;
  state.scores.right = 0;
  state.serving = "left";
  state.winner = null;
  renderScores();
  renderService();
  resetClock();
  persistState();
}

function setDigitImmediately(element, value) {
  const textValue = String(value);
  if (element.flipTimeoutId) {
    window.clearTimeout(element.flipTimeoutId);
    element.flipTimeoutId = null;
  }
  element.dataset.score = textValue;
  element.querySelector(".score-current").textContent = textValue;
  element.querySelector(".score-next").textContent = textValue;
}

function animateDigit(element, value) {
  const textValue = String(value);
  const currentValue = element.dataset.score ?? textValue;

  if (currentValue === textValue) {
    return;
  }

  if (element.flipTimeoutId) {
    window.clearTimeout(element.flipTimeoutId);
    element.flipTimeoutId = null;
  }

  element.classList.remove("flipping");
  void element.offsetWidth;
  element.querySelector(".score-current").textContent = currentValue;
  element.querySelector(".score-next").textContent = textValue;
  element.dataset.score = textValue;
  element.classList.add("flipping");

  element.flipTimeoutId = window.setTimeout(() => {
    setDigitImmediately(element, textValue);
    element.classList.remove("flipping");
    element.flipTimeoutId = null;
  }, 620);
}

document.querySelectorAll(".score-button").forEach((button) => {
  button.addEventListener("click", () => {
    const { team, action } = button.dataset;
    updateScore(team, action === "increment" ? 1 : -1);
  });
});

Object.values(teamNameInputs).forEach((input) => {
  input.addEventListener("input", () => {
    renderService();
    persistState();
  });
});

serviceToggleButton.addEventListener("click", toggleService);
startPauseClockButton.addEventListener("click", toggleClock);
resetClockButton.addEventListener("click", resetClock);
resetAllButton.addEventListener("click", resetMatch);
swapSidesButton.addEventListener("click", () => {
  scoreboard.classList.toggle("flipped");
  renderService();
  persistState();
});

window.addEventListener("keydown", (event) => {
  if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
    return;
  }

  const key = event.key.toLowerCase();

  if (key === "a") {
    updateScore("left", 1);
  } else if (key === "z") {
    updateScore("left", -1);
  } else if (key === "k") {
    updateScore("right", 1);
  } else if (key === "m") {
    updateScore("right", -1);
  } else if (key === "s") {
    toggleService();
  } else if (key === " ") {
    event.preventDefault();
    toggleClock();
  }
});

loadPersistedState();
renderScores();
renderService();
renderClock();

if (state.isClockRunning) {
  startClock();
}
