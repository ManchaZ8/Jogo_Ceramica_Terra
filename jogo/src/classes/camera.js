class Camera {
  constructor(canvas, target) {
    this.canvas = canvas;
    this.target = target;
    this.offsetX = 0;
    this.offsetY = 0;
  }

  update() {
    if (this.target) {
      this.offsetX =
        this.canvas.width / 2 -
        (this.target.position.x + this.target.width / 2);

      this.offsetY =
        this.canvas.height / 2 -
        (this.target.position.y + this.target.height / 2);
    }
  }

  getOffsetX() {
    return this.offsetX;
  }

  getOffsetY() {
    return this.offsetY;
  }
}

export default Camera;
