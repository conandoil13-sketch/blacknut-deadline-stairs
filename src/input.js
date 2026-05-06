const DEFAULT_COOLDOWN = 64;

export class InputManager {
  constructor(options = {}) {
    this.root = options.root ?? document;
    this.zones = options.zones ?? [];
    this.cooldown = options.cooldown ?? DEFAULT_COOLDOWN;
    this.onInput = () => {};
    this.lastInputAt = 0;
    this.lastTouchAt = 0;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
    this.handleClick = this.handleClick.bind(this);
    this.handleGestureStart = this.handleGestureStart.bind(this);
  }

  setHandler(handler) {
    this.onInput = typeof handler === "function" ? handler : () => {};
  }

  attach() {
    this.root.addEventListener("keydown", this.handleKeyDown);
    this.root.addEventListener("gesturestart", this.handleGestureStart, {
      passive: false,
    });

    this.zones.forEach((zone) => {
      zone.addEventListener("touchstart", this.handleTouchStart, { passive: false });
      zone.addEventListener("click", this.handleClick);
    });
  }

  destroy() {
    this.root.removeEventListener("keydown", this.handleKeyDown);
    this.root.removeEventListener("gesturestart", this.handleGestureStart);

    this.zones.forEach((zone) => {
      zone.removeEventListener("touchstart", this.handleTouchStart);
      zone.removeEventListener("click", this.handleClick);
    });
  }

  handleKeyDown(event) {
    const key = event.key.toLowerCase();

    if (key === "arrowleft" || key === "a") {
      event.preventDefault();
      this.emit("left", event);
      return;
    }

    if (key === "arrowright" || key === "d") {
      event.preventDefault();
      this.emit("right", event);
    }
  }

  handleTouchStart(event) {
    if (event.touches.length > 1) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    this.lastTouchAt = performance.now();

    const zone = event.currentTarget;
    const direction = zone?.dataset.inputZone;

    if (!direction) {
      return;
    }

    this.emit(direction, event);
  }

  handleClick(event) {
    if (performance.now() - this.lastTouchAt < 500) {
      event.preventDefault();
      return;
    }

    const zone = event.currentTarget;
    const direction = zone?.dataset.inputZone;

    if (!direction) {
      return;
    }

    this.emit(direction, event);
  }

  handleGestureStart(event) {
    event.preventDefault();
  }

  emit(direction, event) {
    const now = performance.now();

    if (now - this.lastInputAt < this.cooldown) {
      return;
    }

    this.lastInputAt = now;
    this.onInput({
      direction,
      source: event.type,
      at: now,
    });
  }
}
