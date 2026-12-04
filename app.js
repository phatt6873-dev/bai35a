"use strict";

const BEST_SCORE_KEY = "bt35a_memory_best_moves_v1";
const MISMATCH_DELAY_MS = 1000; // Tự động lật úp sau đúng 1 giây nếu 2 thẻ khác nhau
const SVG_NS = "http://www.w3.org/2000/svg";

// 8 biểu tượng trái cây dạng vector SVG sắc nét (không phụ thuộc font emoji hệ điều hành)
const CARD_SYMBOLS = [
  {
    id: "strawberry",
    label: "Dâu tây",
    tint: "#fee2e2",
    shapes: [
      { tag: "path", d: "M12 7c-4.5 0-7 3.2-6.2 7.4C6.5 18.2 9.4 21 12 21s5.5-2.8 6.2-6.6C19 10.2 16.5 7 12 7Z", fill: "#ef4444" },
      { tag: "path", d: "M12 7c-1.8-2.2-4.2-2.2-5-1.2 1.8.8 3.2 1.7 5 2.2 1.8-.5 3.2-1.4 5-2.2-.8-1-3.2-1-5 1.2Z", fill: "#22c55e" },
      { tag: "path", d: "M12 3v4", stroke: "#15803d", "stroke-width": "2", "stroke-linecap": "round" },
      { tag: "circle", cx: "9.5", cy: "12.5", r: "0.9", fill: "#fef08a" },
      { tag: "circle", cx: "14.5", cy: "12.5", r: "0.9", fill: "#fef08a" },
      { tag: "circle", cx: "12", cy: "15.5", r: "0.9", fill: "#fef08a" },
      { tag: "circle", cx: "10", cy: "17.5", r: "0.8", fill: "#fef08a" },
      { tag: "circle", cx: "14", cy: "17.5", r: "0.8", fill: "#fef08a" }
    ]
  },
  {
    id: "orange",
    label: "Cam tươi",
    tint: "#ffedd5",
    shapes: [
      { tag: "circle", cx: "12", cy: "13.5", r: "7.5", fill: "#f97316" },
      { tag: "circle", cx: "12", cy: "13.5", r: "6", fill: "#fb923c" },
      { tag: "path", d: "M12 6c.4-1.8 1.5-3 3.2-3.2-.2 1.8-1.4 3-3.2 3.2Z", fill: "#22c55e" },
      { tag: "path", d: "M12 6V4", stroke: "#9a3412", "stroke-width": "1.8", "stroke-linecap": "round" },
      { tag: "path", d: "M8.8 11.2a4.2 4.2 0 0 1 3.4-2", stroke: "#ffedd5", "stroke-width": "1.8", "stroke-linecap": "round", fill: "none" }
    ]
  },
  {
    id: "banana",
    label: "Chuối vàng",
    tint: "#fef9c3",
    shapes: [
      { tag: "path", d: "M18.2 5.2c.6 5.6-2.4 11.5-8.4 13.7-2.2.8-4.5.6-5.8-.5 1.8-.8 3.6-2.2 5.2-4.2 2.4-3 3.9-6.2 4.8-9.5l4.2.5Z", fill: "#facc15", stroke: "#ca8a04", "stroke-width": "1.2", "stroke-linejoin": "round" },
      { tag: "path", d: "M15.8 4.2l1.8 1.4", stroke: "#713f12", "stroke-width": "2.2", "stroke-linecap": "round" }
    ]
  },
  {
    id: "avocado",
    label: "Quả bơ",
    tint: "#dcfce7",
    shapes: [
      { tag: "path", d: "M12 3.5c-2.6 0-4.2 2.8-5.1 5.8-.9 2.9-1.9 5.2-.9 7.8 1 2.5 3.3 3.9 6 3.9s5-1.4 6-3.9c1-2.6 0-4.9-.9-7.8-.9-3-2.5-5.8-5.1-5.8Z", fill: "#15803d" },
      { tag: "path", d: "M12 5.5c-1.8 0-3 2.2-3.7 4.6-.7 2.4-1.4 4.1-.7 6.1.7 1.9 2.4 3 4.4 3s3.7-1.1 4.4-3c.7-2 0-3.7-.7-6.1-.7-2.4-1.9-4.6-3.7-4.6Z", fill: "#bef264" },
      { tag: "circle", cx: "12", cy: "14.5", r: "3.1", fill: "#92400e" },
      { tag: "circle", cx: "11", cy: "13.5", r: "0.9", fill: "#d97706" }
    ]
  },
  {
    id: "blueberry",
    label: "Việt quất",
    tint: "#dbeafe",
    shapes: [
      { tag: "circle", cx: "9.5", cy: "14", r: "5.2", fill: "#2563eb" },
      { tag: "circle", cx: "15.2", cy: "12.2", r: "4.8", fill: "#3b82f6" },
      { tag: "circle", cx: "12.5", cy: "16.2", r: "4.6", fill: "#1d4ed8" },
      { tag: "path", d: "M14.5 7.4l1.5-1.6m-2.5 1.3l-.8-1.6", stroke: "#1e3a8a", "stroke-width": "1.5", "stroke-linecap": "round" },
      { tag: "circle", cx: "11", cy: "15", r: "1.1", fill: "#93c5fd" }
    ]
  },
  {
    id: "grape",
    label: "Nho tím",
    tint: "#f3e8ff",
    shapes: [
      { tag: "path", d: "M12 4.5v2.8", stroke: "#15803d", "stroke-width": "2", "stroke-linecap": "round" },
      { tag: "path", d: "M12 5.5c2-1.8 4.2-1.5 4.8-.3-1.4 1.2-3.1 1.5-4.8.3Z", fill: "#22c55e" },
      { tag: "circle", cx: "9", cy: "10", r: "2.5", fill: "#7c3aed" },
      { tag: "circle", cx: "12", cy: "10", r: "2.5", fill: "#8b5cf6" },
      { tag: "circle", cx: "15", cy: "10", r: "2.5", fill: "#7c3aed" },
      { tag: "circle", cx: "10.3", cy: "13.5", r: "2.5", fill: "#6d28d9" },
      { tag: "circle", cx: "13.7", cy: "13.5", r: "2.5", fill: "#8b5cf6" },
      { tag: "circle", cx: "12", cy: "17", r: "2.5", fill: "#7c3aed" }
    ]
  },
  {
    id: "watermelon",
    label: "Dưa hấu",
    tint: "#fce7f3",
    shapes: [
      { tag: "path", d: "M3.5 11.5a8.5 8.5 0 0 0 17 0Z", fill: "#16a34a" },
      { tag: "path", d: "M5 11.5a7 7 0 0 0 14 0Z", fill: "#bbf7d0" },
      { tag: "path", d: "M6 11.5a6 6 0 0 0 12 0Z", fill: "#f43f5e" },
      { tag: "circle", cx: "9.5", cy: "13.7", r: "0.75", fill: "#1f2937" },
      { tag: "circle", cx: "12", cy: "15", r: "0.75", fill: "#1f2937" },
      { tag: "circle", cx: "14.5", cy: "13.7", r: "0.75", fill: "#1f2937" }
    ]
  },
  {
    id: "pineapple",
    label: "Quả dứa",
    tint: "#fef3c7",
    shapes: [
      { tag: "path", d: "M12 8.5l-2.8-4.5 2.8 1.5L14.8 4 12 8.5Z", fill: "#16a34a" },
      { tag: "path", d: "M12 8.8l-4.5-2.5 2.4 3.5h4.2l2.4-3.5L12 8.8Z", fill: "#22c55e" },
      { tag: "rect", x: "7", y: "9", width: "10", height: "11.5", rx: "5", fill: "#f59e0b" },
      { tag: "path", d: "M8.5 12l7 4.5M15.5 12l-7 4.5M9.5 17.5l5-5.5", stroke: "#b45309", "stroke-width": "1.2", "stroke-linecap": "round" }
    ]
  }
];

