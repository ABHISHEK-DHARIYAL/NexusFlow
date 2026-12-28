import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

// Every task:* event TaskService emits must have a WebSocket subscription.

describe('WebSocketServer subscriptions match actual emitted event names', () => {
  const wsSource = fs.readFileSync(
    path.join(__dirname, '../WebSocketServer.ts'),
    'utf-8'
  );

  function emittedEventNames(servicePath: string, emitterCallPrefix: string): string[] {
    const source = fs.readFileSync(path.join(__dirname, servicePath), 'utf-8');
    const regex = new RegExp(`${emitterCallPrefix}\\.emit\\('([a-z_]+:[a-z_]+)'`, 'g');
    const names = new Set<string>();
    let m;
    while ((m = regex.exec(source))) {
      names.add(m[1]);
    }
    return [...names];
  }

  it('every task:* event TaskService emits is subscribed to', () => {
    const emitted = emittedEventNames('../../services/TaskService.ts', 'taskEventEmitter');
    expect(emitted.length).toBeGreaterThan(0);
    for (const evt of emitted) {
      expect(wsSource).toContain(`'${evt}'`);
    }
  });
});
