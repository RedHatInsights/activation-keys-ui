import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ReviewActivationKeyPage, {
  type ReviewActivationKeyPageProps
} from '../ReviewActivationKeyPage';
import type { ActivationKey } from '../../../hooks/types';

jest.mock('../../LoadingState/Loading', () => ({
  __esModule: true,
  default: () => <div>Loading</div>
}));

describe('ReviewActivationKeyPage', () => {
  const defaultProps: ReviewActivationKeyPageProps = {
    mode: false,
    name: 'test-key',
    description: 'Test description',
    workload: 'Latest release',
    role: 'Server',
    sla: 'Premium',
    usage: 'Production',
    isLoading: false
  };

  const activationKey = {
    name: 'original-key',
    description: 'Original description',
    role: 'Workstation',
    serviceLevel: 'Standard',
    usage: 'Development',
    releaseProduct: 'RHEL 8',
    releaseVersion: '8.8'
  } as ActivationKey;

  it('renders the create mode review page', () => {
    render(<ReviewActivationKeyPage {...defaultProps} />);

    expect(screen.getByText('Review')).toBeInTheDocument();

    expect(
      screen.getByText(
        'Review the following information and click Create to generate the activation key.'
      )
    ).toBeInTheDocument();

    expect(screen.getByText('test-key')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();
    expect(screen.getByText('Latest release')).toBeInTheDocument();
    expect(screen.getByText('Server')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByText('Production')).toBeInTheDocument();
  });

  it('renders the loading state', () => {
    render(<ReviewActivationKeyPage {...defaultProps} isLoading={true} />);

    expect(screen.getByText('Loading')).toBeInTheDocument();
    expect(screen.queryByText('Review')).not.toBeInTheDocument();
  });

  it('displays Not Defined for missing values', () => {
    render(
      <ReviewActivationKeyPage
        {...defaultProps}
        name=""
        description={undefined}
        workload=""
        role={undefined}
        sla={undefined}
        usage={undefined}
      />
    );

    expect(screen.getAllByText('Not Defined')).toHaveLength(6);
  });

  it('displays extended support product and version', () => {
    render(
      <ReviewActivationKeyPage
        {...defaultProps}
        workload="Extended support releases"
        extendedReleaseProduct="RHEL 9"
        extendedReleaseVersion="9.4"
      />
    );

    expect(screen.getByText('Extended support releases')).toBeInTheDocument();

    expect(screen.getByText('RHEL 9')).toBeInTheDocument();
    expect(screen.getByText('9.4')).toBeInTheDocument();
  });

  it('displays defaults for missing extended release values', () => {
    render(<ReviewActivationKeyPage {...defaultProps} workload="Extended support releases" />);

    expect(screen.getAllByText('Not Defined')).toHaveLength(2);
  });

  it('displays original and updated values in edit mode', () => {
    render(<ReviewActivationKeyPage {...defaultProps} mode={true} activationKey={activationKey} />);

    expect(screen.getByText(/Review the following information and click Edit/)).toBeInTheDocument();

    expect(screen.getByText('original-key')).toBeInTheDocument();
    expect(screen.getByText('test-key')).toBeInTheDocument();

    expect(screen.getByText('Original description')).toBeInTheDocument();
    expect(screen.getByText('Test description')).toBeInTheDocument();

    expect(screen.getByText('Workstation')).toBeInTheDocument();
    expect(screen.getByText('Server')).toBeInTheDocument();

    expect(screen.getByText('Standard')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();

    expect(screen.getByText('Development')).toBeInTheDocument();
    expect(screen.getByText('Production')).toBeInTheDocument();

    expect(screen.getByText('Extended support releases')).toBeInTheDocument();

    expect(screen.getByText('Latest release')).toBeInTheDocument();
  });

  it('displays original and updated extended release values', () => {
    render(
      <ReviewActivationKeyPage
        {...defaultProps}
        mode={true}
        activationKey={activationKey}
        workload="Extended support releases"
        extendedReleaseProduct="RHEL 9"
        extendedReleaseVersion="9.4"
      />
    );

    expect(screen.getByText('RHEL 8')).toBeInTheDocument();
    expect(screen.getByText('8.8')).toBeInTheDocument();
    expect(screen.getByText('RHEL 9')).toBeInTheDocument();
    expect(screen.getByText('9.4')).toBeInTheDocument();
  });

  it('displays latest release for an existing key without a release version', () => {
    render(
      <ReviewActivationKeyPage
        {...defaultProps}
        mode={true}
        activationKey={{
          ...activationKey,
          releaseVersion: undefined
        }}
      />
    );

    expect(screen.getAllByText('Latest release')).toHaveLength(2);
  });

  it('handles edit mode without activation key data', () => {
    render(
      <ReviewActivationKeyPage
        {...defaultProps}
        mode={true}
        activationKey={undefined}
        workload="Extended support releases"
      />
    );

    expect(screen.getAllByText('Not Defined')).toHaveLength(8);
    expect(screen.getByText('Latest release')).toBeInTheDocument();
  });
});
