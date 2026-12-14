import { renderHook } from '@testing-library/react';
import { useQuery } from '@tanstack/react-query';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import useSystemPurposeAttributes from '../useSystemPurposeAttributes';
import { HttpError } from '../../utils/errors';

jest.mock('@tanstack/react-query');

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: jest.fn()
}));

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

    renderHook(() => useSystemPurposeAttributes());

    const { queryKey, queryFn } = (useQuery as jest.Mock).mock.calls[0][0];

    expect(queryKey).toEqual(['organization_system_purpose_attributes']);

    await expect(queryFn()).resolves.toEqual(attributes);

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/rhsm/v2/organization?include=system_purpose_attributes',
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
      statusText: 'Server Error'
    });

    renderHook(() => useSystemPurposeAttributes());

    const { queryFn } = (useQuery as jest.Mock).mock.calls[0][0];

    await expect(queryFn()).rejects.toBeInstanceOf(HttpError);
  });
});
