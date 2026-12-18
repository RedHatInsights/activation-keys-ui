import { renderHook } from '@testing-library/react';
import { useMutation } from '@tanstack/react-query';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import useDeleteAdditionalRepositories from '../useDeleteAdditionalRepositories';
import { HttpError } from '../../utils/errors';

jest.mock('@tanstack/react-query');

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: jest.fn()
}));

describe('useDeleteAdditionalRepositories', () => {
  const mockFetch = jest.fn();
  const originalFetch = global.fetch;

  const data = {
    name: 'test-key',
    payload: [{ repositoryLabel: 'label-a' }]
  };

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

  it('deletes additional repositories successfully', async () => {
    mockFetch.mockResolvedValue({ ok: true });

    renderHook(() => useDeleteAdditionalRepositories());

    const { mutationFn } = (useMutation as jest.Mock).mock.calls[0][0];

    await expect(mutationFn(data)).resolves.toBeUndefined();

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/rhsm/v2/activation_keys/test-key/additional_repositories',
      {
        method: 'DELETE',
        headers: {
          Authorization: 'Bearer test-token',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data.payload)
      }
    );
  });

  it('throws an error when deletion fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Server Error'
    });

    renderHook(() => useDeleteAdditionalRepositories());

    const { mutationFn } = (useMutation as jest.Mock).mock.calls[0][0];

    await expect(mutationFn(data)).rejects.toBeInstanceOf(HttpError);
  });
});
