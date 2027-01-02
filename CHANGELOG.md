# What's new in Nexus

Newest updates first. Open Nexus at **https://sm-labs-ai.github.io/Nexus/**.

## January 2027 · Update 5
- **Chromebook mode:** on Chromebooks and computers with 4 GB of memory or less, Nexus turns off the see-through blur and snow (you can turn snow back on in your profile), hides decorations while the AI answers, uses less graphics memory, and redraws answers less often, so the computer stays responsive.
- **Fixed empty answers on Nyx Anywhere** ("Nexus had nothing to say"): its hidden thinking is now switched off properly, and it reuses work from earlier messages so replies start sooner.
- Browsers that can't use the graphics chip (like Safari) now show a tip under **Model** to open Nexus in Chrome or Edge for much faster answers.
- Hovering over a chat now shows just 📌 pin, ✎ rename and ✕ delete.
- Computers with a graphics card that were stuck on slow **Nyx Anywhere** now start on the fast **Nyx Flash**.
- Removed the **🌐 Make a web page** and **⭐ Prompts** buttons to keep the message box simple (just ask for a web page and Nexus still builds it).
- **Much faster Nyx Anywhere:** it can now use **all of your computer's processor cores** instead of just one (in Chrome, Edge and Firefox), and it always uses the short, fast setup (shorter instructions, recent messages only, shorter answers).
- **Faster answers:** the Qwen-based models (like Nyx High) no longer sit silently "thinking" before they answer, unless you turn on 🧠 Think harder. If a model still starts thinking for too long, Nexus stops it and asks again for a direct answer.
- While Nexus does think, it shows **💭 Nexus is thinking… N words** so you can see it working (press ■ to stop).
- Long answers appear more smoothly on slower computers.

## January 2027 · Update 4

### 💬 Chat
- **∑ Math mode:** formulas show like real math (fractions, square roots, powers) instead of plain text.
- **Tables** in answers look neat, and tables of numbers get a **📊 Show as chart** button.
- **🗂 Folders:** move chats into folders like School, Coding or Fun (click a folder to open or close it).
- **⭐ Saved prompts:** keep questions you ask often and use them with one click.

### 💻 Code
- **Resizable editor:** drag the bar between the editor and the panels (double-click it to reset).
- **🕘 History:** every save keeps a version (up to 25); go back to any of them.

### ✨ Look and feel
- **🎭 Themes** that change the background and accent together: Classic, Ocean, Forest, Sunset, Aurora, Daylight, Candy.
- **Show answers** word by word or all at once.
- **🧭 Welcome tour** for first-time visitors (run it again from your profile).
- **🐞 Report a problem** opens a GitHub issue with the basic details filled in.

### 🛠️ Behind the scenes
- Nexus is now split into **`index.html`** (layout), **`style.css`** (styles) and **`app.js`** (code), so it's easier for the team to work on different parts at the same time.

## January 2027 · Update 3

### 💬 Chat
- **✏️ Edit and resend:** hover over one of your messages and click ✏️ to change it and ask again.
- **↻ Try again:** get a different version of Nexus's last answer.
- **🔊 Read aloud:** Nexus reads its answer out loud (click again to stop).
- **📌 Pin and ✎ rename chats:** keep important chats at the top of the sidebar and give them better names.
- **⬇ Export and 🖨 Save as PDF:** save a whole conversation as a text file or a PDF.

### 💻 Code
- **Find & replace:** Ctrl+F to find, Ctrl+H to replace (with Replace all).
- **Auto-indent and matching brackets:** new lines keep their indent, and `(`, `[`, `{` and quotes close themselves.
- **⛶ Full screen** for the Output, great for games.
- **🗜 ZIP:** download every file in a project as one ZIP.
- **💡 Explain selection:** select some code and Nexus explains just that part.

### ✨ Look and feel
- **Accent color** (purple, blue, green, pink, orange, teal) and **text size** (small, medium, large) in your profile.
- **Phone layout:** toolbars scroll sideways instead of taking up the screen, and the Output is bigger.
- **📲 Install app:** add Nexus to your computer or phone like a real app (button appears in the sidebar when your browser supports it). It opens even without internet once it has loaded.

## January 2027 · Update 2
- **Autosave** for code projects, and **several files per project** (tabs like `index.html`, `style.css`, `script.js`).
- **✨ Start from…** templates: game loop, Python quiz, calculator, to-do list, drawing canvas.
- **🔗 Share** a code project as a link.
- **⬇ Backup / ⬆ Restore** all your chats, projects and settings.
- **🎤 Speak** your message, **🔍 search** chats and projects, **☀️ Light / 🌙 Dark** switch.
- **Keyboard shortcuts:** Ctrl+K new chat, Ctrl+/ Chat ↔ Code, Ctrl+S save, Esc stop.
- Cleaned up old Christmas leftovers and updated the README.

## January 2027 · Update 1
- **Colored code** in the editor.
- **Python charts:** matplotlib charts show in the Output; packages like numpy download when imported.
- **Faster loading:** the page is about 2.7× smaller.
- Old chats no longer open to a blank screen.
- **💬 Code chat** that saves each answer as a file, and **💾 Save / Ctrl+S** code projects in the sidebar.
- New **diamond logo**, and Nexus moved to the **sm-labs-ai** organization.
