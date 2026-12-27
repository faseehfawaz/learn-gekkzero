const test = require("node:test");
const assert = require("node:assert/strict");
const simulate = require("./model.js");
const close = (a, b) => assert.ok(Math.abs(a-b) < 1e-8, a+" differs from "+b);

test("constant speed and zero bias", () => {
  const r = simulate({bias: 0});
  close(r.position, 900);
  close(r.speed, 15);
});
test("doubling time quadruples drift", () => {
  for (const t of [30, 60, 120]) {
    const r = simulate({seconds:t});
    close(r.position-r.truth, 0.025*t*t);
  }
});
test("negative bias and smaller steps", () => {
  for (const p of simulate({bias:-0.05, dt:0.1}).points) close(p.error, -0.025*p.time**2);
});
test("equal uncertainty gives equal weights", () => {
  const r = simulate({sigma:20});
  close(r.gain, 0.5);
  close(r.corrected-r.truth, 46.5);
});
test("default fix and invalid inputs", () => {
  close(simulate().corrected-900, 138/17);
  for (const args of [{dt:0},{seconds:-1},{sigma:0},{bias:NaN}]) assert.throws(() => simulate(args), RangeError);
});
