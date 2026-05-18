# Gemini Chat

A modern AI chatbot web app built with Vite + React and powered by the Google Gemini API.

![screenshot](https://i.imgur.com/placeholder.png)

## Features

- **Bubble chat UI** — user and assistant messages with avatars and timestamps
- **Markdown rendering** — code blocks, tables, lists, and inline formatting in bot replies
- **Typing indicator** — animated dots while Gemini is responding
- **Chat history** — sessions auto-saved to localStorage, browsable in the sidebar
- **Multi-turn context** — full conversation history sent to Gemini on each message
- **API key modal** — enter and store your Gemini API key in the browser

## Tech Stack

- [Vite](https://vite.dev/) + [React](https://react.dev/)
- [Google Generative AI SDK](https://www.npmjs.com/package/@google/generative-ai) (`gemini-2.0-flash`)
- [react-markdown](https://github.com/remarkjs/react-markdown) + [remark-gfm](https://github.com/remarkjs/remark-gfm)

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/lhagvasur234-lgtm/ai-chatbot.git
cd ai-chatbot
```

### 2. Install dependencies

```bash
npm install
```

### 3. Get a Gemini API key

Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey) and create a free API key.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173), enter your API key in the modal, and start chatting.

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── lib/
│   └── gemini.js               # Gemini API client
├── components/
│   ├── ChatMessage.jsx         # Message bubbles with markdown
│   ├── TypingIndicator.jsx     # Animated typing dots
│   ├── ChatHistory.jsx         # Sidebar session list
│   └── ApiKeyModal.jsx         # API key entry modal
├── App.jsx                     # Main app shell & state
├── App.css                     # Dark-theme design system
└── index.css                   # Base reset
```

## License

MIT
