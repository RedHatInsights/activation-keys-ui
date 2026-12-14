import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import AdditionalRepositoriesTable from '../../AdditionalRepositoriesTable/AdditionalRepositoriesTable';
import { def, get } from 'bdd-lazy-var';
import '@testing-library/jest-dom';
import useAvailableRepositories from '../../../hooks/useAvailableRepositories';
import { Relation, type RelationValue, useHasRelation } from '../../../hooks/useHasRelation';
jest.mock('../../../hooks/useAvailableRepositories');
jest.mock('uuid', () => {
  return { v4: jest.fn(() => '00000000-0000-0000-0000-000000000000') };
});
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useRouteMatch: () => ({ url: '/' })
}));
jest.mock('../../../hooks/useHasRelation');

const queryClient = new QueryClient();

const mockUseAvailableRepositories = useAvailableRepositories as unknown as jest.Mock;
const mockUseHasRelation = useHasRelation as unknown as jest.Mock;

const mockRelation = (map: Partial<Record<RelationValue, boolean>>) => {
  mockUseHasRelation.mockImplementation((r: RelationValue) => ({
    has: map?.[r] || false,
    isLoading: false
  }));
};

/**
 * NOTE: `AdditionalRepositoriesTable` also requires a `name` prop, which these
 * tests omit. Preserved verbatim.
 */
const AdditionalRepositoriesTableWithoutName = AdditionalRepositoriesTable as unknown as (props: {
  repositories: { repositoryLabel: string }[];
}) => React.ReactElement;

describe('AdditionalRepositoriesTable', () => {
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
    mockUseAvailableRepositories.mockReturnValue({
      isLoading: get('loading'),
      error: get('error'),
      data: get('data')
    });
    mockRelation(get('relations'));
  });
  const repositories = [
    {
      repositoryLabel: 'label-a'
    },
    {
      repositoryLabel: 'label-b'
    }
  ];

  it('renders correctly', () => {
    const Table = () => (
      <QueryClientProvider client={queryClient}>
        <AdditionalRepositoriesTableWithoutName repositories={repositories} />
      </QueryClientProvider>
    );

    render(<Table />);

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Label')).toBeInTheDocument();
    expect(screen.getByText('label-a')).toBeInTheDocument();
    expect(screen.getByText('label-b')).toBeInTheDocument();
  });

  describe('when row column headings are clicked', () => {
    const repositories = [
      {
        repositoryLabel: 'label-a'
      },
      {
        repositoryLabel: 'label-b'
      },
      {
        repositoryLabel: 'label-c'
      }
    ];

    it('can sort by name', () => {
      const Table = () => (
        <QueryClientProvider client={queryClient}>
          <AdditionalRepositoriesTableWithoutName repositories={repositories} />
        </QueryClientProvider>
      );

      render(<Table />);
      fireEvent.click(screen.getByText('Name'));

      expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
        'aria-sort',
        'ascending'
      );
    });

    it('can sort by name, reversed', () => {
      const Table = () => (
        <QueryClientProvider client={queryClient}>
          <AdditionalRepositoriesTableWithoutName repositories={repositories} />
        </QueryClientProvider>
      );

      render(<Table />);
      fireEvent.click(screen.getByText('Name'));
      fireEvent.click(screen.getByText('Name'));

      expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
        'aria-sort',
        'descending'
      );
    });

    it('can sort by label', () => {
      const Table = () => (
        <QueryClientProvider client={queryClient}>
          <AdditionalRepositoriesTableWithoutName repositories={repositories} />
        </QueryClientProvider>
      );

      const { container } = render(<Table />);
      fireEvent.click(screen.getByText('Label'));

      expect(screen.getByRole('columnheader', { name: 'Label' })).toHaveAttribute(
        'aria-sort',
        'ascending'
      );
      expect(screen.getAllByText(/^label-/).map((cell) => cell.textContent)).toEqual([
        'label-a',
        'label-b',
        'label-c'
      ]);
    });

    it('can sort by label, reversed', () => {
      const Table = () => (
        <QueryClientProvider client={queryClient}>
          <AdditionalRepositoriesTableWithoutName repositories={repositories} />
        </QueryClientProvider>
      );

      const { container } = render(<Table />);
      fireEvent.click(screen.getByText('Label'));
      fireEvent.click(screen.getByText('Label'));

      expect(screen.getByRole('columnheader', { name: 'Label' })).toHaveAttribute(
        'aria-sort',
        'descending'
      );
      expect(screen.getAllByText(/^label-/).map((cell) => cell.textContent)).toEqual([
        'label-c',
        'label-b',
        'label-a'
      ]);
    });
  });

  describe('when using pagination', () => {
    const repositories = [...Array(12).keys()].map((id) => ({
      repositoryLabel: `label-${id}`
    }));
    it('can change page', () => {
      const Table = () => (
        <QueryClientProvider client={queryClient}>
          <AdditionalRepositoriesTableWithoutName repositories={repositories} />
        </QueryClientProvider>
      );

      render(<Table />);
      const nextPage = screen.getAllByLabelText('Go to next page')[0];
      fireEvent.click(nextPage);

      expect(screen.getByText('label-10')).toBeInTheDocument();
      expect(screen.getByText('label-11')).toBeInTheDocument();
      expect(screen.queryByText('label-0')).not.toBeInTheDocument();
    });
    it('can change per page', () => {
      const Table = () => (
        <QueryClientProvider client={queryClient}>
          <AdditionalRepositoriesTableWithoutName repositories={repositories} />
        </QueryClientProvider>
      );

      render(<Table />);
      const PaginationTop = screen.getByLabelText('pagination-top');
      fireEvent.click(within(PaginationTop).getByRole('button', { name: /1\s*-\s*10/ }));
      fireEvent.click(screen.getByText('20 per page'));

      expect(screen.getByText('label-0')).toBeInTheDocument();
      expect(screen.getByText('label-11')).toBeInTheDocument();
      expect(screen.getAllByRole('row')).toHaveLength(13);
    });
  });
});
