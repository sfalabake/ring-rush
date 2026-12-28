export class RotationEngine {
  constructor(ringStates = []) {
    this.ringStates = ringStates;
  }

  setRings(ringStates) {
    this.ringStates = ringStates;
    this.resetAngles();
  }

  resetAngles() {
    this.ringStates.forEach((ring) => {
      ring.angle = 0;
    });
    this.applyTransforms();
  }

  step(deltaSeconds) {
    this.ringStates.forEach((ring) => {
      const nextAngle = ring.angle + ring.speed * ring.direction * deltaSeconds;
      ring.angle = ((nextAngle % 360) + 360) % 360;
      ring.element.style.setProperty(
        "--ring-angle",
        `${ring.angle.toFixed(3)}deg`
      );
    });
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
