import React from 'react';
import ActivationKeyWizard from '../ActivationKeyWizard';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import useCreateActivationKey from '../../../hooks/useCreateActivationKey';
import useEusVersions from '../../../hooks/useEusVersions';
import useReleaseVersions from '../../../hooks/useReleaseVersions';
import useUpdateActivationKey from '../../../hooks/useUpdateActivationKey';
import useDeleteAdditionalRepositories from '../../../hooks/useDeleteAdditionalRepositories';
import useAddAdditionalRepositories from '../../../hooks/useAddAdditionalRepositories';
import useNotifications from '../../../hooks/useNotifications';
import useActivationKeys from '../../../hooks/useActivationKeys';
import useSystemPurposeAttributes from '../../../hooks/useSystemPurposeAttributes';
import type { ActivationKey } from '../../../hooks/types';

jest.mock('../../../hooks/useCreateActivationKey');
jest.mock('../../../hooks/useEusVersions');
jest.mock('../../../hooks/useReleaseVersions');
jest.mock('../../../hooks/useUpdateActivationKey');
jest.mock('../../../hooks/useDeleteAdditionalRepositories');
jest.mock('../../../hooks/useAddAdditionalRepositories');
jest.mock('../../../hooks/useNotifications');
jest.mock('../../../hooks/useActivationKeys');
jest.mock('../../../hooks/useSystemPurposeAttributes');

jest.mock('uuid', () => ({
  __esModule: true,
  ...jest.requireActual('uuid'),
  v4: jest.fn(() => '11111111-1111-1111-1111-111111111111')
}));

const mutate = jest.fn();
const updateMutate = jest.fn();
const deleteReposMutate = jest.fn();
const addReposMutate = jest.fn();
const addSuccessNotification = jest.fn();
const addErrorNotification = jest.fn();

const activationKey = {
  name: 'existing-key',
  description: 'Existing description',
  role: 'Server',
  serviceLevel: 'Premium',
  usage: 'Production',
  additionalRepositories: []
} as ActivationKey;

