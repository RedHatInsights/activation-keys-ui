import { act, renderHook, waitFor } from '@testing-library/react';
import fetch, { enableFetchMocks } from 'jest-fetch-mock';
import { createQueryWrapper } from '../../utils/testHelpers';
import useAddAdditionalRepositories from '../useAddAdditionalRepositories';

enableFetchMocks();

describe('useAddAdditionalRepositories', () => {
  beforeEach(() => {
    fetch.resetMocks();
  });

  const keyParams = {
    selectedRepositories: [
      {
        repositoryLabel: 'repository-A',
        repositoryName: 'repository A'
      }
    ],
    keyName: 'A'
  };

  it('adds additional repository to activationKey', async () => {
    fetch.mockResponseOnce(
      JSON.stringify({
        body: [{ repositoryLabel: 'repository-A' }]
      })
    );

    const { result } = renderHook(() => useAddAdditionalRepositories(), {
      wrapper: createQueryWrapper()
    });

    await act(async () => {
      result.current.mutate(keyParams);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(fetch).toHaveBeenCalled();
  });

  it('handles a missing activation key name', async () => {
    const { result } = renderHook(() => useAddAdditionalRepositories(), {
      wrapper: createQueryWrapper()
    });

    await act(async () => {
      result.current.mutate({
        ...keyParams,
        keyName: ''
      });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error?.message).toContain('Activation Key name must be provided');

    expect(fetch).not.toHaveBeenCalled();
  });

  it('handles an unsuccessful repository request', async () => {
    fetch.mockResponseOnce('', {
      status: 500,
      statusText: 'Internal Server Error'
    });

    const { result } = renderHook(() => useAddAdditionalRepositories(), {
      wrapper: createQueryWrapper()
    });

    await act(async () => {
      result.current.mutate(keyParams);
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toMatchObject({
      status: 500,
      statusText: 'Internal Server Error',
      message: 'Failed to add additional repositories: Internal Server Error'
    });
  });
});
