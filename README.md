# Abraham May’s portfolio

A single-page React and TypeScript portfolio built with Vite and pnpm. Fonts and project recordings are local. The keyhole uses a single SVG shape for both the outline and the expanding cutout. It works without WebGL.

## Development

Use the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm lint` and `pnpm build` to check the code and create the production site in `dist/`. Use `pnpm preview` to inspect the build.

## Updating content

- Edit the profile, links, and project order in [portfolio.ts](src/content/portfolio.ts). Each project needs a unique ID.
- Set `profile.resumeUrl` to a public path such as `/resume.pdf` for a PDF stored at `public/resume.pdf`. The résumé summary works on its own. Email and phone are optional.
- Store a silent H.264 `<id>.mp4` and matching `<id>.jpg` poster in `public/projects/`. Describe the action in `previewAlt`. The résumé and iOS project cursors share `<id>-icon.webp`. Crosi uses a lettermark on the résumé.
- Each component has its own folder in [src/components](src/components). ProjectList tracks where the visitor entered. Keyhole draws the expanding opening. ProjectCursor switches between an inverted square and the app icon under the mouse. ProjectDetails reveals each project on first view. ProjectPreview manages playback and the device frame. PreviewControls handles seeking and full screen.

## Preview recordings

The iOS clips use the projects’ SwiftUI screens in isolated iPhone simulators. The recordings include the status bar and Dynamic Island. Export a 708 × 1540 screen without the phone bezel. The desktop capture is 1140 × 732 without browser chrome.

| Project | Sequence | Demo inputs |
| --- | --- | --- |
| Pixme | Shutter, developing print, flip, note | A photo from the owner’s library through the app’s camera test input |
| TimeCapped | Journal entry, calendar, earlier photo | Bundled app photos and sample entries |
| Portio | Camera, scan, nutrition estimates, meal log | Three photos from the owner’s library and illustrative nutrition values |
| Bubblr | Recording, heart animation, playback, save | Synthesized speech and a matching transcript supplied to the app |
| Crosi | Platform connections, caption, YouTube variation | The live front end with a sample draft in an isolated browser session. No uploads or posts |

## Interaction checks

Open any keyhole by clicking, tapping, or pressing Enter or Space. Scroll to the other projects and back. Each panel should reveal once and remain open until reload. Test play, pause, seeking, full screen, the Crosi link and the three profile dialogs. Videos pause offscreen. A manual pause should persist when you scroll back. With reduced motion enabled, projects appear immediately and videos wait for a play request.

Hold the mouse still over the project text and scroll. Each iOS project should show its own icon. The inverted square should return over Crosi, controls, navigation and locked projects. Touch and forced colors keep native pointer behavior.
