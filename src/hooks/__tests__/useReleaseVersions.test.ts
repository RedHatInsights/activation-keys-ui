import { renderHook, waitFor } from '@testing-library/react';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import useReleaseVersions from '../useReleaseVersions';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { ReactNode, createElement } from 'react';
import { HttpError } from '@redhat-cloud-services/frontend-components-utilities/interceptors';

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: jest.fn()
}));

const wrapper = ({ children }: { children: ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false
      }
    }
  });

  return createElement(QueryClientProvider, { client: queryClient }, children);
};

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

    const { result } = renderHook(() => useReleaseVersions('test-key'), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(data);
    });
  });

  it('throws an error when the request fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error'
    });

    const { result } = renderHook(() => useReleaseVersions('test-key'), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
      expect(result.current.error?.constructor.name).toBe('HttpError');
    });
  });
});
