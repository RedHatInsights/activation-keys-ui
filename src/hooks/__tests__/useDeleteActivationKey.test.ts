import { renderHook } from '@testing-library/react';
import { useMutation } from '@tanstack/react-query';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import useDeleteActivationKey from '../useDeleteActivationKey';
import { HttpError } from '../../utils/errors';
jest.mock('@tanstack/react-query');
jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: jest.fn()
}));
describe('useDeleteActivationKey', () => {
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
  it('deletes an activation key successfully', async () => {
    mockFetch.mockResolvedValue({ ok: true });
    renderHook(() => useDeleteActivationKey());
    const { mutationFn } = (useMutation as jest.Mock).mock.calls[0][0];
    await expect(mutationFn('test-key')).resolves.toBeUndefined();
    // eslint-disable-next-line prettier/prettier
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/rhsm/v2/activation_keys/test-key',
      {
      method: 'DELETE',
      headers: {
        Authorization: 'Bearer test-token',
        'Content-Type': 'application/json'
      }
    });
  });
  it('throws an error when deletion fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found'
    });
    renderHook(() => useDeleteActivationKey());
    const { mutationFn } = (useMutation as jest.Mock).mock.calls[0][0];
    await expect(mutationFn('test-key')).rejects.toBeInstanceOf(HttpError);
  });
});
