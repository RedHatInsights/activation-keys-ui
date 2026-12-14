import { act, renderHook, waitFor } from '@testing-library/react';
import fetch, { enableFetchMocks } from 'jest-fetch-mock';
import { createQueryWrapper } from '../../utils/testHelpers';
import useUpdateActivationKey from '../useUpdateActivationKey';
import { HttpError } from '@redhat-cloud-services/frontend-components-utilities/interceptors';

enableFetchMocks();

describe('useUpdateActivationKey', () => {
  it('updates activation key', async () => {
    fetch.mockResponseOnce(JSON.stringify({ body: { id: 'id' } }));
    const keyParams = {
      name: 'A',
      role: 'role',
      serviceLevel: 'sla',
      usage: 'usage'
    };
    const { result } = renderHook(() => useUpdateActivationKey(), {
      wrapper: createQueryWrapper()
    });
    await act(async () => {
      result.current.mutate(keyParams);
    });
    expect(fetch).toHaveBeenCalled();
  });
  it('handles an unsuccessful update request', async () => {
    fetch.resetMocks();
    fetch.mockResponse('', {
      status: 400,
      statusText: 'Bad Request'
    });
    const { result } = renderHook(() => useUpdateActivationKey(), {
      wrapper: createQueryWrapper()
    });
    await act(async () => {
      await expect(
        result.current.mutateAsync({
          name: 'A',
          description: 'Updated description',
          role: 'role',
          serviceLevel: 'sla',
          usage: 'usage'
        })
      ).rejects.toMatchObject({
        status: 400,
        statusText: 'Bad Request',
        message: 'Error updating activation key: Bad Request'
      });
    });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toMatchObject({
      status: 400,
      statusText: 'Bad Request',
      message: 'Error updating activation key: Bad Request'
    });
  });
});
