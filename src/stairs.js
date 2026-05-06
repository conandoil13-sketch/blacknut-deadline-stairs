import { STAIRS_CONFIG } from "./config.js";

const SIDES = ["left", "right"];

export class Stairs {
  constructor(container, options = {}) {
    this.container = container;
    this.visibleCount = options.visibleCount ?? STAIRS_CONFIG.visibleCount;
    this.baseBottom = options.baseBottom ?? STAIRS_CONFIG.baseBottom;
    this.gap = options.gap ?? STAIRS_CONFIG.gap;
    this.items = [];
    this.nextId = 0;
    this.isAnimating = false;
  }

  reset() {
    this.items = [];
    this.nextId = 0;
    this.isAnimating = false;

    if (!this.container) {
      return;
    }

    this.container.replaceChildren();

    for (let index = 0; index < this.visibleCount; index += 1) {
      const side = this.generateDirection(index);
      const item = this.createStair(side);
      this.items.push(item);
      this.container.appendChild(item.element);
      this.positionStair(item, index);
    }
  }

  getNextDirection() {
    return this.items[0]?.side ?? "left";
  }

  advance() {
    if (!this.container || this.items.length === 0 || this.isAnimating) {
      return false;
    }

    this.isAnimating = true;

    const passed = this.items.shift();
    const next = this.createStair(this.generateDirection(this.items.length));
    this.items.push(next);
    this.container.appendChild(next.element);

    if (passed) {
      passed.element.classList.add("stair--exit");
      passed.element.style.bottom = `${this.baseBottom - this.gap}%`;
    }

    this.positionStair(next, this.visibleCount, true);

    window.requestAnimationFrame(() => {
      this.items.forEach((item, index) => {
        this.positionStair(item, index);
      });
    });

    window.setTimeout(() => {
      passed?.element.remove();
      this.isAnimating = false;
    }, 84);

    return true;
  }

  createStair(side) {
    const element = document.createElement("div");
    element.className = `stair stair--${side}`;

    return {
      id: `stair-${this.nextId += 1}`,
      side,
      element,
    };
  }

  positionStair(item, index, isEntering = false) {
    item.element.classList.remove(
      "stair--left",
      "stair--right",
      "stair--exit",
      "stair--current",
    );
    item.element.classList.add(`stair--${item.side}`);
    if (index === 0) {
      item.element.classList.add("stair--current");
    }
    item.element.style.bottom = `${this.baseBottom + index * this.gap}%`;
    item.element.style.zIndex = String(30 - index);

    if (isEntering) {
      item.element.style.bottom = `${this.baseBottom + (index + 1) * this.gap}%`;
      window.requestAnimationFrame(() => {
        item.element.style.bottom = `${this.baseBottom + (index - 1) * this.gap}%`;
      });
    }
  }

  generateDirection(index) {
    if (index === 0 && this.items.length === 0) {
      return "right";
    }

    const previous = this.items[this.items.length - 1]?.side;
    const roll = Math.random();

    if (!previous) {
      return SIDES[Math.round(Math.random())];
    }

    if (roll < 0.58) {
      return previous === "left" ? "right" : "left";
    }

    return previous;
  }
}
