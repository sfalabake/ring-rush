export class GameEngine {
  constructor(rotationEngine, callbacks = {}) {
    this.rotationEngine = rotationEngine;
    this.callbacks = callbacks;

    this.level = null;
    this.status = "idle";
    this.score = 0;
    this.nextTarget = 1;
    this.timeLeft = 0;

    this.animationFrameId = null;
    this.lastTimestamp = null;
    this.tick = this.tick.bind(this);
  }

  loadLevel(levelConfig, ringStates) {
    this.stopLoop();
    this.level = levelConfig;
    this.status = "idle";
    this.score = 0;
    this.nextTarget = 1;
    this.timeLeft = levelConfig.duration;
    this.rotationEngine.setRings(ringStates);
    this.emitUpdate();
  }

  start() {
    if (!this.level) {
      return;
    }
    if (
      this.status === "running" ||
      this.status === "won" ||
      this.status === "lost"
    ) {
      return;
    }
    this.status = "running";
    this.lastTimestamp = null;
    this.emitUpdate();
    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  pause() {
    if (this.status !== "running") {
      return;
    }
    this.stopLoop();
    this.status = "paused";
    this.emitUpdate();
  }

  stopLoop() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.lastTimestamp = null;
  }

  tick(timestamp) {
    if (this.status !== "running") {
      return;
    }

    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
    }

    const deltaSeconds = Math.min(
      (timestamp - this.lastTimestamp) / 1000,
      0.05
    );
    this.lastTimestamp = timestamp;

    this.timeLeft = Math.max(0, this.timeLeft - deltaSeconds);
    this.rotationEngine.step(deltaSeconds);

    if (this.timeLeft <= 0) {
      this.finishRound("lost");
      return;
    }

    this.emitUpdate();
    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  selectNumber(num) {
    if (this.status !== "running") {
      return { valid: false, ignored: true };
    }

    if (num === this.nextTarget) {
      this.score = num;
      this.nextTarget += 1;

      if (this.score >= this.level.maxNumber) {
        this.finishRound("won");
        return { valid: true, completed: true };
      }

      this.emitUpdate();
      return { valid: true, completed: false };
    }

    return { valid: false, ignored: false };
  }

  finishRound(outcome) {
    this.stopLoop();
    this.status = outcome;
    this.emitUpdate();

    if (this.callbacks.onRoundEnd) {
      this.callbacks.onRoundEnd({
        outcome,
        score: this.score,
        maxNumber: this.level.maxNumber,
        timeLeft: this.timeLeft,
        elapsed: this.level.duration - this.timeLeft,
        levelId: this.level.id,
      });
    }
  }

  emitUpdate() {
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange({
        status: this.status,
        score: this.score,
        nextTarget: this.nextTarget,
        maxNumber: this.level.maxNumber,
        timeLeft: this.timeLeft,
        duration: this.level.duration,
      });
    }
  }
}
