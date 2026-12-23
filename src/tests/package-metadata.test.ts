import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (file: string) => JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const pkg = read('package.json');

describe('MCP registry metadata', () => {
  it('should describe the published npm package', () => {
    const server = read('server.json');

    expect(pkg.mcpName).toBe('io.github.fxckcode/rpcraft');
    expect(server.name).toBe(pkg.mcpName);
    expect(server.version).toBe(pkg.version);
    expect(server.description.length).toBeLessThanOrEqual(100);
    expect(server.packages).toEqual([
      {
        registryType: 'npm',
        identifier: pkg.name,
        version: pkg.version,
        transport: { type: 'stdio' },
        packageArguments: [{ type: 'positional', value: 'mcp' }],
      },
    ]);
  });

  it('should not write the version by hand in the MCP server', () => {
    const source = readFileSync(new URL('../mcp/mcp-server.ts', import.meta.url), 'utf8');

    expect(source).toContain('version: pkg.version');
  });
});
