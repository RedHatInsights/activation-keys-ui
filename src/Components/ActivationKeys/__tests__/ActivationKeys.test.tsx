import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ActivationKeys from '../index';
import Authentication from '../../../Components/Authentication';
import { BrowserRouter as Router } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import useOrgID from '../../../hooks/useOrgID';
import { def, get } from 'bdd-lazy-var';
import useActivationKeys from '../../../hooks/useActivationKeys';
import '@testing-library/jest-dom';
import { Relation, type RelationValue, useHasRelation } from '../../../hooks/useHasRelation';

jest.mock('../../../hooks/useActivationKeys');
jest.mock('../../../hooks/useOrgID');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: '/'
  })
}));
jest.mock('../../../hooks/useHasRelation');

const queryClient = new QueryClient();

const PageContainer = () => (
  <QueryClientProvider client={queryClient}>
    <Authentication>
      <Router>
        <ActivationKeys />
      </Router>
    </Authentication>
  </QueryClientProvider>
);

const mockUseOrgID = useOrgID as unknown as jest.Mock;
const mockUseHasRelation = useHasRelation as unknown as jest.Mock;
const mockUseActivationKeys = useActivationKeys as unknown as jest.Mock;

const mockRelation = (map: Partial<Record<RelationValue, boolean>>) => {
  mockUseHasRelation.mockImplementation((r: RelationValue) => ({
    has: map?.[r] || false,
    isLoading: false
  }));
};

const mockOrgID = (isLoading: boolean, isError: boolean) => {
  const orgId = '123';
  mockUseOrgID.mockReturnValue({
    isLoading: isLoading,
    isFetching: false,
    isSuccess: true,
    isError: isError,
    data: orgId
  });

  if (isError === false) {
    queryClient.setQueryData(['orgId'], orgId);
  }
};

// eslint-disable-next-line react/display-name
jest.mock('../../../Components/ActivationKeysTable', () => () => <div>Activation Keys Table</div>);
jest.mock(
  '@redhat-cloud-services/frontend-components/NotAuthorized',
  // eslint-disable-next-line react/display-name
  () => () => <div>Not Authorized</div>
);

jest.mock(
  '@redhat-cloud-services/frontend-components/Unavailable',
  // eslint-disable-next-line react/display-name
  () => () => <div>Unavailable</div>
);

describe('ActivationKeys', () => {
  def('isLoading', () => false);
  def('isError', () => false);
  def('relations', () => {
    return { [Relation.KEYS_VIEW]: true, [Relation.KEYS_EDIT]: true };
  });
  def('keysData', () => [
    {
      name: 'A',
      role: 'B',
      serviceLevel: 'C',
      usage: 'D'
    }
  ]);

  beforeEach(() => {
    jest.resetAllMocks();
    mockRelation(get('relations'));
    mockOrgID(get('isLoading'), get('isError'));
    mockUseActivationKeys.mockReturnValue({
      isLoading: false,
      isFetching: false,
      isError: false,
      isSuccess: true,
      data: get('keysData')
    });
  });

  it('renders correctly', async () => {
    render(<PageContainer />);
    expect(await screen.findByText('Activation Keys')).toBeInTheDocument();
    expect(screen.getByText('Create activation key')).toBeInTheDocument();
    expect(screen.getByText('Activation Keys Table')).toBeInTheDocument();
  });

  describe('when the user call fails', () => {
    def('isError', () => true);

    it('renders an error message when user call fails', async () => {
      render(<PageContainer />);
      await waitFor(() => expect(useOrgID).toHaveBeenCalledTimes(1));
      expect(await screen.findByText('Unavailable')).toBeInTheDocument();
    });
  });

  describe('when the user does not have proper permissions', () => {
    def('relations', () => {
      return { [Relation.KEYS_VIEW]: false };
    });

    it('redirects to not authorized page', async () => {
      render(<PageContainer />);
      await waitFor(() => expect(useOrgID).toHaveBeenCalledTimes(1));
      expect(await screen.findByText('Not Authorized')).toBeInTheDocument();
    });
  });

  describe('when the user have only read permissions', () => {
    def('relations', () => {
      return { [Relation.KEYS_VIEW]: true, [Relation.KEYS_EDIT]: false };
    });

    it('create activation key button is disabled', async () => {
      render(<PageContainer />);
      await waitFor(() =>
        expect(screen.getByText('Create activation key').parentElement).toBeDisabled()
      );
    });
  });

  describe('show blank state when no activation keys', () => {
    def('keysData', () => []);

    it('renders blank state', async () => {
      render(<PageContainer />);
      expect(screen.getByText('No activation keys')).toBeInTheDocument();
    });
  });
});
