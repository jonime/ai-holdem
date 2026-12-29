# Poker component gallery

Install the repository dependencies with `npm ci`, then run `npm run storybook`
and open `http://localhost:6006/`. The gallery uses fictional seats, cards and
replay frames and runs without a database, credentials, bot providers or a game
server.

Open **Player seats → Seat comparison** to compare statuses, badges and cards.
Use the Controls panel in individual stories to change names, stacks, cards,
roles and statuses. The toolbar sets theme, language, amount display, card
colours and viewport size. Stories use the app’s translations and shared table
components. Countdown stories use a fixed number of seconds.

To share a state, select the story, set the toolbar and Controls, then copy the
browser URL. For example, this link selects the mobile dark-mode all-in story.
[All-in on mobile](https://jonime.github.io/ai-holdem/?path=/story/player-actions--all-in&globals=theme:dark;viewport:phone)

## Build and check

Run `npm run build-storybook` to generate `storybook-static/`. Pull request CI
checks this build. To test the project path, install Chromium with
`npx playwright install chromium` and run `npm run test:storybook`. The tests
serve the built directory at `/ai-holdem/` and check story links, layout,
preferences, replay interactions and accessibility without the game server.

## Publish

The repository’s Pages source is **GitHub Actions**. Pushes to `main` publish
automatically when they change stories, Storybook configuration, shared
components or libraries, global CSS, or the gallery’s build inputs. The workflow
builds and uploads `storybook-static/` and deploys it to Pages.

To publish on demand, open **Actions → Publish Storybook to GitHub Pages → Run
workflow** and select `main`. The production game continues to use its existing
deployment.
[Published gallery](https://jonime.github.io/ai-holdem/)
