const LABELS = ["납기일", "DEADLINE", "마감임박", "제출 언제?"];

export class DeadlineBar {
  constructor(options = {}) {
    this.root = options.root ?? null;
    this.fill = options.fill ?? null;
    this.ticker = options.ticker ?? null;
    this.dangerTarget = options.dangerTarget ?? this.root;
    this.baseHeight = options.baseHeight ?? 6;
    this.maxHeight = options.maxHeight ?? 100;
    this.height = this.baseHeight;
    this.baseRisePerSecond = options.baseRisePerSecond ?? 4.2;
    this.scoreAcceleration = options.scoreAcceleration ?? 0.15;
    this.reliefPower = options.reliefPower ?? 2.4;
    this.punishPower = options.punishPower ?? 3.8;

    this.seedTicker();
    this.render();
  }

  update(deltaTime, score) {
    const deltaSeconds = deltaTime / 1000;
    const rise = this.baseRisePerSecond + score * this.scoreAcceleration;

    this.height += rise * deltaSeconds;
    this.height = Math.min(this.maxHeight, Math.max(0, this.height));
    this.render();
  }

  relieve(amount = 1) {
    this.height -= this.reliefPower * amount;
    this.height = Math.max(this.baseHeight, this.height);
    this.render();
  }

  punish(amount = 1) {
    this.height += this.punishPower * amount;
    this.height = Math.min(this.maxHeight, this.height);
    this.render();
  }

  getHeight() {
    return this.height;
  }

  getTopY() {
    if (!this.root) {
      return Number.POSITIVE_INFINITY;
    }

    const rect = this.root.getBoundingClientRect();

    return rect.bottom - rect.height * (this.height / 100);
  }

  getPlayerThresholdPercent(player) {
    if (!this.root || !player) {
      return Number.POSITIVE_INFINITY;
    }

    const rect = this.root.getBoundingClientRect();
    const footY = player.getFootY();
    const offsetFromBottom = rect.bottom - footY;

    return (offsetFromBottom / rect.height) * 100;
  }

  getDistanceToPlayer(player) {
    if (!player) {
      return Number.POSITIVE_INFINITY;
    }

    return this.getTopY() - player.getFootY();
  }

  isCollidingWithPlayer(player) {
    if (!player) {
      return false;
    }

    return this.height >= this.getPlayerThresholdPercent(player);
  }

  reset() {
    this.height = this.baseHeight;
    this.render();
  }

  seedTicker() {
    if (!this.ticker || this.ticker.childElementCount > 0) {
      return;
    }

    const textRuns = Array.from({ length: 4 }, () => LABELS).flat();

    textRuns.forEach((label) => {
      const span = document.createElement("span");
      span.textContent = label;
      this.ticker.appendChild(span);
    });
  }

  render() {
    if (this.fill) {
      this.fill.style.height = `${this.height}%`;
    }

    if (this.root) {
      this.root.style.setProperty("--deadline-height", `${this.height}%`);
    }

    if (this.dangerTarget) {
      const danger = Math.min(1, Math.max(0, (this.height - 8) / 48));
      this.dangerTarget.style.setProperty("--deadline-danger", danger.toFixed(3));
    }
  }
}
