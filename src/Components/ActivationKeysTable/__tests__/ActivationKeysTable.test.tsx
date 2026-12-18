import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import ActivationKeysTable from '../ActivationKeysTable';
import useActivationKeys from '../../../hooks/useActivationKeys';
import { def, get } from 'bdd-lazy-var';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import { Relation, type RelationValue, useHasRelation } from '../../../hooks/useHasRelation';
jest.mock('../../../hooks/useActivationKeys');
jest.mock('uuid', () => {
  return { v4: jest.fn(() => '00000000-0000-0000-0000-000000000000') };
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({ pathname: '/connector/test-key' })
}));
jest.mock('../../../hooks/useHasRelation');

const queryClient = new QueryClient();

const mockUseActivationKeys = useActivationKeys as unknown as jest.Mock;
const mockUseHasRelation = useHasRelation as unknown as jest.Mock;

const mockRelation = (map: Partial<Record<RelationValue, boolean>>) => {
  mockUseHasRelation.mockImplementation((r: RelationValue) => ({
    has: map?.[r] || false,
    isLoading: false
  }));
};

const Table = () => (
  <BrowserRouter>
    <QueryClientProvider client={queryClient}>
      <ActivationKeysTable onDelete={() => {}} />
    </QueryClientProvider>
  </BrowserRouter>
);

jest.mock(
  '@redhat-cloud-services/frontend-components/Unavailable',
  // eslint-disable-next-line react/display-name
  () => () => <div>Unavailable</div>
);

describe('ActivationKeysTable', () => {
  def('relations', () => {
    return { [Relation.KEYS_VIEW]: true, [Relation.KEYS_EDIT]: true };
  });
  def('loading', () => false);
  def('error', () => false);
  def('data', () => [
    {
      name: 'A',
      role: 'B',
      serviceLevel: 'C',
      usage: 'D'
    }
  ]);

  beforeEach(() => {
    mockUseActivationKeys.mockReturnValue({
      isLoading: get('loading'),
      error: get('error'),
      data: get('data')
    });
    mockRelation(get('relations'));
  });

  it('renders correctly', () => {
    render(<Table />);

    expect(screen.getByText('Key Name')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'A' })).toBeInTheDocument();
    expect(screen.getByText('Not Available')).toBeInTheDocument();
  });

  describe('when loading', () => {
    def('loading', () => true);

    it('renders the loading state', () => {
      render(<Table />);

      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });
  });

  describe('when there is an error', () => {
    def('error', () => true);

    it('renders the error state', () => {
      render(<Table />);

      expect(screen.getByText('Unavailable')).toBeInTheDocument();
    });
  });
});
