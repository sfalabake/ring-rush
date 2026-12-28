export class RotationEngine {
  constructor(ringStates = []) {
    this.ringStates = ringStates;
    this.isRunning = false;
    this.animationFrameId = null;
    this.lastTimestamp = null;
    this.tick = this.tick.bind(this);
  }

  setRings(ringStates) {
    this.stop();
    this.ringStates = ringStates;
    this.applyTransforms();
  }

  start() {
    if (this.isRunning || this.ringStates.length === 0) {
      return;
    }
    this.isRunning = true;
    this.lastTimestamp = null;
    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  pause() {
    if (!this.isRunning) {
      return;
    }
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.lastTimestamp = null;
  }

  stop() {
    this.pause();
    this.ringStates.forEach((ring) => {
      ring.angle = 0;
    });
  }

  tick(timestamp) {
    if (!this.isRunning) {
      return;
    }

    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
    }

    // Cap delta time at 50ms to prevent jumps after switching tabs
    const deltaSeconds = Math.min(
      (timestamp - this.lastTimestamp) / 1000,
      0.05
    );
    this.lastTimestamp = timestamp;

    this.ringStates.forEach((ring) => {
      const nextAngle = ring.angle + ring.speed * ring.direction * deltaSeconds;
      ring.angle = ((nextAngle % 360) + 360) % 360;
      ring.element.style.setProperty(
        "--ring-angle",
        `${ring.angle.toFixed(3)}deg`
      );
    });

    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  applyTransforms() {
    this.ringStates.forEach((ring) => {
      ring.element.style.setProperty(
        "--ring-angle",
        `${ring.angle.toFixed(3)}deg`
      );
    });
  }
}
