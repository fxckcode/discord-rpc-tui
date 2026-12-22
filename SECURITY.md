# Security

## Report a problem

Do not open a public issue. Use [private vulnerability reporting](https://github.com/fxckcode/discord-rpc-tui/security/advisories/new) on GitHub. If you cannot use it, write to the maintainer, [fxckcode](https://linktree.diegoduran.site/).

Include the version, your platform, the steps and what an attacker could do. Never include real tokens.

You will get an answer as soon as the maintainer reads it. Please wait for a fix before you publish the details.

## Supported versions

Only the latest release and the `main` branch get security fixes.

## Good to know

- RPCraft uses a Discord Client ID, which is public. It never needs a password, a bot token or a client secret.
- `rpc-tui mcp --sse` has no authentication, so it only listens on `127.0.0.1`. Do not forward that port to a network.
