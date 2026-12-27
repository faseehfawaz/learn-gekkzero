// All positions refer to one axis along a straight simulated road.
function simulate({seconds = 60, bias = 0.05, sigma = 5, dt = 1} = {}) {
  if (![seconds, bias, sigma, dt].every(Number.isFinite) ||
      seconds <= 0 || sigma <= 0 || dt <= 0 ||
      !Number.isInteger(seconds / dt) || seconds / dt > 100000) {
    throw new RangeError("Use positive duration, noise and step, with 1 to 100000 whole steps.");
  }
  let position = 0;
  let speed = 15;
  const points = [{time: 0, error: 0}];
  for (let i = 1; i <= seconds / dt; i++) {
    position += speed * dt + 0.5 * bias * dt * dt;
    speed += bias * dt;
    const time = i * dt;
    points.push({time, error: position - 15 * time});
  }
  // A fixed +3 m residual relative to truth makes trials comparable.
  const truth = 15 * seconds;
  const fix = truth + 3;
  const variance = 20 ** 2;
  const gain = variance / (variance + sigma ** 2);
  const corrected = position + gain * (fix - position);
  return {points, truth, position, speed, fix, gain, corrected};
}
if (typeof module !== "undefined") module.exports = simulate;
