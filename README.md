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

- **Accounts with a passcode:** create an account with your name, email and a passcode, then sign in with them. Your chats are saved and **encrypted with your passcode** (AES-256), so other people using the same computer can't read them. The name "Bill John" needs no email.
- **Guest mode:** try Pika with 5 free questions, no account needed. After that Pika asks you to sign up, and your guest chats move into the new account.
- **Builds web pages:** pick an idea (game, birthday card, calculator, quiz, personal site, timer) or switch on "Make a web page". Pika writes a complete HTML file you can **Preview**, open in a new tab or **Download**.
- **Nothing downloads until you chat:** Pika only fetches its brain when you send your first message, with a progress bar. After the first time it starts in seconds.
- **Colorful backgrounds:** choose Sunshine, Candy, Ocean, Sunset, Rainbow or Galaxy in the sidebar. Pika remembers your choice.
- **Think harder** mode, long chat memory, plain-English math (x², π, ÷ instead of dollar signs), light and dark mode, Copy and Stop buttons.

**Limits:** accounts and chats live only in the browser where you made them. They don't sync between devices, and a forgotten passcode can't be reset.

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
