const PLAYER_IMAGE_SOURCES = [
  "./assets/images/blacknut_smile.png",
  "./assets/images/blacknut_cry.png",
];
const SIDES = {
  left: {
    left: "32%",
    direction: "left",
  },
  right: {
    left: "68%",
    direction: "right",
  },
};

export class Player {
  constructor(container) {
    this.container = container;
    this.position = "right";
    this.direction = "right";
    this.state = "idle";
    this.faceIndex = 0;

    this.element = this.createElement();
    this.faceFrame = this.element.querySelector(".player__head");
    this.faceImage = this.element.querySelector(".player__face");

    this.container.appendChild(this.element);
    this.bindImageFallback();
    this.render();
  }

  render() {
    this.element.classList.remove(
      "player--left",
      "player--right",
      "player--facing-left",
      "player--idle",
      "player--step",
      "player--mistake",
      "player--panic",
    );
    this.element.classList.add(`player--${this.position}`);
    this.element.classList.add(`player--${this.state}`);

    if (this.direction === "left") {
      this.element.classList.add("player--facing-left");
    }
  }

  createElement() {
    const root = document.createElement("div");
    root.className = "player player--right";
    root.setAttribute("role", "img");
    root.setAttribute("aria-label", "블랙넛 밈 캐릭터");

    root.innerHTML = `
      <div class="player__sprite">
        <div class="player__shadow" aria-hidden="true"></div>
        <div class="player__sweat" aria-hidden="true"></div>
        <div class="player__head">
          <img class="player__face" src="${PLAYER_IMAGE_SOURCES[0]}" alt="블랙넛 얼굴" />
          <div class="player__face-fallback" aria-hidden="true">BN</div>
          <div class="player__face-ring" aria-hidden="true"></div>
        </div>
        <div class="player__label" aria-hidden="true">BLACKNUT</div>
        <div class="player__hood" aria-hidden="true"></div>
        <div class="player__arm player__arm--left" aria-hidden="true"></div>
        <div class="player__arm player__arm--right" aria-hidden="true"></div>
        <div class="player__body" aria-hidden="true"></div>
        <div class="player__leg player__leg--left" aria-hidden="true">
          <div class="player__foot"></div>
        </div>
        <div class="player__leg player__leg--right" aria-hidden="true">
          <div class="player__foot"></div>
        </div>
      </div>
    `;

    return root;
  }

  bindImageFallback() {
    if (!this.faceImage || !this.faceFrame) {
      return;
    }

    this.faceImage.addEventListener("error", () => {
      this.faceFrame.classList.add("has-image-error");
    });

    this.faceImage.addEventListener("load", () => {
      this.faceFrame.classList.remove("has-image-error");
    });
  }

  setFaceByIndex(index) {
    if (!this.faceImage) {
      return;
    }

    this.faceIndex = index % PLAYER_IMAGE_SOURCES.length;
    this.faceImage.src = PLAYER_IMAGE_SOURCES[this.faceIndex];
  }

  toggleFace() {
    this.setFaceByIndex(this.faceIndex + 1);
  }

  setState(nextState) {
    this.state = nextState;
    this.render();

    if (nextState === "step" || nextState === "mistake") {
      window.setTimeout(() => {
        if (this.state === nextState) {
          this.setState("idle");
        }
      }, nextState === "step" ? 95 : 135);
    }
  }

  moveTo(side) {
    const nextSide = SIDES[side];

    if (!nextSide) {
      return;
    }

    this.position = side;
    this.direction = nextSide.direction;
    this.render();
  }

  step() {
    this.setState("step");
  }

  mistake() {
    this.setState("mistake");
  }

  panic() {
    this.setState("panic");
  }

  idle() {
    this.setState("idle");
  }

  getFootY() {
    if (!this.element) {
      return Number.POSITIVE_INFINITY;
    }

    const rect = this.element.getBoundingClientRect();

    return rect.bottom - 6;
  }
}
