import { renderHook, waitFor } from '@testing-library/react';
import fetch, { enableFetchMocks } from 'jest-fetch-mock';
import { createQueryWrapper } from '../../utils/testHelpers';
import { HttpError } from '../../utils/errors';
import useActivationKey from '../useActivationKey';

enableFetchMocks();

describe('useActivationKey', () => {
  beforeEach(() => {
    fetch.resetMocks();
  });

  it('returns activation key details from the API', async () => {
    const keyData = [
      {
        name: 'A',
        role: 'role',
        sla: 'sla',
        usage: 'usage'
      }
    ];

    fetch.mockResponseOnce(JSON.stringify({ body: keyData }));

    const { result } = renderHook(() => useActivationKey('A'), { wrapper: createQueryWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(keyData);
  });

  it('returns false when no key name is provided', async () => {
    const { result } = renderHook(() => useActivationKey(), { wrapper: createQueryWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('handles an unsuccessful API response', async () => {
    fetch.mockResponse('', {
      status: 404,
      statusText: 'Not Found'
    });

    const { result } = renderHook(() => useActivationKey('A'), { wrapper: createQueryWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBeInstanceOf(HttpError);
    expect(result.current.error).toMatchObject({
      status: 404,
      statusText: 'Not Found',
      message: 'Failed to fetch activation key: Not Found'
    });
  });
});
