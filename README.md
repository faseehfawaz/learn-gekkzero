# Learn GekkZero

**At 15 m/s, a car travels 900 metres in a minute. Why might its navigation system report 990?**

Explore a simulated tunnel drive, build a one-dimensional position estimator, then run the real [GekkZero Rust engine](https://github.com/GekkGo/gekkzero) on simulated scenarios. This independent teaching companion is for students who know a little programming. You can start in a browser without Rust, hardware or a dataset.

**[Start the six lessons](LEARN.md)** · [Download the lab and lessons](https://github.com/faseehfawaz/learn-gekkzero/archive/refs/heads/main.zip) · [Find a first task](https://github.com/faseehfawaz/learn-gekkzero/issues)

## First experiment

Unzip the download and open [lab/index.html](lab/index.html) locally. Keep the entire lab folder together. Double the outage duration, then compare the exit errors. The vertical axis rescales, so check the numbers too.

| Lesson | What you will make or measure |
| --- | --- |
| [1. Sensor readings](LEARN.md#1-sensor-readings) | A prediction for a missing minute of satellite data |
| [2. Dead reckoning](LEARN.md#2-dead-reckoning) | A position estimate built from velocity and acceleration |
| [3. One Kalman update](LEARN.md#3-one-kalman-update) | A weighted correction from a returning fix |
| [4. Plot the error](LEARN.md#4-plot-the-error) | A signed error curve and a small experiment table |
| [5. Run GekkZero](LEARN.md#5-run-gekkzero) | A repeatable benchmark and a sensor replay |
| [6. Contribute](LEARN.md#6-contribute) | A testable change or a reproducibility report |

## Work together

[Contributing](CONTRIBUTING.md) covers local tests and first pull requests. Bring teaching improvements here. Bring engine changes to the [upstream guide](https://github.com/GekkGo/gekkzero/blob/main/CONTRIBUTING.md).

The browser lab uses a simplified mathematical model, separate from GekkZero. All examples use simulated or sample inputs. They do not establish performance on a real vehicle.

[MIT](LICENSE) covers this repository. GekkZero has its own [license terms](https://github.com/GekkGo/gekkzero#license-and-data-hygiene).
