import { expect, test } from 'vitest';
import { declined } from '../src/cli/commands/push';

// `render` resolves `{ status: 'aborted', data: undefined }` on Escape and
// `{ status: 'submitted', data }` on submit. An Escape must not run the statements.
test('Escape at a confirmation is a decline', () => {
	expect(declined({ status: 'aborted', data: undefined })).toBe(true);
});

test('the "No, abort" option is a decline', () => {
	expect(declined({ status: 'submitted', data: { index: 0 } })).toBe(true);
});

test('the second option is consent', () => {
	expect(declined({ status: 'submitted', data: { index: 1 } })).toBe(false);
});

// The call sites must not go back to reading `data.index` alone, which is what made an
// Escape look like consent. This guards the ten confirmations in push.ts.
test('push.ts decides every confirmation through declined()', async () => {
	const { readFile } = await import('node:fs/promises');
	const source = await readFile(new URL('../src/cli/commands/push.ts', import.meta.url), 'utf8');
	expect(source).not.toContain('if (data?.index === 0)');
	expect(source.match(/declined\(\{ status, data \}\)/g)?.length).toBe(10);
});
