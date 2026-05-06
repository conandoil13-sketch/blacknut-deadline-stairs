const SUCCESS_LINES = [
  "거의 다 했어요",
  "지금 보내려고 했어요",
  "진짜 최종본입니다",
  "압축만 하면 돼요",
  "메일 쓰는 중",
  "오늘 안에는 됩니다",
];

const PRESSURE_LINES = [
  "방금 보낸다며",
  "제출 언제?",
  "수정본 부탁드립니다",
  "오늘까지 가능할까요?",
  "납기일이 다가옵니다",
  "마감임박",
];

export class Game {
  constructor(options) {
    this.player = options.player ?? null;
    this.stairs = options.stairs ?? null;
    this.deadline = options.deadline ?? null;
    this.effects = options.effects ?? null;
    this.state = "ready";
    this.storageKey = options.storageKey ?? "blacknut-deadline-stairs-best-score";
    this.updateHud = options.updateHud ?? (() => {});
    this.updateInput = options.updateInput ?? (() => {});
    this.showStartOverlay = options.showStartOverlay ?? (() => {});
    this.hideOverlays = options.hideOverlays ?? (() => {});
    this.showGameOverOverlay = options.showGameOverOverlay ?? (() => {});
    this.scores = {
      currentScore: 0,
      bestScore: this.loadBestScore(options.defaultBestScore ?? 0),
    };
    this.rafId = null;
    this.lastFrameTime = 0;
    this.panicThreshold = options.panicThreshold ?? 132;
    this.failureGraceMs = options.failureGraceMs ?? 360;
    this.failureGraceUntil = 0;
    this.nextMilestone = 10;
    this.dangerTextCooldownMs = options.dangerTextCooldownMs ?? 1800;
    this.nextDangerTextAt = 0;

    this.updateHud(this.scores);
    this.updateInput("ready");
    this.loop = this.loop.bind(this);
    this.startLoop();
  }

  start() {
    this.resetBoard();
    this.state = "playing";
    this.hideOverlays();
    this.updateInput("ready");
    this.lastFrameTime = 0;
  }

  restart() {
    this.start();
  }

  handleInput = ({ direction, source }) => {
    if (this.state !== "playing") {
      this.updateInput("ready");
      return;
    }

    this.player?.toggleFace();
    const expected = this.stairs?.getNextDirection();
    this.updateInput(direction);

    if (!expected) {
      return;
    }

    if (direction === expected) {
      this.handleSuccess(direction);
      return;
    }

    this.handleFailure();
  };

  setGameOver() {
    if (this.state === "gameover") {
      return;
    }

    if (this.scores.currentScore > this.scores.bestScore) {
      this.scores.bestScore = this.scores.currentScore;
      this.saveBestScore(this.scores.bestScore);
    }

    this.state = "gameover";
    this.player?.mistake();
    this.effects?.impactGameOver();
    this.effects?.showFloatingText("납기일에 붙잡혔습니다", "danger");
    this.updateHud(this.scores);
    this.showGameOverOverlay(this.scores);
  }

  handleSuccess(direction) {
    if (this.stairs?.isAnimating) {
      return;
    }

    this.player?.moveTo(direction);
    this.player?.step();

    const advanced = this.stairs?.advance();

    if (!advanced) {
      return;
    }

    this.scores.currentScore += 1;
    this.deadline?.relieve(1);

    if (this.scores.currentScore > this.scores.bestScore) {
      this.scores.bestScore = this.scores.currentScore;
      this.saveBestScore(this.scores.bestScore);
    }

    this.updateHud(this.scores);

    if (this.scores.currentScore >= this.nextMilestone) {
      this.effects?.showFloatingText(this.pickRandom(SUCCESS_LINES), "success");
      this.nextMilestone += 10;
    }
  }

  handleFailure() {
    this.player?.mistake();
    this.deadline?.punish(1);
    this.effects?.shakeScreen();
    this.effects?.flashRed();
    this.effects?.showFloatingText(this.pickRandom(PRESSURE_LINES), "warning");
    this.failureGraceUntil = performance.now() + this.failureGraceMs;
  }

  resetBoard() {
    this.scores.currentScore = 0;
    this.updateHud(this.scores);
    this.stairs?.reset();
    this.deadline?.reset();
    this.player?.moveTo("right");
    this.player?.idle();
    this.lastFrameTime = 0;
    this.failureGraceUntil = 0;
    this.nextMilestone = 10;
    this.nextDangerTextAt = 0;
  }

  startLoop() {
    if (this.rafId !== null) {
      return;
    }

    this.rafId = window.requestAnimationFrame(this.loop);
  }

  loop(timestamp) {
    if (this.state === "playing") {
      if (this.lastFrameTime === 0) {
        this.lastFrameTime = timestamp;
      }

      const deltaTime = timestamp - this.lastFrameTime;
      this.lastFrameTime = timestamp;
      this.deadline?.update(deltaTime, this.scores.currentScore);
      this.updateThreatState();
    } else {
      this.lastFrameTime = timestamp;
    }

    this.rafId = window.requestAnimationFrame(this.loop);
  }

  updateThreatState() {
    if (!this.deadline || !this.player) {
      return;
    }

    const distance = this.deadline.getDistanceToPlayer(this.player);
    const now = performance.now();

    if (now >= this.failureGraceUntil && this.deadline.isCollidingWithPlayer(this.player)) {
      this.setGameOver();
      return;
    }

    if (distance <= this.panicThreshold) {
      this.player.panic();
      if (now >= this.nextDangerTextAt) {
        this.effects?.showFloatingText(this.pickRandom(PRESSURE_LINES), "danger");
        this.nextDangerTextAt = now + this.dangerTextCooldownMs;
      }
      return;
    }

    if (this.player.state === "panic") {
      this.player.idle();
    }
  }

  pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  loadBestScore(fallback) {
    try {
      const stored = window.localStorage.getItem(this.storageKey);
      const parsed = Number(stored);

      if (Number.isFinite(parsed) && parsed >= 0) {
        return parsed;
      }
    } catch (error) {
      console.warn("[storage] failed to load best score", error);
    }

    return fallback;
  }

  saveBestScore(score) {
    try {
      window.localStorage.setItem(this.storageKey, String(score));
    } catch (error) {
      console.warn("[storage] failed to save best score", error);
    }
  }
}
