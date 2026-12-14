import { useQuery } from '@tanstack/react-query';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import useEusVersions from '../useEusVersions';
import { HttpError } from '../../utils/errors';

jest.mock('@tanstack/react-query');

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: jest.fn()
}));

const mockUseQuery = useQuery as jest.Mock;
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

    mockUseQuery.mockReturnValue({});
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('uses the correct query key', () => {
    useEusVersions();

    expect(mockUseQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: ['eus_versions'],
        queryFn: expect.any(Function),
        retry: expect.any(Function)
      })
    );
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

    useEusVersions();

    const { queryFn } = mockUseQuery.mock.calls[0][0];

    await expect(queryFn()).resolves.toEqual(data);

    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/api/rhsm/v2/products/RHEL/'), {
      headers: {
        Authorization: 'Bearer TOKEN'
      }
    });
  });

  it('throws an HttpError when the request fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error'
    });

    useEusVersions();

    const { queryFn } = mockUseQuery.mock.calls[0][0];

    await expect(queryFn()).rejects.toMatchObject({
      message: 'Failed to fetch EUS versions: Internal Server Error',
      status: 500,
      statusText: 'Internal Server Error'
    });
  });

  it('retries when the failure count is below the limit', () => {
    useEusVersions();

    const { retry } = mockUseQuery.mock.calls[0][0];

    expect(retry(0, new HttpError('Server error', 500, 'Server error'))).toBe(true);
  });

  it('does not retry a 400 error', () => {
    useEusVersions();

    const { retry } = mockUseQuery.mock.calls[0][0];

    expect(retry(0, '400')).toBe(false);
  });

  it('does not retry when the failure limit is reached', () => {
    useEusVersions();

    const { retry } = mockUseQuery.mock.calls[0][0];

    expect(retry(3, new Error('Server error'))).toBe(false);
  });
});