// Tham chiếu DOM
const cardGrid = document.getElementById("card-grid");
const movesCountEl = document.getElementById("moves-count");
const pairsCountEl = document.getElementById("pairs-count");
const timerDisplayEl = document.getElementById("timer-display");
const bestScoreEl = document.getElementById("best-score");
const liveStatusEl = document.getElementById("live-status");
const restartBtn = document.getElementById("restart-btn");

const victoryModal = document.getElementById("victory-modal");
const victorySubtitleEl = document.getElementById("victory-subtitle");
const victoryStarsEl = document.getElementById("victory-stars");
const finalMovesEl = document.getElementById("final-moves");
const finalTimeEl = document.getElementById("final-time");
const finalBestEl = document.getElementById("final-best");
const playAgainBtn = document.getElementById("play-again-btn");
const closeModalBtn = document.getElementById("close-modal-btn");
const confettiLayer = document.getElementById("confetti-layer");

// Trạng thái trò chơi
let firstCard = null;
let secondCard = null;
let isBoardLocked = false;
let moves = 0;
let matchedPairs = 0;
let elapsedSeconds = 0;
let timerId = null;
let mismatchTimeoutId = null;
let victoryTimeoutId = null;
let hasStarted = false;

/**
 * Thuật toán Fisher-Yates Shuffle (xáo trộn đồng đều, không thiên lệch).
 */
