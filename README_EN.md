# Speak Clearly | Voice Expression Workbench

[简体中文](README.md) · English

A real-time speaking practice workbench for creators who want clearer, more structured delivery.

![Live transcript and pause prompt](screenshots/desktop-pause-state.png)

## Features

- Continuous Chinese speech recognition in Chrome.
- Live transcript, filler-word highlights, speaking speed, pauses, and outline progress.
- A lightweight prompt after six seconds of silence that disappears when you speak again.
- Context-aware suggestions for what to say next.
- A final review with word count, pace, pauses, and content suggestions.
- A demo path that works without enabling the microphone.
- Responsive desktop and mobile layouts.

## Run

```bash
npm install
npm run dev
```

Open the local URL in Chrome and allow microphone access. Web Speech API availability depends on your browser and network environment.

## How to use

1. Pick a practice topic and allow microphone access.
2. Speak naturally while following the outline.
3. Continue or finish when the pause prompt appears.
4. Review the transcript, pace, pauses, and coaching suggestions.

## Copy into an Agent

```text
Clone https://github.com/atian-create/voice-expression-workbench, read the README, install the dependencies, and run it locally in Chrome. Verify the complete flow with the no-microphone demo first.
```

## License

[MIT](LICENSE)
