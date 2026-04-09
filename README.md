# WordGuess AI Backend

This backend gives `WordGuessGameServer` an AI scorer for non-exact guesses.

## Setup

1. Open a terminal in `C:\Users\soju0\wordguess-ai-backend`
2. Run `npm install`
3. Copy `.env.example` to `.env`
4. Put your OpenAI API key in `.env`
5. Run `npm start`

The server listens on `http://127.0.0.1:8787`.

## Roblox Studio

Set these on `ServerScriptService.WordGuessGameServer`:

- `AIScoringEnabled` = `true`
- `AIScoringUrl` = `http://127.0.0.1:8787/score`

Also enable `Game Settings > Security > Allow HTTP Requests`.

## Production

`127.0.0.1` only works for Studio testing on your machine.

For a live game, deploy this backend to a public HTTPS host and set `AIScoringUrl` to that public `/score` endpoint.
