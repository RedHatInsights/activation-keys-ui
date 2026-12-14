import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import DeleteActivationKeyConfirmationModal from '../DeleteActivationKeyConfirmationModal';
import useDeleteActivationKey from '../../../hooks/useDeleteActivationKey';
import useNotifications from '../../../hooks/useNotifications';
import '@testing-library/jest-dom';
jest.mock('../../../hooks/useDeleteActivationKey');
jest.mock('../../../hooks/useNotifications');
const mutate = jest.fn();
const addSuccessNotification = jest.fn();
const addErrorNotification = jest.fn();
describe('Delete Activation Key Confirmation Modal', () => {
  const activationKeyName = 'Test Modal';
  const handleModalToggle = jest.fn();
  let queryClient: QueryClient;
  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = new QueryClient();
    (useDeleteActivationKey as jest.Mock).mockReturnValue({
      mutate,
      isPending: false
    });
    (useNotifications as jest.Mock).mockReturnValue({
      addSuccessNotification,
      addErrorNotification
    });
  });
  afterEach(() => {
    queryClient.clear();
  });
  const renderModal = (isOpen = true) =>
    render(
      <QueryClientProvider client={queryClient}>
        <DeleteActivationKeyConfirmationModal
          handleModalToggle={handleModalToggle}
          isOpen={isOpen}
          name={activationKeyName}
        />
      </QueryClientProvider>
    );
  it('renders correctly', () => {
    renderModal();
    expect(screen.getByText(activationKeyName)).toBeInTheDocument();
    expect(screen.getByText('Delete activation key?')).toBeInTheDocument();
  });
  it('closes when Cancel is clicked', () => {
    renderModal();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(handleModalToggle).toHaveBeenCalledWith(activationKeyName, false);
    expect(mutate).not.toHaveBeenCalled();
  });
  it('closes when the Close button is clicked', () => {
    renderModal();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(handleModalToggle).toHaveBeenCalledWith(activationKeyName, false);
  });
  it('deletes the activation key when Delete is clicked', () => {
    renderModal();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(mutate).toHaveBeenCalledWith(
      activationKeyName,
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function)
      })
    );
  });
  it('handles successful deletion', () => {
    queryClient.setQueryData(
      ['activation_keys'],
      [{ name: activationKeyName }, { name: 'another-key' }]
    );
    renderModal();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const [, callbacks] = mutate.mock.calls[0];
    act(() => {
      callbacks.onSuccess(undefined, activationKeyName);
    });
    expect(addSuccessNotification).toHaveBeenCalledTimes(1);
    expect(handleModalToggle).toHaveBeenCalledWith(activationKeyName, true);
    expect(queryClient.getQueryData(['activation_keys'])).toEqual([{ name: 'another-key' }]);
  });
  it('handles failed deletion', () => {
    renderModal();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const [, callbacks] = mutate.mock.calls[0];
    act(() => {
      callbacks.onError();
    });
    expect(addErrorNotification).toHaveBeenCalledTimes(1);
    expect(handleModalToggle).toHaveBeenCalledWith(activationKeyName, false);
    expect(addSuccessNotification).not.toHaveBeenCalled();
  });
  it('displays the loading state while deleting', () => {
    (useDeleteActivationKey as jest.Mock).mockReturnValue({
      mutate,
      isPending: true
    });
    renderModal();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.queryByText(activationKeyName)).not.toBeInTheDocument();
  });
  it('does not display the modal when closed', () => {
    renderModal(false);
    expect(screen.queryByText('Delete activation key?')).not.toBeInTheDocument();
  });
});
