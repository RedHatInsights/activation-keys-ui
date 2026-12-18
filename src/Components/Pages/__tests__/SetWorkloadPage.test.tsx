import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { HttpError } from '../../../utils/errors';
import SetWorkloadPage, { SetWorkloadPageProps } from '../SetWorkLoadPage';

describe('SetWorkloadPage', () => {
  const props: SetWorkloadPageProps = {
    workloadOptions: ['Latest release', 'Extended support releases'],
    workload: 'Latest release',
    setWorkload: jest.fn(),
    extendedReleaseProduct: 'RHEL',
    setExtendedReleaseProduct: jest.fn(),
    extendedReleaseVersion: '9.2',
    setExtendedReleaseVersion: jest.fn(),
    setExtendedReleaseRepositories: jest.fn(),
    isLoading: false,
    errorInferringProduct: false,
    inferredReleaseProduct: 'RHEL'
  };

  const releaseVersions = [
    {
      name: 'RHEL',
      configurations: [{ version: '9.2' }, { version: '9.4' }]
    },
    {
      name: 'RHEL Server',
      configurations: [{ version: '8.8' }]
    }
  ] as SetWorkloadPageProps['releaseVersions'];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders workload options', () => {
    render(<SetWorkloadPage {...props} />);

    expect(screen.getByText('Select Workload')).toBeInTheDocument();

    expect(
      screen.getByRole('radio', {
        name: 'Latest release'
      })
    ).toBeChecked();
  });

  it('changes the workload', () => {
    render(<SetWorkloadPage {...props} />);

    fireEvent.click(
      screen.getByRole('radio', {
        name: 'Extended support releases'
      })
    );

    expect(props.setWorkload).toHaveBeenCalledWith('Extended support releases');
  });

  it('renders a loading spinner', () => {
    render(<SetWorkloadPage {...props} isLoading={true} />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('disables extended support without subscriptions', () => {
    render(<SetWorkloadPage {...props} error={new HttpError('Bad Request', 400, 'Bad Request')} />);

    expect(
      screen.getByRole('radio', {
        name: 'Extended support releases'
      })
    ).toBeDisabled();
  });

  it('allows extended support for other errors', () => {
    render(
      <SetWorkloadPage {...props} error={new HttpError('Server Error', 500, 'Server Error')} />
    );

    expect(
      screen.getByRole('radio', {
        name: 'Extended support releases'
      })
    ).toBeEnabled();
  });

  it('renders product and version options', () => {
    render(
      <SetWorkloadPage
        {...props}
        workload="Extended support releases"
        releaseVersions={releaseVersions}
      />
    );

    expect(screen.getByRole('option', { name: 'RHEL' })).toBeInTheDocument();

    expect(screen.getByRole('option', { name: '9.2' })).toBeInTheDocument();
  });

  it('changes the product and version', () => {
    render(
      <SetWorkloadPage
        {...props}
        workload="Extended support releases"
        releaseVersions={releaseVersions}
      />
    );

    const [product, version] = screen.getAllByRole('combobox');

    fireEvent.change(product, {
      target: { value: 'RHEL Server' }
    });

    expect(props.setExtendedReleaseProduct).toHaveBeenCalledWith('RHEL Server');

    fireEvent.change(version, {
      target: { value: '9.4' }
    });

    expect(props.setExtendedReleaseVersion).toHaveBeenCalledWith('9.4');
  });

  it('displays a product inference warning', () => {
    render(
      <SetWorkloadPage
        {...props}
        workload="Extended support releases"
        releaseVersions={releaseVersions}
        errorInferringProduct={true}
      />
    );

    expect(screen.getByText(/Unable to infer product/)).toBeInTheDocument();
  });

  it('displays a warning when editing the release version', () => {
    render(<SetWorkloadPage {...props} isEditMode={true} extendedReleaseVersion="9.4" />);

    expect(screen.getByText('Edit Workload')).toBeInTheDocument();

    expect(screen.getByText(/may remove all existing/)).toBeInTheDocument();
  });

  it('does not display a warning for an undefined release', () => {
    render(<SetWorkloadPage {...props} isEditMode={true} extendedReleaseVersion="" />);

    expect(screen.queryByText(/may remove all existing/)).not.toBeInTheDocument();
  });
});
