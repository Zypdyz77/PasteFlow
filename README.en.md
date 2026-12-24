# PasteFlow

[Try online](https://sdemiya7-beep.github.io/PasteFlow/) · [Download offline](https://github.com/sdemiya7-beep/PasteFlow/releases/latest) · [Feedback](https://github.com/sdemiya7-beep/PasteFlow/issues/new) · [简体中文](README.md)

An offline clipboard text cleaner for Markdown, spreadsheets and text copied from PDFs. The interface is in Simplified Chinese.

![PasteFlow workspace](docs/demo.gif)

Download the repository ZIP, extract it and open **PasteFlow.html** in a recent desktop browser. No installation or server required. Use Ctrl+V and Ctrl+C if clipboard access is unavailable.

Pick a tool, paste plain text and review the result before copying. Combine trim, remove blank lines and deduplication to clean lists. Tables use tabs when copying to Excel. Review formula-like values before pasting. Only simple rectangular tables with single-line cells are supported.

Processing happens in the page. No in-app tracking or remote dependencies. Feedback is voluntary. GitHub issues are public. System clipboard history is outside the app. Clear can be undone once until you enter new text, load a sample or close the page.

Run `node test.cjs` and `node build.cjs` with Node.js 24. See [contribution notes](CONTRIBUTING.md) and the [MIT license](LICENSE).
