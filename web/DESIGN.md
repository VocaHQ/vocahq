---
name: VocaHQ family hub
description: The front door to the Voca family, in the same paper language as vocamac.com and vocaphone.vocahq.com
colors:
  paper: "#f4f1e8"
  paper-deep: "#ebe5d8"
  paper-bright: "#fffdf7"
  ink: "#14231c"
  muted: "#58625c"
  line: "#d6d3c6"
  brand: "#0f6b57"
  mint: "#cfe9dc"
  mint-soft: "#e5f2eb"
  sun: "#e9b949"
  dark-paper: "#0e1713"
  dark-ink: "#eaefe7"
  dark-brand: "#74d3b1"
typography:
  display: '"Avenir Next", "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif'
  body: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  mono: 'ui-monospace, "SFMono-Regular", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'
---

# VocaHQ design system

## Direction

vocahq.com is the parent of the two product sites, vocamac.com and
vocaphone.vocahq.com, and speaks their language: a big lowercase wordmark with
the mic mark, a short line ("talk. it types."), warm dotted paper, one green
accent, flat surfaces, pill section tags, chat bubbles, and real app renders in
labelled frames. It is a hub, not a copy: where a product site sells one app,
this page answers "what is Voca, and which one is mine?" in five seconds.

The five-second read: you talk, the words land where your cursor is, on your
own device, on whatever you own.

## Page order

1. **Hero** (`#get` is its demo). The wordmark types "voca" in other scripts
   while a row of language chips lights up the one being typed; then one line
   and two actions (pick your device, how privacy works). The demo stage is
   the one place to pick a device: buttons for Mac, Android, iPhone, Linux and
   Windows, one "you say" bubble, a real capture per device, chips for what
   changed (um → gone, ten → 10, three thirty → 3:30), and under it a row
   with that app's status and license from `PRODUCT.md`, a short line of
   facts, and where to get it (product site, stores) and its source. Without
   JavaScript every row is listed.
2. **How it works.** Three numbered steps in normal flow.
3. **Heard vs typed.** Real transcripts from the sibling sites; each card names
   the app it came from, because features differ per app.
4. **Privacy.** Code-native route diagrams: on your device (default) and a
   gateway you run (optional, not on-device), plus a real capture of the
   switch. The gateway route carries VocaGateway's status, license and links:
   it is optional infrastructure on a machine you run, not an app on a device.
5. **Open source.** Principles, the repositories with their licenses, GitHub
   org, Discord, and email.
6. **Supported by.** The grant credits, wording and links unchanged.
7. **FAQ, family strip, wordmark footer** (the footer wordmark types too).

## Tokens

Light is the default; dark follows `prefers-color-scheme`. Both are defined as
custom properties on `:root`.

- Paper `#f4f1e8`, deep paper `#ebe5d8` for alternate bands and the stage,
  bright paper `#fffdf7` for cards.
- Ink `#14231c`, muted `#58625c`, line `#d6d3c6`.
- Brand green `#0f6b57` (dark: `#74d3b1` for text, `#12806a` for fills), mint
  `#cfe9dc` / `#e5f2eb` for tags and "real capture" labels.
- Sun `#e9b949` for highlights (`mark`, beta status) and the focus ring.
- Dark theme: paper `#0e1713`, ink `#eaefe7`, cards `#18251f`.
- Type: system display stack for headings and the wordmark, system body stack,
  mono for tags, labels and captions. No remote fonts.

## Composition rules

- Flat fills and the local paper-dot SVGs (`paper-dots.svg`,
  `paper-dots-dark.svg`). CSS gradients are prohibited; a test enforces it.
- Shell: `min(1180px, calc(100% - 32px))`. Check 360, 390, 768, 1024, 1440 and
  1920 px, light and dark, with reduced motion on and off.
- Cards in one row line up: device cards and heard-vs-typed cards use CSS
  subgrid so titles, visuals, facts and buttons share rows. Every device visual
  sits in a box of the same shape.
- The hero demo panels sit in a box of one fixed height, so switching device
  (or the automatic tour) never moves the page.
- Capture bars wrap instead of truncating; no label may spill out of its box.
- Marks and icons are an inline SVG sprite drawn with `currentColor`, so none
  vanishes on the dark theme. Dark artwork that cannot change colour (the grant
  logos) sits on a fixed light plate.

## Evidence

Product visuals are real and labelled with what they are:

| Label | Meaning |
| --- | --- |
| `real capture` | Screen capture of the shipping app (VocaPhone, simulator/emulator) |
| `real render` | Offscreen render of the shipping app's own view (VocaMac) |
| `real screenshot` | A screenshot published by the project (VocaLinux, VocaGateway) |
| `real app UI, composited` | Real app UI and output on a drawn desktop (VocaMac hero clip) |
| `real overlay, rendered` | VocaWin's own overlay markup and stylesheet from its source, rendered in a browser |

Sample text is staged; transcripts are real speech-to-text model output from a
synthesized voice. VocaWin has no published screenshots; never draw one. The
"About these clips" disclosure under the hero says all of this in words.

Media lives in `assets/media/`: WebP stills, H.264 MP4 clips with a WebP
poster of the final frame, light and dark variants where the app has both, and
a narrow Mac clip for phones. Videos are `muted playsinline preload="none"`.

## Components

### Menu bar

Fixed paper bar: wordmark link, text navigation, Pause motion, and one action.
Below 1100 px the navigation becomes a disclosure controlled by the menu button;
it closes on link selection, outside click, or Escape, and Escape returns focus
to the button.

### Demo stage

The device rail is hidden in the markup and shown by script, so there is never
a button that does nothing. Without script the Mac panel shows with its poster.
With motion allowed, a short tour moves through the devices and stops for good
once the visitor picks one; Pause motion stops it and every loop.

### FAQ

Native `<details>` and `<summary>`; the first answer is open. Script only
closes other answers as a convenience.

## Motion

Motion is decorative and optional: the waveform, the caret, clip loops, scroll
reveals and the device tour. All of it stops under
`prefers-reduced-motion: reduce`, when the tab is hidden, off screen, or when
the visitor presses Pause motion. Without motion every element shows its final
frame.

## Content rules

- Claims come from `PRODUCT.md`. Versions stay there, not on the page.
- Say "speech-to-text model", not unexplained engine names (engine names may
  appear in a card's short facts).
- Say "free and open source", not "free forever". No star counts.
- Scope "stays on your device" to on-device mode. Gateway mode is not
  on-device: audio leaves the client for the self-hosted machine the user
  chose; recommend a trusted LAN, an encrypted private network, or HTTPS.
  There is no Voca cloud and no required account.
- VocaWin is an unsigned beta, never a signed shipping build.
