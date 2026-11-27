// Gobble Dash — KeyboardMouse input: keyboard and mouse share one state.
// Arrow keys / WASD move, Space / Up / click jumps, Down ducks and hides,
// Enter starts, R restarts, M mutes. Buttons on the title and end screens
// are rectangles the mouse (or a tap) can press.

export class KeyboardMouse {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.click = null;
    this.clickConsumed = true;

    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.keys.add(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.pressed.clear();
    });

    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      this.click = {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
      };
      this.clickConsumed = false;
    });
  }

  // Call once per frame after the game has read the input.
  endFrame() {
    this.pressed.clear();
    this.clickConsumed = true;
  }

  wasPressed(...codes) {
    return codes.some((code) => this.pressed.has(code));
  }

  isDown(...codes) {
    return codes.some((code) => this.keys.has(code));
  }

  get moveLeft() {
    return this.isDown('ArrowLeft', 'KeyA');
  }

  get moveRight() {
    return this.isDown('ArrowRight', 'KeyD');
  }

  get duck() {
    return this.isDown('ArrowDown', 'KeyS');
  }

  get jumpPressed() {
    return this.wasPressed('Space', 'ArrowUp', 'KeyW');
  }

  get jumpClicked() {
    return this.click && !this.clickConsumed;
  }

  consumeClick() {
    this.clickConsumed = true;
    const click = this.click;
    this.click = null;
    return click;
  }

  static pointInRect(point, rect) {
    return (
      point &&
      point.x >= rect.x &&
      point.x <= rect.x + rect.width &&
      point.y >= rect.y &&
      point.y <= rect.y + rect.height
    );
  }
}
