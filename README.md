# Nexus

Nexus is a free AI chat assistant that runs entirely in your web browser.
No account, no sign-in, no API keys or tokens: it runs a small open-source
model (Qwen 3.5, via [WebLLM](https://github.com/mlc-ai/web-llm)) on your own
computer's graphics card, so chats stay private.

## Use it

**Open Nexus: https://sm-labs-ai.github.io/Nexus/**

Open it in **Chrome or Edge on a computer**. To run it from your own computer, download the repository (**Code → Download ZIP**), unzip it and double-click `index.html`.

The first time you chat, NexusLink connects (shown with a progress bar).
After that it starts in seconds and works offline.

## Features

- **Accounts with a passcode:** create an account with your name, email and a passcode, then sign in with them. Your chats are saved and **encrypted with your passcode** (AES-256), so other people using the same computer can't read them. The name "Bill John" needs no email, and can sign in on any computer: the first sign-in on a new computer sets up his account there (chats stay on each computer).
- **Guest mode:** try Nexus with 5 free questions, no account needed. After that Nexus asks you to sign up, and your guest chats move into the new account.
- **Profile & usage:** click your name at the bottom of the sidebar to see a chart of messages per day (last 14 days) and totals, and to tell Nexus what you **like** and **don't like** (plus an optional "about me"). Nexus uses them in every chat. To use your profile on another computer, copy your **profile code** and paste it there (Nexus has no server, so it can't sync by itself).
- **Projects:** click **＋ New project** in the sidebar to make a workspace with its own name and icon, **instructions** and **files**. Every chat in a project uses them automatically. Projects are saved (encrypted) in your account.
- **Uploads:** attach text, code, CSV, JSON or PDF files with 📎 (or drag them in) and ask Nexus about them. Nexus can't see pictures. Long files are cut to what fits in Nexus's memory.
- **Code mode:** switch to 💻 Code in the sidebar, pick your type of code (HTML, CSS, JavaScript, Python, Java, C++ and more) and write in the editor, with **colored code**. HTML and CSS show live as you type; **JavaScript and Python** run with ▶ Run. Python is real Python 3 in your browser (via Pyodide): `import math` and the rest of the standard library work, packages like numpy and pandas download when you import them, and **matplotlib charts** show in the Output.
- **Editor helpers:** drag the bar between the editor and the panels to resize them, 🕘 History to go back to an earlier saved version, auto-indent, matching brackets, find & replace, ⛶ full-screen Output, 🗜 ZIP download, and 💡 Explain selection.
- **Code projects:** press **💾 Save** (or **Ctrl+S**) to keep your code in the sidebar under *My code projects*. Saved projects **autosave** while you type. A project can have **several files** (tabs like `index.html`, `style.css`, `script.js`), and HTML pages use the project's CSS and JS files when they run.
- **Templates:** *✨ Start from…* gives ready starters: a game loop, a Python quiz, a calculator, a to-do list and a drawing canvas.
- **Share a project:** *🔗 Share* copies a link with the whole project packed inside it. Whoever opens it sees your code in Nexus (small projects only; no server needed).
- **Code chat:** ask Nexus for code in its own chat; every answer is saved as a file (`.html`, `.py`, `.js`…).
- **Nexus help:** **Explain**, **Find bugs**, **Improve**, **Finish my code**, or your own question about the code in the editor.
- **Nothing downloads until you chat:** Nexus only fetches its brain when you send your first message, with a progress bar. After the first time it starts in seconds.
- **Light and dark:** switch with **☀️ Light / 🌙 Dark** in the sidebar, or pick a colorful background in your profile. Snow falls in winter (turn it off with ❄️).
- **Backup and restore:** **⬇ Backup** downloads all your chats, code projects and settings as one file; **⬆ Restore** loads it on any computer.
- **Voice:** press **🎤 Speak** and say your question (in browsers that support it, like Chrome and Edge).
- **Search:** find old chats and code projects with the search box in the sidebar.
- **Keyboard shortcuts:** **Ctrl+K** new chat · **Ctrl+/** switch between Chat and Code · **Ctrl+S** save code · **Ctrl+F / Ctrl+H** find and replace in code · **Esc** stop an answer.
- **Chat tools:** ✏️ edit and resend, ↻ try again, 🔊 read aloud, 📌 pin, ✎ rename, ⬇ export or 🖨 save a chat as PDF.
- **Make it yours:** themes (Classic, Ocean, Forest, Sunset, Aurora, Daylight, Candy), accent color, text size, and whether answers appear word by word or all at once, in your profile.
- **∑ Math mode:** formulas show like real math (fractions, roots, powers). **Tables** in answers show neatly, and number tables have a **📊 Show as chart** button.
- **🗂 Folders** for chats, **⭐ saved prompts** under the message box, and a **🧭 welcome tour** for first-time visitors.
- **🐞 Report a problem** in the sidebar opens a GitHub issue with the basic details filled in.
- **Install as an app:** 📲 in the sidebar (when your browser offers it). Nexus then opens from your desktop or home screen, even offline.
- **Think harder** and **Quick replies** modes, long chat memory, plain-English math (x², π, ÷ instead of dollar signs), Copy and Stop buttons.

**Limits:** accounts and chats live only in the browser where you made them. They don't sync between devices (use ⬇ Backup / ⬆ Restore to move them), and a forgotten passcode can't be reset.

See **[CHANGELOG.md](CHANGELOG.md)** for what's new in each update.

## Models: Nyx, from Low to Max

Nexus runs on the Nyx family of models. Open **🔍 Compare models** in the sidebar to see them all, filtered by Big projects, Everyday or Small projects.

| Model | Based on | Best for | Needs |
| --- | --- | --- | --- |
| Nyx Max (smartest) | Qwen 3.5, 9B | Big projects, full websites and games, tricky code. Locked with a special code (🔒) until unlocked | ≈ 7 GB graphics memory |
| Nyx 5.5 | Qwen 3, 8B, always reasons | Hard problems; thinks step by step every time (same download as Nyx Very High) |
| Nyx Very High | Qwen 3, 8B | Big projects and hard questions | ≈ 6 GB |
| Nyx High (recommended) | Qwen 3.5, 4B | Everyday use | ≈ 4 GB |
| Nyx High Code | Microsoft Phi-4 mini, 3.8B | Coding and math | ≈ 3.5 GB |
| Nyx Medium | Meta Llama 3.2, 3B | Small projects, writing and chat | ≈ 2.5 GB |
| Nyx Low | Qwen 3.5, 2B | Small projects, quick answers | ≈ 2.5 GB |
| Nyx Very Low | Qwen 3.5, 0.8B | Tiny tasks, older computers | ≈ 1.6 GB |
| Nyx Flash | Qwen 3, 0.6B | Fastest replies on Chromebooks and slow computers (default there) | ≈ 1.4 GB |
| Nyx Anywhere | Small Qwen on the processor | Any computer, slowly | No graphics card |

Nexus picks what works by itself: on graphics cards without 16-bit support it uses compatible builds, after a
graphics-card error it retries smaller, and if the graphics card can't run it at all (or the browser has no
WebGPU) it switches to the "Any computer" brain and remembers that for next time.

## Limits

- Works best in a recent Chrome or Edge. Without a usable graphics card it runs on the processor, which is slower.
- Less capable than large cloud AIs, and it can't search the web: double-check important facts.

## Project files

| File | What's inside |
| --- | --- |
| `index.html` | The page layout (what you see) |
| `style.css` | All the colors, sizes and styles |
| `app.js` | Everything Nexus does (chat, code mode, models, settings) |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Installing Nexus as an app and opening it offline |
| `CHANGELOG.md` | What's new in each update |

## Customise

Edit the `PERSONA` text near the top of `app.js` to change Nexus's personality.

## 👥 Team
- [@saishmehta14](https://github.com/saishmehta14): Founder & Owner
- [@smehta67](https://github.com/smehta67): Associate Coworker
