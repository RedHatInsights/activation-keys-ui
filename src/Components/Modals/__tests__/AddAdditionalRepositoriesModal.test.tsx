import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AddAdditionalRepositoriesModal from '../AddAdditionalRepositoriesModal';
import useAddAdditionalRepositories from '../../../hooks/useAddAdditionalRepositories';
import useNotifications from '../../../hooks/useNotifications';

jest.mock('../../../hooks/useAddAdditionalRepositories');
jest.mock('../../../hooks/useNotifications');

jest.mock('../../AddAdditionalRepositoriesTable', () => ({
  __esModule: true,
  default: ({
    setSelectedRepositories
  }: {
    setSelectedRepositories: (
      repositories: { repositoryLabel: string; repositoryName: string }[]
    ) => void;
  }) => (
    <button
      onClick={() =>
        setSelectedRepositories([
          {
            repositoryLabel: 'repo-1',
            repositoryName: 'Repository 1'
          }
        ])
      }
    >
            Select repository     
    </button>
  )
}));

describe('Add Additional Repositories Modal', () => {
  const mutate = jest.fn();
  const handleModalToggle = jest.fn();
  const addSuccessNotification = jest.fn();
  const addErrorNotification = jest.fn();

  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();

    queryClient = new QueryClient();

    (useAddAdditionalRepositories as jest.Mock).mockReturnValue({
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

  const renderModal = (error = false) =>
    render(
      <QueryClientProvider client={queryClient}>
                
        <AddAdditionalRepositoriesModal
          keyName="test-key"
          handleModalToggle={handleModalToggle}
          isOpen={true}
          isLoading={false}
          error={error}
        />
              
      </QueryClientProvider>
    );

  const selectRepository = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Select repository' }));
  };

  const saveChanges = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  };

  it('renders correctly', () => {
    renderModal();

    expect(screen.getByText('Add repositories')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
  });

  it('enables saving when a repository is selected', () => {
    renderModal();

    selectRepository();

    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeEnabled();
  });

  it('submits the selected repositories', () => {
    renderModal();

    selectRepository();
    saveChanges();

    expect(mutate).toHaveBeenCalledWith(
      {
        keyName: 'test-key',
        selectedRepositories: [
          {
            repositoryLabel: 'repo-1',
            repositoryName: 'Repository 1'
          }
        ]
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function)
      })
    );
  });

  it('handles successful submission', () => {
    const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries');

    renderModal();

    selectRepository();
    saveChanges();

    act(() => {
      mutate.mock.calls[0][1].onSuccess();
    });

    expect(addSuccessNotification).toHaveBeenCalledWith(
      "Repositories have been added for 'test-key'"
    );

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['activation_key_test-key']
    });

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['activation_key_test-key_available_repositories']
    });

    expect(handleModalToggle).toHaveBeenCalledTimes(1);
  });

  it('handles failed submission', () => {
    renderModal();

    selectRepository();
    saveChanges();

    act(() => {
      mutate.mock.calls[0][1].onError();
    });

    expect(addErrorNotification).toHaveBeenCalledWith('Something went wrong', {
      description: 'Your repositories could not be added. Please try again.'
    });

    expect(handleModalToggle).not.toHaveBeenCalled();
  });

  it('closes the modal when Cancel is clicked', () => {
    renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(handleModalToggle).toHaveBeenCalledTimes(1);
  });

  it('clears selected repositories when canceled', () => {
    renderModal();

    selectRepository();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
  });

  it('closes the modal using the close button', () => {
    renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(handleModalToggle).toHaveBeenCalledTimes(1);
  });

  it('disables actions while submitting', () => {
    (useAddAdditionalRepositories as jest.Mock).mockReturnValue({
      mutate,
      isPending: true
    });

    renderModal();

    expect(screen.getByRole('button', { name: /Saving Changes/i })).toBeDisabled();

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  });

  it('does not render the close button when an error exists', () => {
    renderModal(true);

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });
});
