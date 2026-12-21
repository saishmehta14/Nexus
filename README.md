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

## Features

- **Profiles:** sign in with your name and email to get your own chat list. The name "Bill John" needs no email. Profiles are saved only in this browser, with no password, so anyone using the same computer can open them.
- **Makes web pages:** ask for a website, game or card (or switch on "Make a web page"). Pika writes a complete HTML file, and you can **Preview** it, open it in a new tab or **Download** it.
- **Think harder:** Pika reasons step by step before answering. Slower, but better on tricky questions.
- **Long memory:** Pika remembers about twice as much of the chat when your graphics card allows it.
- **Plain-English math:** answers are in English, and math is shown as normal text (x², π, ÷), not with dollar signs.
- Colorful design with its own mascot, saved chat history, light and dark mode, Copy and Stop buttons.

## Brains

| Choice | Needs |
| --- | --- |
| Light | Most computers |
| Balanced (default) | About 4 GB of graphics memory |
| Smartest | About 7 GB of graphics memory |

## Limits

- Needs a browser with WebGPU (recent Chrome or Edge). Most phones can't run it.
- Less capable than large cloud AIs, and it can't search the web: double-check important facts.

## Customise

Edit the `PERSONA` text near the top of the script in `index.html` to change Pika's personality.
