# AI Chat Assistant

Small local demo chat app with configurable response options and simple, deterministic reply generation.

## Setup

1. Install
   - Node.js >= 16
   - From project root:
     npm install

2. Run (dev)
   npm run dev

3. Build / Production
   npm run build
   npm run start

## Notes on Options Control Panel

See src/utils/aiResponses.ts for the exact behavior. Below are High level notes:

1. Response Length
  - short / medium / long — selects a shorter or longer base response.
2. Tone
  - friendly / formal / sarcastic — lightly rewrites or prefixes the base text (e.g., formal removes exclamation marks; sarcastic adds a sarcastic prefix).
3. Model (toggle)
  - GPT-4 (on) / GPT-5 (off) — affects a model badge shown in responses to visualize the effects and is included in deterministic style selection.
4. File attachments
  - When fileAttached is true the response generator adds a final note.
  - File rules: up to 5 files, max 10 MB each (validated in the UI).

5. Response Type (explicit)
  - summary, bullets, quip, definition, codefocus, qna. The generator deterministically picks a style.

Deterministic style selection (no randomness):
- A seed is derived from the message text; offsets applied based on options:
  - if options.fileAttached seed += 1
  - if options.length === 'long' seed += 2
  - if options.tone === 'sarcastic' seed += 3
  - if options.model === 'gpt-5' seed += 5
- seed % number_of_styles => chosen style
- Some safety rules: bullets are avoided for code/greeting messages and greetings prefer summary.

## Trade-offs
- Simplicity vs accuracy: replies are canned and formatted client-side. Good for offline demos but not a substitute for a real model.
- Deterministic style selection improves reproducibility but reduces variety compared to random sampling.
- File handling is client-side; no deep parsing or content extraction implemented.
- UI is basic and could be improved, implemented quickly to provide a functional demo within a short timeframe.

## TODO
1. Connect a real AI model for smarter answers and better search.
2. Check files on the server and analyze them safely.
3. Write tests to make sure responses and file checks work correctly.
4. Make the app easier to use and faster, even with big files.
