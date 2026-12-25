# Contributing to RPCraft

Thanks for helping. A presence, a bug fix and a line of docs all count. Changes written with an agent are welcome, as long as you read them before you send them.

## Set up

You need Node.js 22.12.0 or newer and [pnpm](https://pnpm.io/installation).

```bash
git clone https://github.com/fxckcode/discord-rpc-tui.git
cd discord-rpc-tui
pnpm install
```

The CLI is in `src/`. The website is in `web/`, with its own lockfile.

## Check your change

CI runs these same commands.

| Part | Commands |
| --- | --- |
| CLI | `pnpm typecheck`, `pnpm build`, `pnpm test`, `pnpm smoke` |
| Website | `cd web && pnpm install`, then `pnpm lint`, `pnpm typecheck`, `pnpm build` |

The tests do not need Discord. `pnpm smoke` packs the CLI, installs it in an empty project and starts it.

To try the CLI against your own Discord, run `pnpm build` and then `node dist/index.js`. To see the website, run `cd web && pnpm dev`.

## Add a presence to the gallery

Add one entry to [`web/src/data/presences.ts`](web/src/data/presences.ts):

```ts
{
  id: 'night-train',
  name: 'Night Train',
  description: 'For long rides and long playlists.',
  category: 'Music',
  activity: {
    name: 'Night Train',
    state: 'Window seat',
    details: 'Somewhere after midnight',
    type: 2,
    largeImageUrl: artUrl('night-train'),
    largeImageText: 'Night Train'
  },
  art: {
    background: '#2C3CD0',
    shapes: [
      { fill: '#FFC940', path: 'M20 20h56v56h-56Z' },
      { fill: '#1B1626', path: 'M30 32h36v18h-36Z' }
    ]
  },
  tags: ['music', 'travel', 'night']
}
```

- `id` is lowercase with dashes. It becomes the page address and the image name.
- `art` is flat and drawn on a 96 by 96 grid, with two shapes. The PNG that Discord shows is made from it.
- `type` is 0 for playing, 2 for listening, 3 for watching and 5 for competing.
- The artwork must be yours. Do not trace logos, characters, or images you found online.
- A photo or animation also works if its license lets this site publish it. Put a square copy in `web/public/gallery/` as `<id>.webp` (animated WebP, about 360 px), add the entry with the `photo()` helper, and add a line to `web/public/gallery/CREDITS.md`. No recognizable faces, logos or brands.

Run the site and open `/presences/your-id` to see it.

## Open a pull request

1. Branch from `main`.
2. Keep it to one subject. Add a test when you fix a bug.
3. Say what changes and how you checked it, and link the issue.

New here? Look for [good first issues](https://github.com/fxckcode/discord-rpc-tui/issues?q=is%3Aopen+label%3A%22good+first+issue%22).

## Release (maintainers)

1. Confirm you can publish under the npm scope `@rpcraft`. In [GitHub Environments](https://github.com/fxckcode/discord-rpc-tui/settings/environments), configure the `npm` environment with an `NPM_TOKEN` secret. Use a granular npm token with write access to the scope for the first publish and bypass 2FA enabled for unattended publishing. Restrict it to `@rpcraft/cli` for subsequent releases.
2. Choose an unused version (check both npm and Git tags). Update `package.json`, `server.json` and its npm package entry together, then merge after CI passes.
3. Only when ready to publish, tag that commit `vX.Y.Z` and push the matching tag. Do not reuse an existing release tag.

The release workflow checks the tag, builds and tests the CLI, then installs the tarball with strict engine checks on Node.js 22.12.0. It publishes to npm with provenance and attaches a tarball to the GitHub release. Verify with `npm view @rpcraft/cli@X.Y.Z version`.

By taking part, you agree to the [code of conduct](CODE_OF_CONDUCT.md).