function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Tạo bộ bài 16 thẻ (nhân đôi 8 biểu tượng rồi xáo trộn ngẫu nhiên).
 */
function createShuffledDeck() {
  const doubled = [...CARD_SYMBOLS, ...CARD_SYMBOLS].map((symbol, idx) => ({
    ...symbol,
    uid: `${symbol.id}-${idx}`
  }));
  return shuffleArray(doubled);
}

/**
 * Tạo phần tử SVG an toàn bằng createElementNS (không dùng innerHTML).
 */
function createSymbolSvg(symbol) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");

  for (const shape of symbol.shapes) {
    const el = document.createElementNS(SVG_NS, shape.tag);
    for (const [attr, val] of Object.entries(shape)) {
      if (attr !== "tag") {
        el.setAttribute(attr, val);
      }
    }
    svg.append(el);
  }
  return svg;
}

/**
 * Tạo biểu tượng mặt sau thẻ bài (ngôi sao kim cương vector).
 */
function createBackEmblemSvg() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "card-back-emblem");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute(
    "d",
    "M12 2.5l2.4 6.2 6.6.6-5 4.3 1.5 6.4-5.5-3.4-5.5 3.4 1.5-6.4-5-4.3 6.6-.6L12 2.5Z"
  );
  path.setAttribute("fill", "currentColor");
  svg.append(path);
  return svg;
}

function formatTime(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const secs = String(totalSeconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function loadBestMoves() {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const num = Number(raw);
    return Number.isInteger(num) && num >= CARD_SYMBOLS.length ? num : null;
  } catch {
    return null;
  }
}

function saveBestMoves(newMoves) {
  const currentBest = loadBestMoves();
  if (currentBest !== null && newMoves >= currentBest) {
    return currentBest;
  }
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(newMoves));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
  return newMoves;
}

function updateHud() {
  movesCountEl.textContent = String(moves);
  pairsCountEl.textContent = `${matchedPairs} / ${CARD_SYMBOLS.length}`;
  timerDisplayEl.textContent = formatTime(elapsedSeconds);

  const best = loadBestMoves();
  bestScoreEl.textContent = best !== null ? `${best} lượt` : "—";
}

function startTimerIfNeeded() {
  if (hasStarted) return;
  hasStarted = true;
  timerId = window.setInterval(() => {
    elapsedSeconds += 1;
    timerDisplayEl.textContent = formatTime(elapsedSeconds);
  }, 1000);
}

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function resetTurnSelection() {
  firstCard = null;
  secondCard = null;
  isBoardLocked = false;
}

/**
 * Tạo hiệu ứng confetti nhẹ khi chiến thắng.
 */
function launchConfetti() {
  confettiLayer.replaceChildren();
  const colors = ["#4f46e5", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < 28; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDelay = `${(Math.random() * 0.45).toFixed(2)}s`;
    piece.style.setProperty("--fall-dur", `${(1.3 + Math.random() * 1.1).toFixed(2)}s`);
    fragment.append(piece);
  }
  confettiLayer.append(fragment);
}

