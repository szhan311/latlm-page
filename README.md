---
title: LatLM-482M
emoji: 🔷
colorFrom: blue
colorTo: indigo
sdk: static
app_file: index.html
models:
  - Shawn86/LatLM-482M
---

# LatLM — Line-Parallel Language Models with Deferred Commitment

[Project page](https://szhan311.github.io/latlm-page/) · [GitHub code](https://github.com/szhan311/latlm) · [Hugging Face model](https://huggingface.co/Shawn86/LatLM-482M)

Replay nine recorded generations from [LatLM-482M](https://huggingface.co/Shawn86/LatLM-482M).
The same static files run on GitHub Pages and Hugging Face Spaces.
Preview from the root with `python -m http.server 8000`.

Each JSON file in `traces/` has the prompt, model revision, seed, temperature,
threshold and per-schedule arrays of rounds. Each candidate is encoded as
`[row, decoded token, entropy in nats, committed]`. The three schedules were
run independently with width six. The replay does not run inference in the browser.
