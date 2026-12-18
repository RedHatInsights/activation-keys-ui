import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { type ReactNode, createElement } from 'react';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import useAvailableRepositories, {
  usePrefetchAvailableRepositoriesNextPage
} from '../useAvailableRepositories';

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: jest.fn()
}));

const mockFetch = jest.fn();
const originalFetch = global.fetch;

describe('useAvailableRepositories', () => {
  let queryClient: QueryClient;

  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);

  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockReset();

    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false
        }
      }
    });

    global.fetch = mockFetch;

    (useChrome as jest.Mock).mockReturnValue({
      auth: {
        getToken: jest.fn().mockResolvedValue('test-token')
      }
    });
  });

  afterEach(() => {
    queryClient.clear();
    global.fetch = originalFetch;
  });

  it('fetches available repositories correctly', async () => {
    const data = { body: [{ repositoryName: 'Repo 1' }] };

    mockFetch.mockImplementation((url, options) => {
      const request = new URL(url, 'http://localhost');
      const params = request.searchParams;

      const matches =
        request.pathname === '/api/rhsm/v2/activation_keys/testKey/available_repositories' &&
        params.get('default') === 'Disabled' &&
        params.get('limit') === '10' &&
        params.get('offset') === '0' &&
        params.get('sort_by') === 'name' &&
        params.get('sort_direction') === 'asc' &&
        options?.headers?.Authorization === 'Bearer test-token';

      return Promise.resolve({
        ok: true,
        json: jest.fn().mockResolvedValue(matches ? data : { body: [] })
      });
    });

    const { result } = renderHook(
      () => useAvailableRepositories('testKey', 1, 10, {}, 'name', 'asc'),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(data);
    });
  });

  it('returns false when no key name is provided', async () => {
    const { result } = renderHook(() => useAvailableRepositories(undefined, 1, 10, {}, '', 'asc'), {
      wrapper
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toBe(false);
    });
  });

  it('returns an HttpError when the request fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Server Error'
    });

    const { result } = renderHook(() => useAvailableRepositories('testKey', 1, 10, {}, '', 'asc'), {
      wrapper
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
      expect(result.current.error).toMatchObject({
        status: 500,
        statusText: 'Server Error'
      });
    });
  });

  it('returns repositories for the correct pagination offset', async () => {
    const data = { body: [{ repositoryName: 'Page 3 Repo' }] };

    mockFetch.mockImplementation((url) => {
      const params = new URL(url, 'http://localhost').searchParams;

      return Promise.resolve({
        ok: true,
        json: jest
          .fn()
          .mockResolvedValue(
            params.get('offset') === '20' && params.get('sort_direction') === 'desc'
              ? data
              : { body: [] }
          )
      });
    });

    const { result } = renderHook(
      () => useAvailableRepositories('testKey', 3, 10, {}, 'name', 'desc'),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(data);
    });
  });

  it('expands RPM type filters correctly', async () => {
    const data = { body: [{ repositoryName: 'RPM Repo' }] };

    mockFetch.mockImplementation((url) => {
      const params = new URL(url, 'http://localhost').searchParams;

      return Promise.resolve({
        ok: true,
        json: jest
          .fn()
          .mockResolvedValue(
            params.get('rpm_type') === 'binary,binary_image,binary_iso,debug,source,source_iso'
              ? data
              : { body: [] }
          )
      });
    });

    const { result } = renderHook(
      () =>
        useAvailableRepositories(
          'testKey',
          1,
          10,
          { rpm_type: ['binary', 'debug', 'source'] },
          '',
          'asc'
        ),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(data);
    });
  });

  it('prefetches available repositories for the next page', async () => {
    const data = { body: [{ repositoryName: 'Page 2 Repo' }] };

    mockFetch.mockImplementation((url) => {
      const params = new URL(url, 'http://localhost').searchParams;

      return Promise.resolve({
        ok: true,
        json: jest.fn().mockResolvedValue(params.get('offset') === '10' ? data : { body: [] })
      });
    });

    const { result } = renderHook(() => usePrefetchAvailableRepositoriesNextPage(), { wrapper });

    await result.current(queryClient, 'testKey', 2, 10, {}, 'name', 'asc');

    await waitFor(() => {
      expect(
        queryClient.getQueryData([
          'activation_key_testKey_available_repositories',
          2,
          10,
          {},
          'name',
          'asc'
        ])
      ).toEqual(data);
    });
  });

  it('handles an unsupported RPM type', async () => {
    const data = { body: [{ repositoryName: 'Repo 1' }] };

    mockFetch.mockImplementation((url) => {
      const params = new URL(url, 'http://localhost').searchParams;

      return Promise.resolve({
        ok: true,
        json: jest.fn().mockResolvedValue(params.get('rpm_type') === '' ? data : { body: [] })
      });
    });

    const { result } = renderHook(
      () => useAvailableRepositories('testKey', 1, 10, { rpm_type: ['unsupported'] }, '', 'asc'),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(data);
    });
  });

  it('handles regular repository filters', async () => {
    const data = { body: [{ repositoryName: 'RHEL' }] };

    mockFetch.mockImplementation((url) => {
      const params = new URL(url, 'http://localhost').searchParams;

      const matches =
        params.get('repo_name') === 'RHEL' &&
        params.get('repo_label') === 'rhel-9' &&
        params.get('architecture') === 'x86_64';

      return Promise.resolve({
        ok: true,
        json: jest.fn().mockResolvedValue(matches ? data : { body: [] })
      });
    });

    const { result } = renderHook(
      () =>
        useAvailableRepositories(
          'testKey',
          1,
          10,
          {
            repo_name: 'RHEL',
            repo_label: 'rhel-9',
            architecture: ['x86_64']
          },
          '',
          'asc'
        ),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(data);
    });
  });

  it('handles an undefined Chrome context', async () => {
    (useChrome as jest.Mock).mockReturnValue(undefined);

    const data = { body: [{ repositoryName: 'Repo 1' }] };

    mockFetch.mockImplementation((_url, options) =>
      Promise.resolve({
        ok: true,
        json: jest
          .fn()
          .mockResolvedValue(
            options?.headers?.Authorization === 'Bearer undefined' ? data : { body: [] }
          )
      })
    );

    const { result } = renderHook(() => useAvailableRepositories('testKey', 1, 10, {}, '', 'asc'), {
      wrapper
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data).toEqual(data);
    });
  });

  it('handles prefetch when authentication is unavailable', async () => {
    (useChrome as jest.Mock).mockReturnValue({});

    const data = { body: [{ repositoryName: 'Page 2 Repo' }] };

    mockFetch.mockImplementation((_url, options) =>
      Promise.resolve({
        ok: true,
        json: jest
          .fn()
          .mockResolvedValue(
            options?.headers?.Authorization === 'Bearer undefined' ? data : { body: [] }
          )
      })
    );

    const { result } = renderHook(() => usePrefetchAvailableRepositoriesNextPage(), { wrapper });

    await result.current(queryClient, 'testKey', 2, 10, {}, '', 'asc');

    await waitFor(() => {
      expect(
        queryClient.getQueryData([
          'activation_key_testKey_available_repositories',
          2,
          10,
          {},
          '',
          'asc'
        ])
      ).toEqual(data);
    });
  });
});