/**
 * Vẽ 1–3 sao đánh giá dựa trên số lượt lật.
 */
function renderVictoryStars(totalMoves) {
  const earned = totalMoves <= 12 ? 3 : totalMoves <= 18 ? 2 : 1;
  victoryStarsEl.replaceChildren();
  victoryStarsEl.setAttribute("aria-label", `Đạt ${earned} trên 3 sao`);

  for (let i = 1; i <= 3; i += 1) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", i <= earned ? "star-icon is-earned" : "star-icon");
    svg.setAttribute("aria-hidden", "true");

    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute(
      "d",
      "M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.4l1.2-6.5-4.8-4.6 6.6-.9 2.9-6Z"
    );
    path.setAttribute("fill", "currentColor");
    svg.append(path);
    victoryStarsEl.append(svg);
  }
}

/**
 * Hiển thị bảng chúc mừng chiến thắng khi mở toàn bộ 8 cặp thẻ.
 */
function handleVictory() {
  stopTimer();
  const best = saveBestMoves(moves);
  updateHud();

  finalMovesEl.textContent = String(moves);
  finalTimeEl.textContent = formatTime(elapsedSeconds);
  finalBestEl.textContent = best !== null ? `${best} lượt` : `${moves} lượt`;

  const isNewRecord = best === moves;
  victorySubtitleEl.textContent = isNewRecord
    ? `Xuất sắc! Bạn đã lập kỷ lục mới với ${moves} lượt lật.`
    : `Bạn đã hoàn thành toàn bộ 8 cặp thẻ trong ${moves} lượt lật.`;

  renderVictoryStars(moves);
  launchConfetti();
  liveStatusEl.textContent = `Chiến thắng! Bạn đã mở hết 8 cặp thẻ sau ${moves} lượt lật.`;

  victoryTimeoutId = window.setTimeout(() => {
    victoryTimeoutId = null;
    if (!victoryModal.open) {
      victoryModal.showModal();
    }
  }, 420);
}

/**
 * Xử lý logic click lật từng thẻ bài.
 */
function handleCardClick(cardEl) {
  // Chặn click khi bàn đang khóa (chờ 1s), thẻ đang mở, hoặc thẻ đã ghép cặp
  if (isBoardLocked) return;
  if (cardEl === firstCard) return;
  if (cardEl.classList.contains("is-matched") || cardEl.classList.contains("is-flipped")) return;

  startTimerIfNeeded();

  // Lật ngửa thẻ
  cardEl.classList.add("is-flipped");
  cardEl.setAttribute("aria-pressed", "true");
  cardEl.setAttribute("aria-label", `Thẻ ${cardEl.dataset.label} (đang mở)`);

  // Nếu đây là thẻ thứ nhất trong lượt
  if (!firstCard) {
    firstCard = cardEl;
    liveStatusEl.textContent = `Đã mở thẻ "${cardEl.dataset.label}". Hãy chọn thẻ thứ hai.`;
    return;
  }

  // Đây là thẻ thứ hai -> khóa bảng, tăng số lượt lật và so sánh
  secondCard = cardEl;
  isBoardLocked = true;
  moves += 1;
  updateHud();

  const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

  if (isMatch) {
    // 2 thẻ giống nhau -> giữ nguyên trạng thái mở
    firstCard.classList.add("is-matched");
    secondCard.classList.add("is-matched");
    firstCard.disabled = true;
    secondCard.disabled = true;
    firstCard.setAttribute("aria-label", `Thẻ ${firstCard.dataset.label} (đã ghép cặp)`);
    secondCard.setAttribute("aria-label", `Thẻ ${secondCard.dataset.label} (đã ghép cặp)`);

    matchedPairs += 1;
    updateHud();
    liveStatusEl.textContent = `Chính xác! Bạn đã tìm thấy cặp "${firstCard.dataset.label}" (${matchedPairs}/${CARD_SYMBOLS.length}).`;

    resetTurnSelection();

    if (matchedPairs === CARD_SYMBOLS.length) {
      handleVictory();
    }
  } else {
    // 2 thẻ khác nhau -> đánh dấu lệch và tự động lật úp sau đúng 1 giây
    const cardA = firstCard;
    const cardB = secondCard;
    cardA.classList.add("is-mismatch");
    cardB.classList.add("is-mismatch");
    liveStatusEl.textContent = `"${cardA.dataset.label}" và "${cardB.dataset.label}" không khớp — đang lật úp lại...`;

    mismatchTimeoutId = window.setTimeout(() => {
      cardA.classList.remove("is-flipped", "is-mismatch");
      cardB.classList.remove("is-flipped", "is-mismatch");
      cardA.setAttribute("aria-pressed", "false");
      cardB.setAttribute("aria-pressed", "false");
      cardA.setAttribute("aria-label", `Thẻ bài số ${cardA.dataset.index} (đang úp)`);
      cardB.setAttribute("aria-label", `Thẻ bài số ${cardB.dataset.index} (đang úp)`);

      mismatchTimeoutId = null;
      resetTurnSelection();
    }, MISMATCH_DELAY_MS);
  }
}

