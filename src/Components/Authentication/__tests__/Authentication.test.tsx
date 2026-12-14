import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import useOrgID from '../../../hooks/useOrgID';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { def, get } from 'bdd-lazy-var';
import Authentication from '../Authentication';
import { Relation, type RelationValue, useHasRelation } from '../../../hooks/useHasRelation';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: '/'
  })
}));
jest.mock('../../../hooks/useOrgID');
jest.mock('../../../hooks/useHasRelation');

const queryClient = new QueryClient();

const mockUseOrgID = useOrgID as unknown as jest.Mock;
const mockUseHasRelation = useHasRelation as unknown as jest.Mock;

const mockOrgID = (isLoading = true, isError = false) => {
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

const mockRelation = (map: Partial<Record<RelationValue, boolean>>) => {
  mockUseHasRelation.mockImplementation((r: RelationValue) => ({
    has: map?.[r] || false,
    isLoading: false
  }));
};

const PageContainer = () => (
  <QueryClientProvider client={queryClient}>
    <Authentication>Authentication Test Content</Authentication>
  </QueryClientProvider>
);

describe('Authentication', () => {
  def('isLoading', () => false);
  def('isError', () => false);
  def('relations', () => {
    return { [Relation.KEYS_VIEW]: true, [Relation.KEYS_EDIT]: true };
  });

  beforeEach(() => {
    jest.resetAllMocks();
    mockOrgID(get('isLoading'), get('isError'));
    mockRelation(get('relations'));
  });

  describe('with all permissions', () => {
    it('renders correctly with all permissions', async () => {
      render(<PageContainer />);
      await waitFor(() => expect(useOrgID).toHaveBeenCalledTimes(1));
      expect(screen.getByText('Authentication Test Content')).toBeInTheDocument();
    });
  });

  describe('when user has some permissions', () => {
    def('relations', () => {
      return { [Relation.KEYS_VIEW]: true, [Relation.KEYS_EDIT]: false };
    });

    it('renders content correctly', async () => {
      render(<PageContainer />);
      await waitFor(() => expect(useOrgID).toHaveBeenCalledTimes(1));
      expect(screen.getByText('Authentication Test Content')).toBeInTheDocument();
    });
  });

  describe('when user has no permissions', () => {
    def('relations', () => {
      return { [Relation.KEYS_VIEW]: false, [Relation.KEYS_EDIT]: false };
    });

    it('renders the NotAuthorized', async () => {
      render(<PageContainer />);
      await waitFor(() => expect(useOrgID).toHaveBeenCalledTimes(1));
      expect(screen.getByText('You do not have access to Activation Keys')).toBeInTheDocument();
      expect(screen.queryByText('Authentication Test Content')).not.toBeInTheDocument();
    });
  });
});
