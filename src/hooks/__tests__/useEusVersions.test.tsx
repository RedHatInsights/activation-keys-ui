import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, createElement } from 'react';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import useEusVersions from '../useEusVersions';

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: jest.fn()
}));

const wrapper = ({ children }: { children: ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retryDelay: 0
      }
    }
  });

  return createElement(QueryClientProvider, { client: queryClient }, children);
};

const mockFetch = jest.fn();
const originalFetch = global.fetch;

describe('useEusVersions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockReset();

    global.fetch = mockFetch;

    (useChrome as jest.Mock).mockReturnValue({
      auth: {
        getToken: jest.fn().mockResolvedValue('TOKEN')
      }
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('fetches EUS versions successfully', async () => {
    const data = [
      {
        name: 'RHEL',
        configurations: [
          {
            version: '9.2',
            repositories: ['repo-1']
          }
        ]
      }
    ];

    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        body: data
      })
    });

    const { result } = renderHook(() => useEusVersions(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(data);
    });
  });

  it('returns an HttpError when the request fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error'
    });

    const { result } = renderHook(() => useEusVersions(), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
      expect(result.current.error).toMatchObject({
        message: 'Failed to fetch EUS versions: Internal Server Error',
        status: 500,
        statusText: 'Internal Server Error'
      });
    });
  });

  it('retries when the failure count is below the limit', async () => {
    const data = [{ name: 'RHEL', configurations: [] }];

    mockFetch
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Server Error'
      })
      .mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockResolvedValue({
          body: data
        })
      });

    const { result } = renderHook(() => useEusVersions(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(data);
    });
  });

  it('does not retry a 400 error', async () => {
    mockFetch.mockRejectedValue('400');

    const { result } = renderHook(() => useEusVersions(), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
      expect(result.current.failureCount).toBe(1);
    });
  });

  it('does not retry when the failure limit is reached', async () => {
    mockFetch.mockRejectedValue(new Error('Server error'));

    const { result } = renderHook(() => useEusVersions(), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
      expect(result.current.failureCount).toBe(4);
    });
  });
});
