import { HttpError } from '../errors';

describe('HttpError', () => {
  it('sets the error message and status', () => {
    const error = new HttpError('Request failed', 404, 'Not Found');

    expect(error.message).toBe('Request failed');
    expect(error.status).toBe(404);
    expect(error.statusText).toBe('Not Found');
    expect(error).toBeInstanceOf(Error);
  });
});
