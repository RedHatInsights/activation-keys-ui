import React from 'react';
import { render, screen } from '@testing-library/react';
import { useQueryClient } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import CreateActivationKeyWizardWithContext from '../CreateActivationKeyWizardWithContext';
import Authentication from '../../Components/Authentication';
import ActivationKeyWizard from '../../Components/Modals/ActivationKeyWizard';
jest.mock('../../Components/Authentication', () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock('../../Components/Modals/ActivationKeyWizard', () => ({
  __esModule: true,
  default: jest.fn()
}));
describe('CreateActivationKeyWizardWithContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (Authentication as jest.Mock).mockImplementation(({ children }) => <>{children}</>);
    (ActivationKeyWizard as jest.Mock).mockImplementation(() => <div>Activation Key Wizard</div>);
  });
  it('renders the wizard and forwards its props', () => {
    const handleModalToggle = jest.fn();
    render(
      <CreateActivationKeyWizardWithContext isOpen={true} handleModalToggle={handleModalToggle} />
    );
    expect(screen.getByText('Activation Key Wizard')).toBeInTheDocument();
    expect(Authentication).toHaveBeenCalled();
    expect((ActivationKeyWizard as jest.Mock).mock.calls[0][0]).toMatchObject({
      isOpen: true,
      handleModalToggle
    });
  });
  it('provides the query client configuration', () => {
    (ActivationKeyWizard as jest.Mock).mockImplementation(() => {
      const client = useQueryClient();
      const options = client.getDefaultOptions().queries;
      expect(options).toMatchObject({
        retry: 3,
        retryDelay: 10000,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        refetchOnMount: false
      });
      return <div>Activation Key Wizard</div>;
    });
    render(<CreateActivationKeyWizardWithContext isOpen={true} handleModalToggle={jest.fn()} />);
  });
});
