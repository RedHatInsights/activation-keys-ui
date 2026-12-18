import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import DeleteAdditionalRepositoriesModal from '../DeleteAdditionalRepositoriesModal';
import useDeleteAdditionalRepositories from '../../../hooks/useDeleteAdditionalRepositories';
import useNotifications from '../../../hooks/useNotifications';
import '@testing-library/jest-dom';

jest.mock('../../../hooks/useDeleteAdditionalRepositories');
jest.mock('../../../hooks/useNotifications');

const mutate = jest.fn();
const addSuccessNotification = jest.fn();
const addErrorNotification = jest.fn();

describe('DeleteAdditionalRepositoriesModal', () => {
  const handleModalToggle = jest.fn();
  const name = 'test-key';
  const repositoryName = 'Test Repository';
  const repositoryLabel = 'test-repository';

  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();

    queryClient = new QueryClient();

    (useDeleteAdditionalRepositories as jest.Mock).mockReturnValue({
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
                
        <DeleteAdditionalRepositoriesModal
          isOpen={isOpen}
          handleModalToggle={handleModalToggle}
          name={name}
          repositoryNameToDelete={repositoryName}
          repositoryLabelToDelete={repositoryLabel}
        />
              
      </QueryClientProvider>
    );

  it('renders correctly', () => {
    renderModal();

    expect(screen.getByText('Remove repository?')).toBeInTheDocument();
    expect(screen.getByText(repositoryName)).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Remove repository' })).toBeEnabled();

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
  });

  it('closes when Cancel is clicked', () => {
    renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(handleModalToggle).toHaveBeenCalledTimes(1);
    expect(mutate).not.toHaveBeenCalled();
  });

  it('closes when the Close button is clicked', () => {
    renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(handleModalToggle).toHaveBeenCalledTimes(1);
    expect(mutate).not.toHaveBeenCalled();
  });

  it('removes the selected repository', () => {
    renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Remove repository' }));

    expect(mutate).toHaveBeenCalledWith(
      {
        name,
        payload: [
          {
            repositoryLabel,
            repositoryName
          }
        ]
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function)
      })
    );
  });

  it('handles successful repository removal', () => {
    const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries');

    renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Remove repository' }));

    const [variables, callbacks] = mutate.mock.calls[0];

    act(() => {
      callbacks.onSuccess(undefined, variables);
    });

    expect(addSuccessNotification).toHaveBeenCalledTimes(1);
    expect(invalidateQueries).toHaveBeenCalled();
    expect(handleModalToggle).toHaveBeenCalledTimes(1);
    expect(addErrorNotification).not.toHaveBeenCalled();
  });

  it('handles failed repository removal', () => {
    renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Remove repository' }));

    const [, callbacks] = mutate.mock.calls[0];

    act(() => {
      callbacks.onError(new Error('Request failed'));
    });

    expect(addErrorNotification).toHaveBeenCalledTimes(1);
    expect(handleModalToggle).toHaveBeenCalledTimes(1);
    expect(addSuccessNotification).not.toHaveBeenCalled();
  });

  it('disables actions while removing a repository', () => {
    (useDeleteAdditionalRepositories as jest.Mock).mockReturnValue({
      mutate,
      isPending: true
    });

    renderModal();

    expect(screen.getByRole('button', { name: /Removing repository/i })).toBeDisabled();

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();

    expect(mutate).not.toHaveBeenCalled();
  });

  it('does not display the modal when closed', () => {
    renderModal(false);

    expect(screen.queryByText('Remove repository?')).not.toBeInTheDocument();
  });
});
