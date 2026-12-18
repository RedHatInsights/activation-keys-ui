import { act, renderHook } from '@testing-library/react';
import fetch, { enableFetchMocks } from 'jest-fetch-mock';
import { createQueryWrapper } from '../../utils/testHelpers';
import useCreateActivationKey from '../useCreateActivationKey';
import { HttpError } from '../../utils/errors';
enableFetchMocks();
describe('useCreateActivationKey', () => {
  const keyParams = {
    name: 'A',
    description: 'description',
    role: 'role',
    serviceLevel: 'sla',
    usage: 'usage'
  };
  beforeEach(() => {
    fetch.resetMocks();
  });
  it('creates activation key', async () => {
    const response = { body: { id: 'id' } };
    fetch.mockResponseOnce(JSON.stringify(response));
    const { result } = renderHook(() => useCreateActivationKey(), {
      wrapper: createQueryWrapper()
    });
    await act(async () => {
      await expect(result.current.mutateAsync(keyParams)).resolves.toEqual(response);
    });
    expect(fetch).toHaveBeenCalledWith(
      '/api/rhsm/v2/activation_keys',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(keyParams)
      })
    );
  });
  it('creates activation key with a release version', async () => {
    fetch.mockResponseOnce(JSON.stringify({ body: { id: 'id' } }));
    const { result } = renderHook(() => useCreateActivationKey(), {
      wrapper: createQueryWrapper()
    });
    await act(async () => {
      await result.current.mutateAsync({
        ...keyParams,
        releaseVersion: '9.2'
      });
    });
    expect(fetch).toHaveBeenCalledWith(
      '/api/rhsm/v2/activation_keys',
      expect.objectContaining({
        body: JSON.stringify({
          ...keyParams,
          releaseVersion: '9.2'
        })
      })
    );
  });
  it('creates activation key with additional repositories', async () => {
    fetch.mockResponseOnce(JSON.stringify({ body: { id: 'id' } }));
    const { result } = renderHook(() => useCreateActivationKey(), {
      wrapper: createQueryWrapper()
    });
    await act(async () => {
      await result.current.mutateAsync({
        ...keyParams,
        additionalRepositories: ['repo-a', 'repo-b']
      });
    });
    expect(fetch).toHaveBeenCalledWith(
      '/api/rhsm/v2/activation_keys',
      expect.objectContaining({
        body: JSON.stringify({
          ...keyParams,
          additionalRepositories: [{ repositoryLabel: 'repo-a' }, { repositoryLabel: 'repo-b' }]
        })
      })
    );
  });
  it('handles errors when creating an activation key', async () => {
    fetch.mockResponseOnce('', {
      status: 500,
      statusText: 'Internal Server Error'
    });
    const { result } = renderHook(() => useCreateActivationKey(), {
      wrapper: createQueryWrapper()
    });
    await act(async () => {
      await expect(result.current.mutateAsync(keyParams)).rejects.toThrow(HttpError);
    });
  });
});
