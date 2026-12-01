import { describe, expect, it } from 'vitest';

describe('Expo web app', () => {
  it('serves the home route', async () => {
    const response = await fetch('http://127.0.0.1:8081/');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
  });
});
