import { renderHook, waitFor } from '@testing-library/react';
import fetch, { enableFetchMocks } from 'jest-fetch-mock';
import { createQueryWrapper } from '../../utils/testHelpers';
import { HttpError } from '../../utils/errors';
import useActivationKeys from '../useActivationKeys';

enableFetchMocks();

describe('useActivationKeys', () => {
  beforeEach(() => {
    fetch.resetMocks();
  });

  it('returns activation keys from the API', async () => {
    const keyData = [
      {
        name: 'A',
        role: 'role',
        sla: 'sla',
        usage: 'usage'
      }
    ];

    fetch.mockResponseOnce(JSON.stringify({ body: keyData }));

    const { result } = renderHook(() => useActivationKeys(), { wrapper: createQueryWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(keyData);
  });

  it('handles an unsuccessful API response', async () => {
    fetch.mockResponse('', {
      status: 500,
      statusText: 'Internal Server Error'
    });

    const { result } = renderHook(() => useActivationKeys(), { wrapper: createQueryWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBeInstanceOf(HttpError);
    expect(result.current.error).toMatchObject({
      status: 500,
      statusText: 'Internal Server Error'
    });
  });
});
