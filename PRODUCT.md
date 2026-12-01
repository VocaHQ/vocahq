# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: people who type a lot on real desktops and phones and want private
speech-to-text that lands in the field they are already using. Secondary:
contributors comparing the Voca projects and people who want to run a shared
local gateway on hardware they control.

Situation: mid-task in another app (editor, browser, chat, terminal, or phone
keyboard). Job: speak, get text into the focused field, and understand where
the audio and speech-to-text model ran.

## Product Purpose

VocaHQ is the shared home for the Voca family: free, open-source speech-to-text
apps for Linux, macOS, Windows, iPhone, and Android. The headquarters site
explains the two supported paths, records honest project status, and routes
people to the right product repository or official product site.

## Positioning

One privacy bar across the machines people already own. On-device processing
is the default story; VocaGateway is an optional self-hosted path for shared or
larger compute. VocaHQ does not require a Voca account, sell a hosted cloud, or
claim that gateway mode is on-device.

## Current Product Truth

Verified 2026-12-02 against the current public repositories and their latest
GitHub releases, the VocaPhone repository README, the F-Droid and Google Play
listings, and the official product sites. Status, platform and license are what
the site may claim; version numbers are recorded here for reviewers and are not
repeated on the homepage, so the page does not go stale between releases.

| Product | Status | Runs on / verified facts | Action | License |
| --- | --- | --- | --- | --- |
| [VocaLinux](https://vocalinux.com/) | Available now | Linux on X11 or Wayland; on-device engines after a model download (whisper.cpp by default, plus Whisper, Faster Whisper, VOSK and Parakeet); optional remote API or VocaGateway, off unless configured; current release `v0.18.6` | [Product site](https://vocalinux.com/) · [Source](https://github.com/VocaHQ/vocalinux) | AGPL-3.0 |
| [VocaMac](https://vocamac.com/) | Available now | macOS 14+ on Apple Silicon; Homebrew or a Developer ID signed and notarized DMG; current release `v1.3.2` | [Product site](https://vocamac.com/) · [Source](https://github.com/VocaHQ/vocamac) | AGPL-3.0 |
| [VocaWin](https://vocawin.com/) | Beta | Unsigned NSIS current-user setup (~15 MB); latest tagged `v0.2.1-beta`. SmartScreen / unknown-publisher is expected. Testers download, try, and file issues. | [Product site](https://vocawin.com/) · [Releases](https://github.com/VocaHQ/vocawin/releases) · [Source](https://github.com/VocaHQ/vocawin) | AGPL-3.0-or-later in the repository |
| [VocaPhone](https://vocaphone.vocahq.com) | Android on Google Play and F-Droid / iOS TestFlight beta | Android 13+ on Google Play, on F-Droid (built from source by F-Droid: Whisper models only, no usage reporting), or the signed APK from GitHub Releases (latest `android/v0.2.10`); iOS 17+ public TestFlight beta capped at 1,000 seats, or build from source with a Mac, Xcode, signing team, and physical iPhone; gateway optional | [Product site](https://vocaphone.vocahq.com) · [Google Play](https://play.google.com/store/apps/details?id=com.vocahq.vocaphone) · [F-Droid](https://f-droid.org/packages/com.vocahq.vocaphone/) · [Android releases](https://github.com/VocaHQ/vocaphone/releases) · [TestFlight](https://testflight.apple.com/join/wd85wQ3W) · [iPhone guide](https://vocaphone.vocahq.com/iphone/) · [Source](https://github.com/VocaHQ/vocaphone) | AGPL-3.0 |
| [VocaGateway](https://vocagateway.vocahq.com/) | Beta | Self-host natively on macOS or Linux, or with Docker on Linux `amd64`/`arm64` (published images on Docker Hub and GHCR since `v0.2.0`; Docker Desktop is the Windows path); authenticated WebUI and QR pairing with VocaPhone; latest `v0.2.0`. No packaged installer. Gateway mode is not on-device. | [Product site](https://vocagateway.vocahq.com/) · [Releases](https://github.com/VocaHQ/vocagateway/releases) · [Source](https://github.com/VocaHQ/vocagateway) | AGPL-3.0 |

## Two Processing Paths

### On-device

After a model is downloaded, supported on-device modes keep the speech-to-text
model and audio processing on the phone or computer. A gateway is not required
for this path.

### Optional VocaGateway

When someone deliberately configures VocaGateway, audio leaves the client and
travels to the self-hosted machine they selected. The gateway runs a local
speech engine and returns the transcript. Recommend a trusted LAN, an
encrypted private network such as Tailscale, or HTTPS. Do not describe this
path as on-device.

## Product Principles

1. On-device speech-to-text first.
2. Free and open source, with the actual license named per project.
3. Text lands where the user is already typing when the platform allows it.
4. No required Voca account.
5. Honest platform status and explicit network boundaries.
6. Built in public, with contributions welcome.

## Constraints

- This repository is a static GitHub Pages site, not an installer.
- Preserve `web/CNAME`, canonical metadata, robots, sitemap, Open Graph assets,
  and the existing Pages deployment boundary.
- Do not fabricate VocaWin screenshots, signed builds, Store listing,
  customer proof, benchmarks, usage numbers, or feature parity.
- Do not hard-code star counts or other fast-changing metrics.
- Use “speech-to-text model” in visitor copy; engine names belong in concise
  requirements or source links.
- Keep the runtime dependency-free. Build checks may use Node's standard
  library and optional local validators.

## Accessibility

The site must retain a skip link, landmarks, visible focus, keyboard navigation,
Escape-to-close mobile navigation with focus return, reduced-motion handling,
usable native FAQ disclosure without JavaScript, and no decorative control that
pretends to be interactive.
