# mobile-app-prototype

Local dating demo for a product case study. The first screen is a demo intro. Let's go asks for your name, then opens Home with it, with paid features unlocked, 8 of 10 charisma, and two likes waiting. Search tracks, Exploring, and chats are generated on the device. Nothing is sent to a server.

Registration, login, and SMS are out of scope. States, actions, and the contextual bottom bar are written in [docs/product-states.md](docs/product-states.md). Reset State returns to the intro.

Charisma regenerates one token every 30 minutes. A like costs 1. A like with an intro note costs 3. Liking someone back is free and puts you both in Exploring. Allow opens a chat. Disallow sets you both back to strangers.

The wireframes, sketch source, and reference images behind the design are in [design/](design/). Earlier experiments are in [archive/](archive/).

The demo controls along the bottom can add or spend charisma, inject a local like, fill the attention gate, or reset the saved state.

## Run

```bash
npm install
npm run web
```

`npm start` opens the Expo dev server for a device or simulator. `npm test` checks the swipe rules, matching, and charisma rules. `npm run typecheck` runs the TypeScript compiler.
