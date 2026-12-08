# Putting the Spark demo on the portfolio site

**Live demo:** https://troyzirbes.github.io/mobile-app-prototype/

It republishes by itself whenever `main` changes (`.github/workflows/pages.yml`).

Each visitor's demo saves only in their own browser. Nobody sees or changes anyone else's demo, and there is no server to pay for.

## Directions for Lovable (paste this)

> Add a "Try the demo" section to the Spark case study page. It shows a live, interactive demo of the app from this URL: `https://troyzirbes.github.io/mobile-app-prototype/`
>
> The demo is a phone app, so it should always look phone-sized. Show it in one of two ways, depending on the device:
>
> **Phones (full width):** treat the visitor as on a phone when the screen is narrow *and* touch is the main input (CSS: `(max-width: 767px) and (pointer: coarse)`).
> - Don't put the demo inline on the page; an iframe inside a scrolling phone page traps your thumb.
> - Show a card with a short line ("A dating app where attention is scarce") and a button, **Try the demo**.
> - The button opens the demo full screen: a fixed overlay covering the whole screen (`100vw` × `100dvh`), with the iframe filling it, and a small close button (×) in the top-right corner, above the iframe. Closing the overlay returns to the same scroll position.
> - Also include a quiet text link, "Open in a new tab", that goes to the URL directly.
>
> **Desktop, tablets, and anything else (constrained width):** this is the default whenever the phone check above doesn't match.
> - Show the demo inline as a phone: an iframe 390 px wide and 844 px tall, inside a phone frame.
>   - The frame has a dark bezel about 12 px thick and rounded corners: about 48 px outside, 36 px on the iframe.
>   - It has a soft shadow and is centered in its column.
> - If the browser window is shorter than the phone, scale the whole frame down so it fits, keeping its proportions. For example, set the height to `min(844px, 85vh)` and derive the width from the 390:844 ratio.
> - Under the phone, add one caption line: "This is the live prototype. Everything stays in your browser." Then add an "Open in a new tab" link.
>
> **For the iframe in both cases:**
> - Use `src="https://troyzirbes.github.io/mobile-app-prototype/"` and `title="Spark dating app demo"`.
> - Add `loading="lazy"` and `allow="clipboard-write"`. No border.
> - Don't add a `sandbox` attribute. The demo needs scripts and its own storage to remember progress.
> - Don't change, restyle, or re-implement the demo itself. Only build the frame and the section around it.

## Notes

- The demo caps its own width at 440 px. Even opened directly on a laptop, it shows as a centered phone-width column.
- Some browsers (Safari especially) keep an embedded demo's saved progress separate from the same demo opened directly. That's expected: each place starts fresh.
- A visitor can start over at any time with **Demo controls → Reset State**, at the bottom of the demo.
