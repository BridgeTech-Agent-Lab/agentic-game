# Lantern Mile

A complete, single-player, keyboard platformer about catching the last train through three fictional shopping streets. Original Canvas pixel art, authored levels, and no runtime dependencies or network services. Vite provides local development and production bundling.

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm. Tested here with Node 22.23.3.

```sh
npm ci
npm run dev
```

Open the localhost address printed by Vite (normally http://localhost:5173). Use a desktop browser and focus the game. Nothing needs credentials, accounts, or deployment. To review the production bundle:

```sh
npm run build
npm run preview
```

Open http://localhost:4173/agentic-game/ after starting preview. Production builds and previews use the GitHub Pages project prefix `/agentic-game/`; development continues to use `/`.

`dist/` is a static site. Serve it over HTTP; opening index.html directly with file:// is unsupported. No hosting or deployment has been configured.

## Controls and rules

| Action                                                      | Keys                                       |
| ----------------------------------------------------------- | ------------------------------------------ |
| Start, next street, retry after death, replay after victory | Enter                                      |
| Move                                                        | Left / Right or A / D                      |
| Jump                                                        | Space, Up or W (press again for each jump) |
| Short-range pulse                                           | X or J                                     |
| Pause / resume                                              | P or Escape; Enter also resumes            |
| Restart current street                                      | R                                          |

- **Kebab:** restores 30 HP, capped at 100. A full-health pickup is still consumed.
- **Cellphone:** activates a distance and direction indicator to the exit for the current street.
- **Vapes:** three unlock a fictional pulse attack (2 base damage). Every additional vape adds 1 damage. Pulse reaches 52 pixels in the facing direction and has a 0.38 second cooldown.
- Jump onto enemies to stomp them, use the unlocked pulse, or avoid them. Standard enemies have 2 HP. Contact deals 10 / 13 / 16 HP by street and grants 1.1 seconds of invulnerability. Patrol speed increases 48 / 57 / 66 pixels per second.
- The final street includes an optional 12 HP Warden. Stomps deal 3 damage to it, contact deals 18 HP, and its patrol can be bypassed using jumps and the raised platform. Defeating it is not required.
- Reach each marked exit to advance. Health and vapes carry between streets. Retry restores the inventory you had when entering the current street; pickups and enemies reset. Replay starts from 100 HP and zero vapes.
- Losing browser focus automatically pauses. There is no time limit, falling pit, save system, sound, or random level generation.

## Verification

```sh
npm test                       # six deterministic rule/physics tests
npm run check                  # JavaScript syntax checks
npm run build                  # production build
npx playwright install chromium
npx playwright install-deps chromium  # Linux only, if browser libraries are missing
npm run test:browser            # development browser smoke and simulated route
npm run test:production         # built artifact at /agentic-game/, pause, focus and layout checks
```

Tests cover healing/cap, guidance, unlock/scaling, level parameters, reachable platform heights, landing, jumping, stomps, contact grace period, pulse range/cooldown, retry inventory isolation, death and exit outcomes. Chromium tests exercise actual keyboard start/move/jump/pause/resume/retry and assert no uncaught page errors; a separate browser-executed deterministic simulation crosses all three authored streets carrying inventory. That simulation tests the production physics, not a human playthrough or every UI transition.

## Structure

- `src/model.js`: authored level data and deterministic fixed-step game rules, independent of the DOM.
- `src/game.js`: Canvas art, camera, input, state screens, and 120 Hz simulation loop; frame delta capped after stalls.
- `src/style.css`, `index.html`: responsive cabinet, instructions, focus indicator, status region, field guide.
- `tests/`: Node rule tests and Playwright browser checks.
- `ASSETS.md`: provenance and licensing; `DELIVERY.md`: decisions, ownership, status and risks.

## Accessibility and limitations

Designed for desktop keyboard play at a 16:9 game aspect ratio. Text instructions, visible focus, persistent HP numbers, shape-distinct pickups, and a live state label supplement color cues. Canvas gameplay requires vision, motor timing and a keyboard; it is not screen-reader playable. No touch/gamepad controls, remapping, save persistence, localization, or reduced-motion toggle. Only Chromium is automatically tested here; Firefox and Safari remain manual verification targets. Browser tests do not constitute exhaustive balance or accessibility testing. All three streets can be completed without defeating the optional boss. Collectibles depict fictional objects; there are no real brands, commerce, or external product links.

## Release operations

See [RELEASE.md](RELEASE.md) for reproducible artifact creation, host requirements, release approval gates and rollback. No production host or deployment is configured.
