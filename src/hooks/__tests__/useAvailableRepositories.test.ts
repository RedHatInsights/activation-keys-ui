import { QueryClient, useQuery } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import useAvailableRepositories, {
  usePrefetchAvailableRepositoriesNextPage
} from '../useAvailableRepositories';
import { HttpError } from '../../utils/errors';

jest.mock('@tanstack/react-query');

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: jest.fn()
}));

const mockUseQuery = useQuery as jest.Mock;
const mockFetch = jest.fn();
const originalFetch = global.fetch;

describe('useAvailableRepositories', () => {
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

  it('fetches available repositories correctly', async () => {
    const data = { body: [{ repositoryName: 'Repo 1' }] };

    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue(data)
    });

    renderHook(() => useAvailableRepositories('testKey', 1, 10, {}, 'name', 'asc'));

    const { queryKey, queryFn } = mockUseQuery.mock.calls[0][0];

    expect(queryKey).toEqual([
      'activation_key_testKey_available_repositories',
      1,
      10,
      {},
      'name',
      'asc'
    ]);

    await expect(queryFn()).resolves.toEqual(data);

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/rhsm/v2/activation_keys/testKey/available_repositories?default=Disabled&limit=10&offset=0&&sort_by=name&sort_direction=asc',
      {
        headers: { Authorization: 'Bearer test-token' }
      }
    );
  });

  it('returns false when no key name is provided', async () => {
    renderHook(() => useAvailableRepositories(undefined, 1, 10, {}, '', 'asc'));

    const { queryFn } = mockUseQuery.mock.calls[0][0];

    await expect(queryFn()).resolves.toBe(false);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('throws an HttpError when the request fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Server Error'
    });

    renderHook(() => useAvailableRepositories('testKey', 1, 10, {}, '', 'asc'));

    const { queryFn } = mockUseQuery.mock.calls[0][0];

    await expect(queryFn()).rejects.toBeInstanceOf(HttpError);
  });

  it('calculates the correct pagination offset', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({})
    });

    renderHook(() => useAvailableRepositories('testKey', 3, 10, {}, 'name', 'desc'));

    const { queryFn } = mockUseQuery.mock.calls[0][0];

    await queryFn();

    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('offset=20'), expect.anything());

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('sort_direction=desc'),
      expect.anything()
    );
  });

  it('expands RPM type filters correctly', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({})
    });

    renderHook(() =>
      useAvailableRepositories(
        'testKey',
        1,
        10,
        { rpm_type: ['binary', 'debug', 'source'] },
        '',
        'asc'
      )
    );

    const { queryFn } = mockUseQuery.mock.calls[0][0];

    await queryFn();

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('rpm_type=binary,binary_image,binary_iso,debug,source,source_iso'),
      expect.anything()
    );
  });

  it('prefetches available repositories for the next page', async () => {
    const prefetchQuery = jest.fn();

    const queryClient = {
      prefetchQuery
    } as unknown as QueryClient;

    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({})
    });

    const { result } = renderHook(() => usePrefetchAvailableRepositoriesNextPage());

    await result.current(queryClient, 'testKey', 2, 10, {}, 'name', 'asc');

    expect(prefetchQuery).toHaveBeenCalledTimes(1);

    const { queryKey, queryFn } = prefetchQuery.mock.calls[0][0];

    expect(queryKey).toEqual([
      'activation_key_testKey_available_repositories',
      2,
      10,
      {},
      'name',
      'asc'
    ]);

    await queryFn();

    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('offset=10'), expect.anything());
  });
  it('handles an unsupported RPM type', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({})
    });

    renderHook(() =>
      useAvailableRepositories('testKey', 1, 10, { rpm_type: ['unsupported'] }, '', 'asc')
    );

    const { queryFn } = mockUseQuery.mock.calls[0][0];

    await queryFn();

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('rpm_type=&'),
      expect.anything()
    );
  });
  it('handles regular repository filters', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({})
    });

    renderHook(() =>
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
      )
    );

    const { queryFn } = mockUseQuery.mock.calls[0][0];

    await queryFn();

    const url = mockFetch.mock.calls[0][0];

    expect(url).toContain('repo_name=RHEL');
    expect(url).toContain('repo_label=rhel-9');
    expect(url).toContain('architecture=x86_64');
  });

  it('handles an undefined Chrome context', async () => {
    (useChrome as jest.Mock).mockReturnValue(undefined);

    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({})
    });

    renderHook(() => useAvailableRepositories('testKey', 1, 10, {}, '', 'asc'));

    const { queryFn } = mockUseQuery.mock.calls[0][0];

    await queryFn();

    expect(mockFetch).toHaveBeenCalledWith(expect.any(String), {
      headers: { Authorization: 'Bearer undefined' }
    });
  });
  it('handles prefetch when authentication is unavailable', async () => {
    (useChrome as jest.Mock).mockReturnValue({});

    const prefetchQuery = jest.fn();

    const queryClient = {
      prefetchQuery
    } as unknown as QueryClient;

    mockFetch.mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({})
    });

    const { result } = renderHook(() => usePrefetchAvailableRepositoriesNextPage());

    await result.current(queryClient, 'testKey', 2, 10, {}, '', 'asc');

    const { queryFn } = prefetchQuery.mock.calls[0][0];

    await queryFn();

    expect(mockFetch).toHaveBeenCalledWith(expect.any(String), {
      headers: { Authorization: 'Bearer undefined' }
    });
  });
});
