import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import useSystemPurposeAttributes from '../useSystemPurposeAttributes';
import { HttpError } from '../../utils/errors';
import { type ReactNode, createElement } from 'react';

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

describe('useSystemPurposeAttributes', () => {
  const mockFetch = jest.fn();
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockReset();
    global.fetch = mockFetch;

    (useChrome as jest.Mock).mockReturnValue({
      auth: {
        getToken: jest.fn().mockResolvedValue('test-token')
      }
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('fetches system purpose attributes successfully', async () => {
    const attributes = {
      roles: ['Server'],
      usage: ['Production']
    };

    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        body: {
          systemPurposeAttributes: attributes
        }
      })
    });

    const { result } = renderHook(() => useSystemPurposeAttributes(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(attributes);
    });
  });

  it('returns an error when the request fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Server Error'
    });

    const { result } = renderHook(() => useSystemPurposeAttributes(), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
      expect(result.current.error).toBeInstanceOf(HttpError);
    });
  });
});
