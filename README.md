# Website Builder

Build this website

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2d64aa2b-8ab0-4b4c-a68a-c8059ef42fb3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```


## IPAC AI Assistant

The public assistant uses Google's Gemini API from a TanStack Start server function and reads active products from the Supabase catalogue.

Set these server-side environment variables in your local environment and deployment host:

- `GEMINI_API_KEY` — Google AI Studio API key (never expose it with a `VITE_` prefix).
- `GEMINI_MODEL` — model ID; defaults to `gemini-3.8-flash`.

Copy `.env.example` to `.env` for local development. Keep the key private and configure the same variables in your Vercel project before testing the assistant.
