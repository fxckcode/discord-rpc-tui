import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { agentSetups } from '@/data/agent-setups';
import { CodeBlock, DocSection, DocTable } from './doc-parts';

const CONFIG = '~/.config/discord-rpc-tui/config.json';

const sections = [
  ['quick-start', 'Quick start'],
  ['client-id', 'Client ID and images'],
  ['agents', 'Connect your agent'],
  ['configuration', 'Configuration'],
  ['commands', 'Commands'],
  ['service', 'Background service'],
  ['platforms', 'Platforms'],
  ['troubleshooting', 'Troubleshooting'],
  ['upgrade', 'Upgrade and uninstall']
] as const;

export function DocsContent() {
  return (
    <div className="page docs">
      <nav className="docs__nav" aria-label="On this page">
        {sections.map(([id, title]) => (
          <a key={id} href={`#${id}`}>
            {title}
          </a>
        ))}
      </nav>

      <div className="docs__body">
        <h1 className="heading">Docs</h1>
        <p className="lead">Install RPCraft, connect your agent and see your presence change in Discord.</p>

        <DocSection id="quick-start" title="Quick start">
          <p>You need Node.js 22.12.0 or newer, pnpm, git and the Discord desktop app open. Discord in a browser does not work.</p>
          <h3>1. Install</h3>
          <CodeBlock>{`git clone ${siteConfig.repository}.git
cd discord-rpc-tui
bash install.sh`}</CodeBlock>
          <p>
            The installer builds the CLI and copies it to <code>~/.local/share/discord-rpc-tui</code>. On Linux it also
            offers a background service. To install the CLI alone, run <code>bash install.sh --no-service</code>.
          </p>
          <h3>2. Set your Client ID</h3>
          <p>
            <a href="#client-id">Create a Discord application</a>, copy its Client ID and put it in <code>{CONFIG}</code>:
          </p>
          <CodeBlock>{`{
  "clientId": "YOUR_CLIENT_ID_HERE",
  "profiles": [
    { "name": "Hello", "activity": { "name": "RPCraft", "details": "It works", "type": 0 } }
  ]
}`}</CodeBlock>
          <h3>3. Start it</h3>
          <p>Open a new terminal, so the command is in your PATH, and run:</p>
          <CodeBlock>rpc-tui</CodeBlock>
          <h3>4. Check that Discord picked it up</h3>
          <p>
            The terminal shows <strong>connected</strong> and your profile shows <strong>Playing RPCraft</strong>. If it
            says connected but your profile is empty, open Discord, go to User Settings, Activity Privacy, and turn on
            sharing your activity.
          </p>
        </DocSection>

        <DocSection id="client-id" title="Client ID and images">
          <span id="setup-discord" />
          <ol>
            <li>
              Open the <a href={siteConfig.links.developerPortal}>Discord Developer Portal</a> and create a{' '}
              <strong>New Application</strong>.
            </li>
            <li>
              In <strong>General Information</strong>, copy the <strong>Application ID</strong>. That is your Client ID.
              It is public. Never share a bot token or a client secret, because RPCraft does not need them.
            </li>
            <li>
              Paste it as <code>clientId</code> in <code>{CONFIG}</code>.
            </li>
          </ol>
          <h3>Images</h3>
          <DocTable
            head={['Field', 'Where the image lives', 'Animated']}
            rows={[
              [<code key="u">largeImageUrl</code>, 'Any public HTTPS address. Every gallery presence uses this one.', 'GIF, animated WebP and AVIF'],
              [<code key="k">largeImageKey</code>, 'Uploaded to your application, under Rich Presence, Art Assets.', 'No']
            ]}
          />
          <p>
            The small image works the same way, with <code>smallImageUrl</code> and <code>smallImageKey</code>. A new
            asset can take a few minutes to appear.
          </p>
        </DocSection>

        <DocSection id="agents" title="Connect your agent">
          <span id="mcp-integration" />
          <p>
            RPCraft includes a <a href="https://modelcontextprotocol.io">Model Context Protocol</a> server. Your agent
            starts it, so there is nothing to leave running.
          </p>
          <p>
            Once <code>@rpcraft/cli</code> is published on npm, you can skip the install and use{' '}
            <code>npx -y @rpcraft/cli mcp</code> wherever these examples say <code>rpc-tui mcp</code>.
          </p>
          {agentSetups.map(({ name, title, code, check }) => (
            <div key={name} className="docs__agent">
              <h3>{name}</h3>
              <p>{title}:</p>
              <CodeBlock>{code}</CodeBlock>
              <p>{check}</p>
            </div>
          ))}
          <p>What your agent sets lasts as long as its session. These are the tools it gets:</p>
          <DocTable
            head={['Tool', 'What it does']}
            rows={[
              ['set_activity', 'Sets the presence: name, details, state, type, images, elapsed time and up to two buttons'],
              ['set_profile', 'Applies a profile from your config by name'],
              ['list_profiles', 'Lists the profiles in your config'],
              ['get_status', 'Tells whether RPCraft is connected and whether Discord is open'],
              ['connect', 'Connects to Discord'],
              ['disconnect', 'Clears the presence and disconnects'],
              ['open_dev_portal', 'Gives the address where you upload images']
            ].map(([tool, text]) => [<code key={tool}>{tool}</code>, text])}
          />
        </DocSection>

        <DocSection id="configuration" title="Configuration">
          <p>
            Everything lives in <code>{CONFIG}</code>. Press <code>r</code> in the terminal interface to reload it.
          </p>
          <CodeBlock>{`{
  "clientId": "YOUR_CLIENT_ID_HERE",
  "rotationInterval": 600,
  "showRepoButton": true,
  "profiles": [
    {
      "name": "Coding",
      "activity": {
        "name": "Deep work",
        "details": "Rewriting the parser",
        "state": "Back at lunch",
        "type": 0,
        "startTimestamp": true,
        "largeImageUrl": "${siteConfig.url}/gallery/midnight-code.webp",
        "buttons": [{ "label": "See the project", "url": "https://github.com/you/project" }]
      }
    }
  ]
}`}</CodeBlock>
          <DocTable
            head={['Field', 'Meaning']}
            rows={[
              [<code key="1">profiles</code>, 'The presences you can switch between. At least one.'],
              [<code key="2">rotationInterval</code>, 'Seconds before moving to the next profile. 0 stays on the first one. It works in the terminal and in the background service.'],
              [<code key="3">showRepoButton</code>, 'Adds a button that links to the project in repoUrl. Set it to false to remove it.'],
              [<code key="4">transport</code>, 'Only "ipc", the local connection to the Discord app. You can leave it out.'],
              [<code key="5">type</code>, '0 Playing, 1 Streaming, 2 Listening to, 3 Watching, 5 Competing in']
            ]}
          />
        </DocSection>

        <DocSection id="commands" title="Commands">
          <DocTable
            head={['Command', 'What it does']}
            rows={[
              ['rpc-tui', 'Opens the terminal interface. Without a terminal, it runs in the background.'],
              ["rpc-tui set-activity '<JSON>'", 'Saves a presence as your first profile. On Linux it restarts the service.'],
              ['rpc-tui mcp', 'Starts the MCP server for a local agent'],
              ['rpc-tui mcp --sse --port 3100', 'Starts it over HTTP, at http://localhost:3100/mcp'],
              ['rpc-tui --help', 'Shows every command']
            ].map(([command, text]) => [<code key={command}>{command}</code>, text])}
          />
          <p>
            Each presence in the <Link href="/presences">gallery</Link> has its command ready to copy.
          </p>
        </DocSection>

        <DocSection id="service" title="Background service">
          <p>On Linux with systemd, the service keeps your presence on without a terminal open. It is optional.</p>
          <CodeBlock>{`systemctl --user start discord-rpc-tui
systemctl --user enable discord-rpc-tui
systemctl --user status discord-rpc-tui
journalctl --user -u discord-rpc-tui -f`}</CodeBlock>
          <p>These commands exist on Linux only.</p>
        </DocSection>

        <DocSection id="platforms" title="Platforms">
          <DocTable
            head={['Platform', 'CLI and MCP server', 'Installer and service']}
            rows={[
              ['Linux', 'Tested in CI. Covers the regular, Snap and Flatpak Discord packages.', 'Supported with systemd'],
              ['macOS', 'Looks for Discord in the temporary folder. Not verified yet.', 'The installer skips the service'],
              ['Windows', 'Checked by hand on Windows 11: the CLI and MCP server showed presences in the Discord desktop app.', 'Not available. Build it with pnpm.']
            ]}
          />
          <p>On macOS and Windows, build it and run it by hand:</p>
          <CodeBlock>{`pnpm install
pnpm build
node dist/index.js`}</CodeBlock>
          <p>
            If you try it on one of them, <a href={siteConfig.links.newIssue}>tell us how it went</a>.
          </p>
        </DocSection>

        <DocSection id="troubleshooting" title="Troubleshooting">
          <h3>It cannot connect</h3>
          <p>
            Open the Discord desktop app on the same computer and user account. RPCraft keeps retrying, so you do not
            need to restart it.
          </p>
          <h3>It is connected, but my profile is empty</h3>
          <p>Turn on activity sharing in Discord, under User Settings, Activity Privacy.</p>
          <h3>The image does not show</h3>
          <p>
            Open <code>largeImageUrl</code> in a private window to check that it is public. If you use{' '}
            <code>largeImageKey</code>, it must match the asset name in your own application.
          </p>
          <h3>My agent does not see the tools</h3>
          <p>
            Run <code>rpc-tui --help</code> in the same terminal. If the command is not found, open a new terminal or
            give your agent the full path: <code>~/.local/share/discord-rpc-tui/bin/rpc-tui</code>.
          </p>
          <h3>I do not see my own buttons</h3>
          <p>Discord may hide a presence&apos;s buttons from its owner. Ask a friend to check.</p>
        </DocSection>

        <DocSection id="upgrade" title="Upgrade and uninstall">
          <p>To upgrade, update your copy and install again. Your config is kept.</p>
          <CodeBlock>{`git pull
bash install.sh`}</CodeBlock>
          <p>To remove it:</p>
          <CodeBlock>{`systemctl --user disable --now discord-rpc-tui
rm ~/.config/systemd/user/discord-rpc-tui.service
rm -r ~/.local/share/discord-rpc-tui`}</CodeBlock>
          <p>
            The first two lines are for the Linux service. Your config stays in <code>~/.config/discord-rpc-tui</code>.
          </p>
        </DocSection>
      </div>
    </div>
  );
}
