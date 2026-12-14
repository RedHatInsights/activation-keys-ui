import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useNavigate, useParams } from 'react-router-dom';
import EditAndDeleteDropdown from '../EditAndDeleteDropdown';
import type { ActivationKey } from '../../../hooks/types';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
  useParams: jest.fn()
}));

jest.mock('../../Modals/ActivationKeyWizard', () => ({
  __esModule: true,
  default: ({
    isOpen,
    isEditMode,
    handleModalToggle
  }: {
    isOpen: boolean;
    isEditMode: boolean;
    handleModalToggle: () => void;
  }) =>
    isOpen ? (
      <div>
                <span>{isEditMode ? 'Edit Wizard' : 'Create Wizard'}</span>
                <button onClick={handleModalToggle}>          Close Wizard         </button>
              
      </div>
    ) : null
}));

jest.mock('../../Modals/DeleteActivationKeyConfirmationModal', () => ({
  __esModule: true,
  default: ({
    isOpen,
    name,
    handleModalToggle
  }: {
    isOpen: boolean;
    name: string;
    handleModalToggle: (name: string, deleted: boolean) => void;
  }) =>
    isOpen ? (
      <div>
                <span>Delete Modal</span>
                <span>{name}</span>
                
        <button onClick={() => handleModalToggle(name, false)}>
                    Cancel Delete         
        </button>
                
        <button onClick={() => handleModalToggle(name, true)}>
                    Confirm Delete         
        </button>
              
      </div>
    ) : null
}));

describe('EditAndDeleteDropdown', () => {
  const navigate = jest.fn();
  const onClick = jest.fn();

  const activationKey = {
    name: 'test-key',
    description: 'Test activation key',
    additionalRepositories: []
  } as ActivationKey;

  beforeEach(() => {
    jest.clearAllMocks();

    (useNavigate as jest.Mock).mockReturnValue(navigate);

    (useParams as jest.Mock).mockReturnValue({
      id: 'test-key'
    });
  });

  const renderDropdown = () =>
    render(<EditAndDeleteDropdown activationKey={activationKey} onClick={onClick} />);

  const openDropdown = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
  };

  it('renders the Actions button', () => {
    renderDropdown();

    expect(screen.getByRole('button', { name: 'Actions' })).toBeInTheDocument();

    expect(screen.queryByText('Edit')).not.toBeInTheDocument();
    expect(screen.queryByText('Delete')).not.toBeInTheDocument();
  });

  it('opens the dropdown', () => {
    renderDropdown();

    openDropdown();

    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('closes the dropdown when toggled again', () => {
    renderDropdown();

    openDropdown();
    openDropdown();

    expect(screen.queryByText('Edit')).not.toBeInTheDocument();
    expect(screen.queryByText('Delete')).not.toBeInTheDocument();
  });

  it('opens the edit activation key wizard', () => {
    renderDropdown();

    openDropdown();

    fireEvent.click(screen.getByText('Edit'));

    expect(screen.getByText('Edit Wizard')).toBeInTheDocument();

    expect(screen.queryByText('Edit')).not.toBeInTheDocument();
  });

  it('closes the edit activation key wizard', () => {
    renderDropdown();

    openDropdown();
    fireEvent.click(screen.getByText('Edit'));

    fireEvent.click(screen.getByRole('button', { name: 'Close Wizard' }));

    expect(screen.queryByText('Edit Wizard')).not.toBeInTheDocument();
  });

  it('opens the delete confirmation modal', () => {
    renderDropdown();

    openDropdown();
    fireEvent.click(screen.getByText('Delete'));

    expect(screen.getByText('Delete Modal')).toBeInTheDocument();
    expect(screen.getByText('test-key')).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('closes the delete modal without navigating when cancelled', () => {
    renderDropdown();

    openDropdown();
    fireEvent.click(screen.getByText('Delete'));

    fireEvent.click(screen.getByRole('button', { name: 'Cancel Delete' }));

    expect(screen.queryByText('Delete Modal')).not.toBeInTheDocument();

    expect(navigate).not.toHaveBeenCalled();
  });

  it('navigates back after successful deletion', () => {
    renderDropdown();

    openDropdown();
    fireEvent.click(screen.getByText('Delete'));

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Delete' }));

    expect(navigate).toHaveBeenCalledWith('..');

    expect(screen.queryByText('Delete Modal')).not.toBeInTheDocument();
  });

  it('opens the wizard without edit mode when no activation key is provided', () => {
    render(<EditAndDeleteDropdown onClick={onClick} />);

    openDropdown();
    fireEvent.click(screen.getByText('Edit'));

    expect(screen.getByText('Create Wizard')).toBeInTheDocument();
  });

  it('opens the delete modal without an activation key prop', () => {
    render(<EditAndDeleteDropdown onClick={onClick} />);

    openDropdown();
    fireEvent.click(screen.getByText('Delete'));

    expect(screen.getByText('Delete Modal')).toBeInTheDocument();
  });
});
