# Abraham May’s portfolio

A React and TypeScript portfolio built with Vite and pnpm. Fonts and project recordings are local. A full-height keyhole replaces the final A in Abraham. Place the tip of the gold key on the keyhole and scroll down to unlock the work. Scrolling elsewhere or pressing the arrow reveals a trail of light to the lock. Scrolling back to the top resets the entrance.

## Development

Use the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm lint` and `pnpm build` to check the code and create the production site in `dist/`. Use `pnpm preview` to inspect the build.

The intro centers the name in capitals above a down arrow. The header appears as the projects come into view. Open `/?intro=type` for mixed case and a plain @ in the header, or `/?intro=studio` for a stacked name.

## Updating content

- Edit the profile, links, and project order in [portfolio.ts](src/content/portfolio.ts). Each project needs a unique ID.
- Replace `public/Abraham_Resume.pdf` to update the Resume links. Set `profile.resumeUrl` if the filename changes. The browser opens the PDF in a separate tab.
- Edit the About copy and contact details in `profile`. The portrait is `public/abraham-may.jpg`. The Portio avatar is part of the recording.
- Store an H.264 `<id>.mp4` and matching `<id>.jpg` poster in `public/projects/`. Describe the action in `previewAlt`. Each iOS project cursor uses `<id>-icon.webp`.
- For a voice preview, include an AAC track, set `hasMemo: true` and add `<id>.vtt` with English captions timed to the video. **Hear memo** replays the clip from the beginning with sound.
- Each component has its own folder in [src/components](src/components). ProjectList pairs the hero with the first project in a sticky frame. Keyhole uses one SVG path for both the letter and the expanding opening. KeyCursor uses 40 flight views and 24 unlock views in one WebP so the key can turn without WebGL. ProjectCursor switches between the gold key, app icons and portrait hats. LightGuide draws the path to the lock and the glow during the turn. ProjectDetails animates the remaining projects as they scroll into view. ProjectPreview manages playback and the device frame. PreviewControls handles seeking and full screen.

## Preview recordings

The iOS clips use the projects’ SwiftUI screens in isolated iPhone simulators. The recordings include the status bar and Dynamic Island. Export a 708 × 1540 screen without the phone bezel. The desktop capture is 1140 × 732 without browser chrome.

| Project | Sequence | Demo inputs |
| --- | --- | --- |
| Pixme | Two dated prints, shutter, developing print, note and drop | Two photos from October and a mirror selfie supplied to the PicsMe simulator camera |
| TimeCapped | Journal entry, calendar, earlier photo | Bundled app photos and sample entries |
| Portio | Camera, scan, nutrition estimates, meal log | Three photos from the owner’s library and illustrative nutrition values |
| Bubblr | Voice-reactive blob, sun reveal and share particles | The owner’s saved audio feeds the app’s voice meter. The simulator uses the memo’s saved sun appearance and triggers the app’s successful share animation locally. |
| Crosi | Platform connections, caption, YouTube variation | The live front end with a sample draft in an isolated browser session. No uploads or posts |

## Interaction checks

Check that the work section starts with one keyhole. Scroll down over the keyhole, start an upward swipe on it, or activate **Reveal all projects** by click, tap or Enter. The page should scroll to Pixme just below the header, with the next project out of view. Scroll down to reveal the remaining projects without unlocking again. Reload to return to the intro and reset the keyhole.

Check both navigation menus. About should open in the current tab at `#about`. The Work link on About returns to the intro. Test the Contact dialog, its email and phone links, and the separate Resume PDF tab.

Test play, pause, seeking, full screen and the Crosi link. Videos pause offscreen. A manual pause should persist when you scroll back. With reduced motion enabled, unlocking skips the zoom and videos wait for a play request.

On Bubblr, select **Hear memo** midway through the silent loop. The blob should move with the recording from its first word. The sun should dissolve into the Dynamic Island before the app returns to listening. Check that **CC** toggles the captions, then scroll away during playback and return to verify that sound stays off.

Wave the mouse through the keyhole. The tip should follow the pointer across it. The chain and charm should trail the grip, swing past it and settle vertically. Scroll down away from the keyhole. The name should stay centered while a stream of gold sparkles leads directly from the tip to the keyhole. The trail should fade as the tip nears the lock. Scroll over the lock and watch light travel around the rim as the key turns. Sparks should drift outward as the opening expands. Repeated wheel events should not interrupt the reveal. With reduced motion, the key and chain should stay at their resting angles.

Hold the mouse still over the project text and scroll. Each iOS project should show its own icon. The smaller key should return over Crosi, controls and navigation. Touch and forced colors keep native pointer behavior.
