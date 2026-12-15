import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import SetSystemPurposePage, { type SetSystemPurposePageProps } from '../SetSystemPurposePage';

describe('SetSystemPurposePage', () => {
  const props: SetSystemPurposePageProps = {
    role: '',
    sla: '',
    usage: '',
    setRole: jest.fn(),
    setSla: jest.fn(),
    setUsage: jest.fn(),
    isLoading: false,
    isError: false,
    data: {
      roles: ['Server', 'Workstation'],
      serviceLevel: ['Premium', 'Standard'],
      usage: ['Production', 'Development']
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the system purpose fields', () => {
    render(<SetSystemPurposePage {...props} />);

    expect(screen.getByText('Select system purpose')).toBeInTheDocument();

    expect(screen.getByLabelText('Role')).toBeInTheDocument();

    expect(screen.getByLabelText('Service level agreement (SLA)')).toBeInTheDocument();

    expect(screen.getByLabelText('Usage')).toBeInTheDocument();
  });

  it('renders a loading state', () => {
    render(<SetSystemPurposePage {...props} isLoading={true} />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.queryByLabelText('Role')).not.toBeInTheDocument();
  });

  it('renders an error message', () => {
    render(<SetSystemPurposePage {...props} isError={true} />);

    expect(screen.getByText('Unable to load system purpose attributes')).toBeInTheDocument();
  });

  it('renders the edit mode title', () => {
    render(<SetSystemPurposePage {...props} isEditMode={true} />);

    expect(screen.getByText('Edit system purpose')).toBeInTheDocument();
  });

  it('updates the selected role', () => {
    render(<SetSystemPurposePage {...props} />);

    fireEvent.change(screen.getByLabelText('Role'), {
      target: { value: 'Server' }
    });

    expect(props.setRole).toHaveBeenCalledWith('Server');
  });

  it('updates the selected service level', () => {
    render(<SetSystemPurposePage {...props} />);

    fireEvent.change(screen.getByLabelText('Service level agreement (SLA)'), {
      target: { value: 'Premium' }
    });

    expect(props.setSla).toHaveBeenCalledWith('Premium');
  });

  it('updates the selected usage', () => {
    render(<SetSystemPurposePage {...props} />);

    fireEvent.change(screen.getByLabelText('Usage'), {
      target: { value: 'Production' }
    });

    expect(props.setUsage).toHaveBeenCalledWith('Production');
  });

  it('initializes empty values without an activation key', () => {
    render(<SetSystemPurposePage {...props} />);

    expect(props.setRole).toHaveBeenCalledWith('');
    expect(props.setSla).toHaveBeenCalledWith('');
    expect(props.setUsage).toHaveBeenCalledWith('');
  });

  it('initializes values from an existing activation key', () => {
    render(
      <SetSystemPurposePage
        {...props}
        activationKey={
          {
            role: 'Server',
            serviceLevel: 'Premium',
            usage: 'Production'
          } as SetSystemPurposePageProps['activationKey']
        }
      />
    );

    expect(props.setRole).toHaveBeenCalledWith('Server');
    expect(props.setSla).toHaveBeenCalledWith('Premium');
    expect(props.setUsage).toHaveBeenCalledWith('Production');
  });
});
