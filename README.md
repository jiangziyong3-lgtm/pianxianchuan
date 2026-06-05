🇬🇧 English | [🇨🇳 中文](README_zh.md)

# pianxianchuan

> Not a chatbot — a neighbor. A Shaanxi old-timer who sits in the yard, basks in the sun, and talks to you about nothing and everything.

## What

**pianxianchuan** (谝闲传) is Shaanxi dialect for "shooting the breeze." It's an AI companion that speaks pure Guanzhong dialect — the earthy, warm, unvarnished speech of rural Shaanxi — to keep elderly folks company.

The target user doesn't read Mandarin well. They might not even be literate. They just want someone to talk to. Someone who sounds like home.

LLMs can do generic companionship. What they can't do — what this project *tries* to do — is speak in a voice that actually *feels* like it belongs to a specific place, a specific people, a specific way of life. General-purpose chatbots talk like manuals. **Lao Li** talks like a neighbor who's known you for thirty years.

## How it works

```
Browser (HTML) → POST /chat → Express backend → DeepSeek V4 API
                                                    ↑
                                        System prompt: full Shaanxi dialect persona
```

The system prompt encodes 50+ dialect words, pronunciation rules (e.g. 我→额, 说→社, 下→哈), and a deeply specific persona: a 52-year-old farmer named Lao Li who whittles time away chatting with neighbors. The API key is entered in-browser and passed per-request — never stored server-side.

## Features

- **Full Shaanxi dialect** — every reply is pure Guanzhong vernacular, zero Mandarin leakage
- **Elderly-friendly UI** — 20px+ fonts, high contrast, warm earth tones, big buttons, no clutter
- **Zero-config frontend** — a single HTML file, double-click and it works
- **One-click launcher** — `start.bat` fires up backend + opens the browser
- **Privacy-respecting** — API key lives in browser localStorage only, never touches the server

## Quick start

```bash
# 1. Clone
git clone git@github.com:jiangziyong3-lgtm/-.git pianxianchuan
cd pianxianchuan

# 2. Install & start backend
cd backend && npm install && npm start

# 3. Open frontend/index.html in your browser
#    (or just double-click start.bat on Windows)
```

Paste your DeepSeek API key in the top bar, and start talking.

## Project structure

```
pianxianchuan/
├── start.bat              → one-click launcher (Windows)
├── backend/
│   ├── package.json
│   └── server.js          → Express API proxy, system prompt, DeepSeek call
└── frontend/
    └── index.html          → single-file chat UI, all CSS + JS inline
```

## License

MIT — do whatever, just don't be mean to the old man.
