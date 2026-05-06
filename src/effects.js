export class Effects {
  constructor({ frame }) {
    this.frame = frame ?? null;
    this.floatingLayer = this.createFloatingLayer();
  }

  createFloatingLayer() {
    if (!this.frame) {
      return null;
    }

    const existing = this.frame.querySelector("[data-floating-text-layer]");
    if (existing) {
      return existing;
    }

    const layer = document.createElement("div");
    layer.className = "floating-text-layer";
    layer.setAttribute("data-floating-text-layer", "");
    this.frame.appendChild(layer);

    return layer;
  }

  shakeScreen() {
    if (!this.frame) {
      return;
    }

    this.frame.classList.remove("is-shaking");

    window.requestAnimationFrame(() => {
      this.frame?.classList.add("is-shaking");

      window.setTimeout(() => {
        this.frame?.classList.remove("is-shaking");
      }, 240);
    });
  }

  flashRed() {
    if (!this.frame) {
      return;
    }

    this.frame.classList.remove("is-flashing");

    window.requestAnimationFrame(() => {
      this.frame?.classList.add("is-flashing");

      window.setTimeout(() => {
        this.frame?.classList.remove("is-flashing");
      }, 760);
    });
  }

  impactGameOver() {
    if (!this.frame) {
      return;
    }

    this.frame.classList.remove("is-shaking-hard", "is-flashing");

    window.requestAnimationFrame(() => {
      this.frame?.classList.add("is-shaking-hard");
      this.frame?.classList.add("is-flashing");

      window.setTimeout(() => {
        this.frame?.classList.remove("is-shaking-hard");
      }, 460);

      window.setTimeout(() => {
        this.frame?.classList.remove("is-flashing");
      }, 820);
    });
  }

  showFloatingText(text, type = "success") {
    if (!this.floatingLayer || !text) {
      return;
    }

    const node = document.createElement("div");
    node.className = `floating-text floating-text--${type}`;
    node.textContent = text;

    const left = 18 + Math.random() * 46;
    const drift = -12 + Math.random() * 24;
    node.style.left = `${left}%`;
    node.style.setProperty("--float-drift", `${drift}px`);

    this.floatingLayer.appendChild(node);

    window.setTimeout(() => {
      node.remove();
    }, 1500);
  }
}