/**
 * Dựng 1 thẻ bài DOM hoàn chỉnh với cấu trúc 3D Flip (mặt úp + mặt ngửa).
 */
function createCardElement(cardData, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "memory-card";
  button.dataset.symbol = cardData.id;
  button.dataset.label = cardData.label;
  button.dataset.index = String(index + 1);
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-label", `Thẻ bài số ${index + 1} (đang úp)`);

  const inner = document.createElement("span");
  inner.className = "card-inner";

  // Mặt úp
  const backFace = document.createElement("span");
  backFace.className = "card-face card-face--back";
  const pattern = document.createElement("span");
  pattern.className = "card-back-pattern";
  backFace.append(pattern, createBackEmblemSvg());

  // Mặt ngửa
  const frontFace = document.createElement("span");
  frontFace.className = "card-face card-face--front";

  const checkBadge = document.createElement("span");
  checkBadge.className = "match-check";
  checkBadge.setAttribute("aria-hidden", "true");
  checkBadge.textContent = "✓";

  const iconWrap = document.createElement("span");
  iconWrap.className = "card-icon-wrap";
  iconWrap.style.setProperty("--card-tint", cardData.tint);
  iconWrap.append(createSymbolSvg(cardData));

  const labelEl = document.createElement("span");
  labelEl.className = "card-name";
  labelEl.textContent = cardData.label;

  frontFace.append(checkBadge, iconWrap, labelEl);
  inner.append(backFace, frontFace);
  button.append(inner);

  button.addEventListener("click", () => handleCardClick(button));
  return button;
}

/**
 * Khởi tạo / Chơi lại ván mới.
 */
function initGame() {
  // Hủy mọi bộ đếm cũ để tránh race-condition khi bấm Chơi lại giữa chừng
  stopTimer();
  if (mismatchTimeoutId !== null) {
    window.clearTimeout(mismatchTimeoutId);
    mismatchTimeoutId = null;
  }
  if (victoryTimeoutId !== null) {
    window.clearTimeout(victoryTimeoutId);
    victoryTimeoutId = null;
  }

  if (victoryModal.open) {
    victoryModal.close();
  }

  firstCard = null;
  secondCard = null;
  isBoardLocked = false;
  moves = 0;
  matchedPairs = 0;
  elapsedSeconds = 0;
  hasStarted = false;

  updateHud();
  liveStatusEl.textContent = "Đã xáo trộn 16 thẻ bài! Nhấn vào hai thẻ bất kỳ để bắt đầu.";

  const deck = createShuffledDeck();
  const fragment = document.createDocumentFragment();
  deck.forEach((cardData, idx) => {
    fragment.append(createCardElement(cardData, idx));
  });

  cardGrid.replaceChildren(fragment);
}

// Sự kiện nút Chơi lại & modal chiến thắng
restartBtn.addEventListener("click", initGame);
playAgainBtn.addEventListener("click", initGame);
closeModalBtn.addEventListener("click", () => victoryModal.close());
victoryModal.addEventListener("click", (event) => {
  if (event.target === victoryModal) victoryModal.close();
});

// Bắt đầu game khi tải trang
initGame();
