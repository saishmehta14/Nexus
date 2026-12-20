# Pika

Pika is a free AI chat assistant that runs entirely in your web browser.
No account, no sign-in, no API keys or tokens: it runs a small open-source
model (Qwen 3.5, via [WebLLM](https://github.com/mlc-ai/web-llm)) on your own
computer's graphics card, so chats stay private.

## Use it

Open the GitHub Pages site for this repository in **Chrome or Edge on a computer**,
or download `index.html` and double-click it.

The first visit downloads Pika's "brain" once (shown with a progress bar).
After that it starts in seconds and works offline.

## Brains

| Choice | Needs |
| --- | --- |
| Light | Most computers |
| Balanced (default) | About 4 GB of graphics memory |
| Smartest | About 6.5 GB of graphics memory |

## Limits

- Needs a browser with WebGPU (recent Chrome or Edge). Most phones can't run it.
- Less capable than large cloud AIs, and it can't search the web: double-check important facts.

## Customise

Edit the `PERSONA` text near the top of the script in `index.html` to change Pika's personality.