describe('Create Activation Key Wizard', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();

    queryClient = new QueryClient();

    (useCreateActivationKey as jest.Mock).mockReturnValue({
      mutate,
      error: false,
      isPending: false
    });

    (useEusVersions as jest.Mock).mockReturnValue({});

    (useReleaseVersions as jest.Mock).mockReturnValue({});

    (useUpdateActivationKey as jest.Mock).mockReturnValue({
      mutate: updateMutate,
      isPending: false
    });

    (useDeleteAdditionalRepositories as jest.Mock).mockReturnValue({
      mutate: deleteReposMutate,
      isPending: false
    });

    (useAddAdditionalRepositories as jest.Mock).mockReturnValue({
      mutate: addReposMutate,
      isPending: false
    });

    (useNotifications as jest.Mock).mockReturnValue({
      addSuccessNotification,
      addErrorNotification
    });

    (useActivationKeys as jest.Mock).mockReturnValue({
      data: []
    });

    (useSystemPurposeAttributes as jest.Mock).mockReturnValue({
      isLoading: true
    });
  });

  afterEach(() => {
    queryClient.clear();
  });

  const renderWizard = (props: Partial<React.ComponentProps<typeof ActivationKeyWizard>> = {}) => {
    return render(
      <QueryClientProvider client={queryClient}>
                
        <ActivationKeyWizard handleModalToggle={jest.fn()} isOpen={true} {...props} />
              
      </QueryClientProvider>
    );
  };

  const pages = [
    'Name key',
    'Select Workload',
    'System Purpose',
    'Review the following information and click Create to generate the activation key.',
    'Activation key created'
  ];

  pages.forEach((expectedText, index) => {
    it(`renders page ${index + 1} correctly`, () => {
      renderWizard();

      for (let i = 0; i < index; i++) {
        fireEvent.click(
          screen.getByRole('button', {
            name: i < 3 ? 'Next' : 'Create'
          })
        );
      }

      if (index === 2) {
        expect(screen.getByRole('button', { name: 'System purpose' })).toHaveAttribute(
          'aria-current',
          'step'
        );
      } else {
        expect(screen.getByText(expectedText)).toBeInTheDocument();
      }
    });
  });

  it("Doesn't confirm on close when nothing has been done", () => {
    const handleModalToggle = jest.fn();

    renderWizard({ handleModalToggle });

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(handleModalToggle).toHaveBeenCalledTimes(1);
  });

  it('Confirms on close once next has been clicked', () => {
    const handleModalToggle = jest.fn();

    renderWizard({ handleModalToggle });

    fireEvent.click(screen.getByText('Next'));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByText('All inputs will be discarded.')).toBeInTheDocument();

    expect(handleModalToggle).not.toHaveBeenCalled();
  });

  it('Saves data', () => {
    renderWizard();

    for (let i = 1; i < 5; i++) {
      const nextStepBtn = screen.getByText(i < 4 ? 'Next' : 'Create');
      fireEvent.click(nextStepBtn);
    }

    expect(screen.getByText('Activation key created')).toBeInTheDocument();

    expect(mutate).toHaveBeenCalledTimes(1);
  });

  it('returns to the wizard when Stay is clicked', () => {
    const handleModalToggle = jest.fn();

    renderWizard({ handleModalToggle });

    fireEvent.click(screen.getByText('Next'));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Stay' }));

    expect(screen.queryByText('All inputs will be discarded.')).not.toBeInTheDocument();

    expect(screen.getByText('Select Workload')).toBeInTheDocument();

    expect(handleModalToggle).not.toHaveBeenCalled();
  });

  it('closes the wizard when Exit is clicked', () => {
    const handleModalToggle = jest.fn();

    renderWizard({ handleModalToggle });

    fireEvent.click(screen.getByText('Next'));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.click(screen.getByRole('button', { name: 'Exit' }));

    expect(handleModalToggle).toHaveBeenCalledTimes(1);
  });

  it('disables Next when the name is invalid', () => {
    renderWizard();

    fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), {
      target: { value: 'invalid name!' }
    });

    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('disables Next when the name already exists', () => {
    (useActivationKeys as jest.Mock).mockReturnValue({
      data: [{ name: 'existing-key' }]
    });

    renderWizard();

    fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), {
      target: { value: 'existing-key' }
    });

    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('displays a success notification when creation succeeds', () => {
    renderWizard();

    for (let i = 1; i < 5; i++) {
      fireEvent.click(screen.getByText(i < 4 ? 'Next' : 'Create'));
    }

    expect(mutate).toHaveBeenCalledTimes(1);

    const [, callbacks] = mutate.mock.calls[0];

    act(() => {
      callbacks.onSuccess();
    });

    expect(addSuccessNotification).toHaveBeenCalledWith(
      'Activation key "11111111-1111-1111-1111-111111111111" created'
    );
  });

  it('displays an error notification when creation fails', () => {
    renderWizard();

    for (let i = 1; i < 5; i++) {
      fireEvent.click(screen.getByText(i < 4 ? 'Next' : 'Create'));
    }

    expect(mutate).toHaveBeenCalledTimes(1);

    const [, callbacks] = mutate.mock.calls[0];

    act(() => {
      callbacks.onError();
    });

    expect(addErrorNotification).toHaveBeenCalledWith('Something went wrong.');
  });

  it('renders the wizard in edit mode', () => {
    renderWizard({
      activationKey,
      isEditMode: true
    });

    expect(screen.getByText('Edit activation key')).toBeInTheDocument();

    expect(screen.getByRole('textbox', { name: 'Name' })).toBeDisabled();
  });

  it('updates an existing activation key', () => {
    renderWizard({
      activationKey,
      isEditMode: true
    });

    for (let i = 1; i < 5; i++) {
      fireEvent.click(screen.getByText(i < 4 ? 'Next' : 'Update'));
    }

    expect(updateMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'existing-key',
        description: 'Existing description'
      }),
      expect.any(Object)
    );

    const [, callbacks] = updateMutate.mock.calls[0];

    act(() => {
      callbacks.onSuccess();
    });

    expect(addSuccessNotification).toHaveBeenCalledWith(
      'Changes saved for activation key "existing-key"'
    );
  });

  it('handles an error when updating an activation key', () => {
    renderWizard({
      activationKey,
      isEditMode: true
    });

    for (let i = 1; i < 5; i++) {
      fireEvent.click(screen.getByText(i < 4 ? 'Next' : 'Update'));
    }

    expect(updateMutate).toHaveBeenCalledTimes(1);

    const [, callbacks] = updateMutate.mock.calls[0];

    act(() => {
      callbacks.onError();
    });

    expect(addErrorNotification).toHaveBeenCalledWith(
      'Error updating activation key existing-key.'
    );
  });

  it('removes existing additional repositories when necessary', () => {
    const keyWithRepositories = {
      ...activationKey,
      additionalRepositories: [{ repositoryLabel: 'label-a' }]
    } as ActivationKey;

    renderWizard({
      activationKey: keyWithRepositories,
      isEditMode: true
    });

    for (let i = 1; i < 5; i++) {
      fireEvent.click(screen.getByText(i < 4 ? 'Next' : 'Update'));
    }

    expect(deleteReposMutate).toHaveBeenCalledWith(
      {
        name: 'existing-key',
        payload: keyWithRepositories.additionalRepositories
      },
      expect.any(Object)
    );

    const [, callbacks] = deleteReposMutate.mock.calls[0];

    act(() => {
      callbacks.onSuccess();
    });

    expect(addReposMutate).not.toHaveBeenCalled();
  });

  it('handles an error when removing additional repositories', () => {
    const keyWithRepositories = {
      ...activationKey,
      additionalRepositories: [{ repositoryLabel: 'label-a' }]
    } as ActivationKey;

    renderWizard({
      activationKey: keyWithRepositories,
      isEditMode: true
    });

    for (let i = 1; i < 5; i++) {
      fireEvent.click(screen.getByText(i < 4 ? 'Next' : 'Update'));
    }

    expect(deleteReposMutate).toHaveBeenCalledTimes(1);

    const [, callbacks] = deleteReposMutate.mock.calls[0];

    act(() => {
      callbacks.onError();
    });

    expect(addErrorNotification).toHaveBeenCalledWith('Error updating additional repositories');
  });

  it('invalidates activation key queries when closing edit mode', () => {
    const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries');
    const handleModalToggle = jest.fn();

    renderWizard({
      activationKey,
      isEditMode: true,
      handleModalToggle
    });

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['activation_keys']
    });

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['activation_key_existing-key']
    });

    expect(handleModalToggle).toHaveBeenCalledTimes(1);
  });
});
