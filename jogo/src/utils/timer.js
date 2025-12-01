// GameTimer.js
class GameTimer {
  constructor() {
    this.startTime = performance.now();
    this.totalPausedDuration = 0;
    this.paused = false;
    this.pauseStartTime = 0;
    this.lastFrameTime = performance.now();
  }

  update() {
    const now = performance.now();
    const deltaTime = now - this.lastFrameTime;
    if (!this.paused) {
      this.lastFrameTime = now;
    }
    return deltaTime;
  }

  getGameTime() {
    const now = performance.now();
    if (this.paused) {
      return this.pauseStartTime - this.startTime - this.totalPausedDuration;
    } else {
      return now - this.startTime - this.totalPausedDuration;
    }
  }

  pause() {
    if (!this.paused) {
      this.paused = true;
      this.pauseStartTime = performance.now();
    }
  }

  resume() {
    if (this.paused) {
      const now = performance.now();
      this.totalPausedDuration += now - this.pauseStartTime;
      this.paused = false;
    }
  }

  reset() {
    this.startTime = performance.now();
    this.totalPausedDuration = 0;
    this.paused = false;
    this.lastFrameTime = performance.now();
  }
}

export default GameTimer;
