import { renderHook } from '@testing-library/react';
import { useQuery } from '@tanstack/react-query';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import useReleaseVersions from '../useReleaseVersions';

jest.mock('@tanstack/react-query');
jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: jest.fn()
}));

describe('useReleaseVersions', () => {
  const mockFetch = jest.fn();
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();

    global.fetch = mockFetch;

    (useChrome as jest.Mock).mockReturnValue({
      auth: {
        getToken: jest.fn().mockResolvedValue('test-token')
      }
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    mockFetch.mockReset();
  });

  it('fetches release versions successfully', async () => {
    const data = [{ name: 'RHEL' }];

    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({ body: data })
    });

    renderHook(() => useReleaseVersions('test-key'));

    const { queryKey, queryFn } = (useQuery as jest.Mock).mock.calls[0][0];

    expect(queryKey).toEqual(['activation_key_test-key']);
    await expect(queryFn()).resolves.toEqual(data);

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/rhsm/v2/products/RHEL/extended-update-support-versions',
      {
        headers: {
          Authorization: 'Bearer test-token'
        }
      }
    );
  });

  it('throws an error when the request fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error'
    });

    renderHook(() => useReleaseVersions('test-key'));

    const { queryFn } = (useQuery as jest.Mock).mock.calls[0][0];

    await expect(queryFn()).rejects.toMatchObject({
      message: 'Failed to fetch release versions: Internal Server Error',
      status: 500,
      statusText: 'Internal Server Error'
    });
  });
});
