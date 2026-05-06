const currentScoreNode = document.querySelector("[data-current-score]");
const bestScoreNode = document.querySelector("[data-best-score]");
const finalScoreNode = document.querySelector("[data-final-score]");
const finalBestNode = document.querySelector("[data-final-best]");
const inputIndicatorNode = document.querySelector("[data-input-indicator]");
const startOverlayNode = document.querySelector('[data-overlay="start"]');
const gameOverOverlayNode = document.querySelector('[data-overlay="gameover"]');
const gameOverTitleNode = document.querySelector("[data-gameover-title]");
const gameOverSummaryNode = document.querySelector("[data-gameover-summary]");

export function syncScores({ currentScore, bestScore }) {
  if (currentScoreNode) {
    currentScoreNode.textContent = String(currentScore);
  }

  if (bestScoreNode) {
    bestScoreNode.textContent = String(bestScore);
  }

  if (finalScoreNode) {
    finalScoreNode.textContent = String(currentScore);
  }

  if (finalBestNode) {
    finalBestNode.textContent = String(bestScore);
  }
}

export function showInputFeedback(direction) {
  if (!inputIndicatorNode) {
    return;
  }

  if (direction === "ready") {
    inputIndicatorNode.textContent = "입력 대기 중";
    return;
  }

  inputIndicatorNode.textContent = `입력: ${direction.toUpperCase()}`;
}

export function showStartOverlay() {
  startOverlayNode?.classList.remove("is-hidden");
  gameOverOverlayNode?.classList.add("is-hidden");
}

export function hideAllOverlays() {
  startOverlayNode?.classList.add("is-hidden");
  gameOverOverlayNode?.classList.add("is-hidden");
}

export function showGameOverOverlay(scores) {
  syncScores(scores);
  if (gameOverTitleNode) {
    gameOverTitleNode.textContent = "납기일에 붙잡혔습니다";
  }

  if (gameOverSummaryNode) {
    gameOverSummaryNode.textContent = `최종 기록: ${scores.currentScore}계단`;
  }

  startOverlayNode?.classList.add("is-hidden");
  gameOverOverlayNode?.classList.remove("is-hidden");
}
