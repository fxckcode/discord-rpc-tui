import { describe, expect, it } from 'vitest';
import { parseCliArgs } from '../core/cli-args.js';

describe('valid CLI dispatch without starting services', () => {
  it('keeps the no-argument TUI/headless selection', () => {
    expect(parseCliArgs([])).toEqual({ mode: 'tui' });
  });

  it('keeps the set-activity JSON argument intact', () => {
    const activityJson = '{"state":"mcp --sse","details":"--help"}';
    expect(parseCliArgs(['set-activity', activityJson])).toEqual({ mode: 'set-activity', activityJson });
  });

  it('keeps stdio as the default and accepts an explicit SSE port', () => {
    expect(parseCliArgs(['mcp'])).toEqual({ mode: 'mcp', sse: false, port: 3100 });
    expect(parseCliArgs(['mcp', '--sse'])).toEqual({ mode: 'mcp', sse: true, port: 3100 });
    expect(parseCliArgs(['mcp', '--port', '4222', '--sse'])).toEqual({ mode: 'mcp', sse: true, port: 4222 });
  });

  it('rejects repeated flags instead of ignoring them', () => {
    expect(parseCliArgs(['mcp', '--sse', '--sse']).mode).toBe('error');
    expect(parseCliArgs(['mcp', '--sse', '--port', '4222', '--port', '4223']).mode).toBe('error');
  });
});
