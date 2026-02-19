const RELATIONSHIPS = {
  F: "Friends",
  L: "Love",
  A: "Affection",
  M: "Marriage",
  E: "Enemies",
  S: "Siblings",
};

const RELATIONSHIP_EMOJIS = {
  Friends: "🤝",
  Love: "❤️",
  Affection: "😊",
  Marriage: "💍",
  Enemies: "⚡",
  Siblings: "👫",
  "Please enter valid names (letters only).": "❓",
};

function normalizeName(value) {
  return (value || "").toLowerCase().replace(/[^a-z]/g, "");
}

function getCutPairs(nameOne, nameTwo) {
  const positionsByChar = new Map();
  [...nameTwo].forEach((char, index) => {
    if (!positionsByChar.has(char)) {
      positionsByChar.set(char, []);
    }
    positionsByChar.get(char).push(index);
  });

  const pairs = [];
  [...nameOne].forEach((char, indexOne) => {
    const pool = positionsByChar.get(char);
    if (pool && pool.length > 0) {
      const indexTwo = pool.shift();
      pairs.push([indexOne, indexTwo]);
    }
  });

  return pairs;
}

function unmatchedCount(nameOne, nameTwo) {
  const pairs = getCutPairs(nameOne, nameTwo);
  return nameOne.length + nameTwo.length - 2 * pairs.length;
}

function flamesResult(firstName, secondName) {
  const cleanedOne = normalizeName(firstName);
  const cleanedTwo = normalizeName(secondName);

  if (!cleanedOne || !cleanedTwo) {
    return "Please enter valid names (letters only).";
  }

  const count = unmatchedCount(cleanedOne, cleanedTwo);
  if (count === 0) {
    return "Siblings";
  }

  const sequence = ["F", "L", "A", "M", "E", "S"];
  let index = 0;

  while (sequence.length > 1) {
    index = (index + count - 1) % sequence.length;
    sequence.splice(index, 1);
  }

  return RELATIONSHIPS[sequence[0]];
}

function renderLetters(container, value) {
  const chars = value.split("");
  container.innerHTML = "";
  chars.forEach((char, index) => {
    const span = document.createElement("span");
    span.className = "letter";
    span.dataset.index = String(index);
    span.textContent = char;
    container.appendChild(span);
  });
}

function renderFlames(container) {
  const sequence = ["F", "L", "A", "M", "E", "S"];
  container.innerHTML = "";
  sequence.forEach((char, index) => {
    const span = document.createElement("span");
    span.className = "flames-letter";
    span.dataset.flameId = String(index);
    span.textContent = char;
    container.appendChild(span);
  });
}

function runFlamesElimination(count, startDelay, onComplete) {
  const flamesRoot = document.getElementById("flames-animation");
  const flamesTitle = flamesRoot ? flamesRoot.querySelector(".flames-title") : null;
  const flamesLetters = document.getElementById("flames-letters");

  if (!flamesRoot || !flamesLetters || !flamesTitle) {
    return;
  }

  renderFlames(flamesLetters);

  const baseSequence = ["F", "L", "A", "M", "E", "S"].map((char, index) => ({
    char,
    id: index,
  }));

  const eliminated = [];
  let active = [...baseSequence];
  let index = 0;

  if (count === 0) {
    active.forEach((item) => {
      if (item.char !== "S") {
        eliminated.push(item);
      }
    });
    active = active.filter((item) => item.char === "S");
  } else {
    while (active.length > 1) {
      index = (index + count - 1) % active.length;
      eliminated.push(active[index]);
      active.splice(index, 1);
    }
  }

  const stepDelay = 500;
  eliminated.forEach((item, step) => {
    setTimeout(() => {
      const target = flamesLetters.querySelector(`[data-flame-id="${item.id}"]`);
      if (target) {
        target.classList.add("eliminated");
      }
    }, startDelay + step * stepDelay);
  });

  const winner = active[0];
  const winnerDelay = startDelay + Math.max(eliminated.length, 1) * stepDelay;
  setTimeout(() => {
    const winnerElement = flamesLetters.querySelector(`[data-flame-id="${winner.id}"]`);
    if (winnerElement) {
      winnerElement.classList.add("winner");
    }
    flamesTitle.textContent = `FLAMES final letter: ${winner.char}`;
    if (typeof onComplete === "function") {
      onComplete();
    }
  }, winnerDelay);
}

function initializeResultPage() {
  const params = new URLSearchParams(window.location.search);
  const firstNameRaw = (params.get("first_name") || "").trim();
  const secondNameRaw = (params.get("second_name") || "").trim();

  if (!firstNameRaw && !secondNameRaw) {
    window.location.href = "index.html";
    return;
  }

  const nameOne = normalizeName(firstNameRaw);
  const nameTwo = normalizeName(secondNameRaw);

  const lettersOne = document.getElementById("letters-one");
  const lettersTwo = document.getElementById("letters-two");
  const resultOverlay = document.getElementById("result-overlay");
  const closeButton = document.getElementById("overlay-cross");
  const overlayEmoji = document.getElementById("overlay-emoji");
  const overlayNames = document.getElementById("overlay-names");
  const overlayResult = document.getElementById("overlay-result");

  if (!lettersOne || !lettersTwo || !resultOverlay || !overlayResult) {
    return;
  }

  renderLetters(lettersOne, nameOne);
  renderLetters(lettersTwo, nameTwo);

  const finalResult = flamesResult(firstNameRaw, secondNameRaw);
  overlayResult.textContent = finalResult;
  overlayNames.textContent = `${firstNameRaw} + ${secondNameRaw}`;
  overlayEmoji.textContent = RELATIONSHIP_EMOJIS[finalResult] || "✨";

  if (closeButton) {
    closeButton.addEventListener("click", () => {
      resultOverlay.classList.add("hidden-result");
    });
  }

  if (!nameOne || !nameTwo) {
    resultOverlay.classList.remove("hidden-result");
    return;
  }

  const pairs = getCutPairs(nameOne, nameTwo);
  const count = nameOne.length + nameTwo.length - 2 * pairs.length;

  pairs.forEach(([i, j], step) => {
    const delay = 450 * (step + 1);
    setTimeout(() => {
      const first = lettersOne.querySelector(`[data-index="${i}"]`);
      const second = lettersTwo.querySelector(`[data-index="${j}"]`);
      if (first) {
        first.classList.add("cut");
      }
      if (second) {
        second.classList.add("cut");
      }
    }, delay);
  });

  const cuttingDuration = pairs.length > 0 ? 450 * pairs.length + 350 : 200;
  runFlamesElimination(count, cuttingDuration, () => {
    resultOverlay.classList.remove("hidden-result");
  });
}

if (window.location.pathname.endsWith("result.html")) {
  initializeResultPage();
}
