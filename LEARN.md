# From a missing GPS fix to a replayable experiment

Work through lessons 1–4 with a browser and a text editor. Download the [ZIP](https://github.com/faseehfawaz/learn-gekkzero/archive/refs/heads/main.zip), extract it and open `lab/index.html`. GitHub’s file viewer displays the HTML source. For coding exercises, use the browser console on the local lab page. Refresh to reset the console.

## 1. Sensor readings

GPS is one of several satellite systems collectively called GNSS. A receiver can report a position fix and velocity. An inertial measurement unit (IMU) measures specific force and angular rate. In a phone, orientation and gravity matter. Here we assume the forward acceleration has already been isolated.

1. Start the car at position zero with a known speed of 15 m/s.
2. Assume the road is straight and the true forward acceleration is zero. Multiply speed by 60 seconds to get the reference distance.
3. Set **Sensor bias** to zero. Compare the reference with the displayed distance and exit error.
4. Set the bias to +0.05 m/s². Does this make the car itself move faster?

**Check:** The car still travels 900 m. The sensor now reports acceleration that never happened. Each second the estimator adds another 0.05 m/s to its speed.

### Sensor glossary

- **GNSS** — the family of satellite navigation systems (GPS is one of them) that provide position fixes.
- **Fix** — a single position estimate reported by a receiver at a moment in time.
- **IMU** — an inertial measurement unit; it measures specific force (acceleration) and angular rate (rotation).
- **Bias** — a constant offset in a sensor's readings, such as reporting +0.05 m/s² when true acceleration is zero.

## 2. Dead reckoning

Dead reckoning advances an earlier position using estimated motion. Build the update in the console. For constant acceleration during a step, use the speed at the **start** of the step.

```js
function drive(seconds, acceleration, dt = 1) {
  let x = 0;
  let v = 15;
  for (let i = 0; i < seconds / dt; i++) {
    x += v * dt + 0.5 * acceleration * dt ** 2;
    v += acceleration * dt;
  }
  return {x, v};
}
drive(60, 0.05)
```

Use whole numbers of steps. Print the result and compare it with `simulate().position` from [model.js](lab/model.js). Try a step of 0.1 seconds.

**Check:** Expect approximately 990 m and 18 m/s. The extra distance is the area of a triangle with a base of 60 s and a final speed error of 3 m/s. That gives 90 m. A shorter step preserves this systematic error.

**Experiment:** Reverse the two update lines temporarily. A one-second step now overcounts distance by 3 m over the minute because each step starts with the new speed. Restore the original order.

## 3. One Kalman update

A new fix arrives at 903 m. How much should it move the estimate? A scalar Kalman update uses the relative uncertainty of two independent estimates of the same quantity. The lab assumes a prediction standard deviation of 20 m and a fix standard deviation of 5 m. Square them to get variances in square metres.

```js
function correct(predicted, fix, sigma) {
  const P = 20 ** 2;
  const R = sigma ** 2;
  const K = P / (P + R);
  return {gain: K, x: predicted + K * (fix - predicted), variance: (1 - K) * P};
}
correct(990, 903, 5)
```

1. Subtract the prediction from the fix. This difference, called the innovation, is −87 m.
2. Multiply it by the gain, about 0.941, and add the result to 990 m.
3. Raise **Fix σ** to 20 m. Predict how far the estimate moves before reading the result.

**Check:** The first corrected position is 908.12 m, or 8.12 m ahead. Equal uncertainties give a gain of 0.5 and a position of 946.5 m. The lab holds the fix at 903 m while changing its assigned uncertainty.

**Where the model breaks:** A systematic bias can make the prediction much worse than its assumed uncertainty. A confident update can also be wrong if a measurement is misleading. GekkZero tracks multiple interacting errors and performs integrity checks. Explore its [filter implementation](https://github.com/GekkGo/gekkzero/blob/6194bb8d77a47324b8cdf6c7b98948b78b0955ef/crates/gekkzero-core/src/eskf.rs).

## 4. Plot the error

Click **Reset experiment**. The chart plots estimated position minus truth before the fix. Positive values mean the estimate is ahead. Its shape follows the accumulated speed error.

1. Run 30, 60 and 120 seconds at the default bias. Record the exit error each time.
2. Repeat at −0.05 m/s². Watch the sign and the vertical scale.
3. Inspect the points used by the chart in the console.

```js
console.table(simulate().points.filter(p => p.time % 10 === 0))
```

| Simulated outage | +0.05 m/s² | −0.05 m/s² |
| --- | ---: | ---: |
| 30 s | 22.5 m | −22.5 m |
| 60 s | 90 m | −90 m |
| 120 s | 360 m | −360 m |

**Explain:** Doubling time doubles both the triangle’s width and its height. Error grows with time squared. With zero bias, what happens when the returning fix is imperfect? The correction actually moves an exact prediction away from truth.

## 5. Run GekkZero

Install [Git](https://git-scm.com/downloads) and [stable Rust](https://rustup.rs/). Use a terminal in a directory where you can create a new folder. The first build downloads dependencies and requires a native build toolchain. This checkout pins the lesson to a specific revision.

```bash
git clone https://github.com/GekkGo/gekkzero.git gekkzero-lab
cd gekkzero-lab
git checkout --detach 6194bb8d77a47324b8cdf6c7b98948b78b0955ef
cargo test --locked -p gekkzero-graph
cargo run --locked --release -p gekkzero-cli -- bench --verify-determinism
```

Find the row `shindagha_tunnel_60s`. One reference run on macOS gave these simulated results in metres.

| Scenario | Horizontal RMSE | Maximum error |
| --- | ---: | ---: |
| clean_highway | 0.85 | 2.40 |
| dubai_marina_multipath | 3.18 | 6.80 |
| shindagha_tunnel_60s | 4.50 | 10.26 |

`ATE2D_m` is the square root of the mean squared horizontal error over scored samples. `Max_m` is the largest horizontal error. The tunnel row also reports `Exit_m` of 7.3 m. The browser lab uses a different trajectory and sensor model. Comparing its 90 m directly to 4.50 m would mix different measurements and scenarios.

Look for `Bit-exact replay determinism: PASS`. This checks repeatability under the tested conditions. Timing depends on hardware. If your numbers differ, record the commit, OS, Rust version and affected row.

### Inspect a recording

Stay in the same checkout. Use a fresh output filename if you have already run this exercise.

```bash
cargo run --locked --release -p gekkzero-cli -- record-mcap --events crates/gekkzero-replay/tests/data/events.jsonl --out lesson.mcap
cargo run --locked --release -p gekkzero-cli -- inspect-mcap lesson.mcap
cargo run --locked --release -p gekkzero-cli -- replay lesson.mcap
```

The JSON Lines file has one sensor event per line. MCAP stores the events for replay. Expect seven events and a displayed duration of 0.0 s. Inspect the `mono_ns` timestamps in the input. Why can’t you infer long-term drift from this fixture? It exercises the data path at a single instant.

## 6. Contribute

Pick a question you could test. For example, at what bias does the predicted exit error reach 45 m after 60 seconds? Solve for bias using the triangle from lesson 2, then check `simulate({bias: 0.025})` in the console.

1. Read [the contribution guide](CONTRIBUTING.md) and check for ongoing work.
2. State your prediction, change one input and record the result with units.
3. Add a test or improve an explanation. Keep example data synthetic.
4. Open a draft PR with the command you ran and your result.

For an engine contribution, start from an up-to-date fork of [GekkZero](https://github.com/GekkGo/gekkzero), separate from the detached lesson checkout. Read the upstream issue and share a minimal reproduction before proposing a change.
