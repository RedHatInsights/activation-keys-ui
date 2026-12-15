import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import useAvailableRepositories, {
  usePrefetchAvailableRepositoriesNextPage
} from '../../../hooks/useAvailableRepositories';
import AddAdditionalRepositoriesTable from '..';

jest.mock('../../../hooks/useAvailableRepositories');

jest.mock('../AddAdditionalRepositoriesToolbar', () => ({
  __esModule: true,
  isMultiRepositoryFilter: (filter: { value: unknown }) => Array.isArray(filter.value),
  default: jest.fn(({ filters, pagination, setOnlyShowSelectedRepositories }) => (
    <>
            
      <button onClick={() => setOnlyShowSelectedRepositories(true)}>
                Show selected       
      </button>
            
      <button onClick={() => filters.repo_name.set('Alpha')}>        Filter name       </button>
            
      <button onClick={() => filters.rpm_type.set(['binary'])}>        Filter RPM       </button>
            {pagination}
          
    </>
  ))
}));

const repositories = [
  {
    repositoryName: 'Alpha',
    repositoryLabel: 'label-a',
    rpmType: 'binary',
    architecture: 'x86_64'
  },
  {
    repositoryName: 'Beta',
    repositoryLabel: 'label-b',
    rpmType: 'source',
    architecture: 'aarch64'
  }
];

const mockUseAvailableRepositories = useAvailableRepositories as jest.Mock;

const mockPrefetch = usePrefetchAvailableRepositoriesNextPage as jest.Mock;

const prefetchNextPage = jest.fn();
const setSelectedRepositories = jest.fn();

const renderTable = (selectedRepositories = [] as typeof repositories, isSubmitting = false) => {
  const queryClient = new QueryClient();

  return render(
    <QueryClientProvider client={queryClient}>
            
      <AddAdditionalRepositoriesTable
        keyName="test-key"
        selectedRepositories={selectedRepositories}
        setSelectedRepositories={setSelectedRepositories}
        isSubmitting={isSubmitting}
      />
          
    </QueryClientProvider>
  );
};

describe('AddAdditionalRepositoriesTable', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockPrefetch.mockReturnValue(prefetchNextPage);

    mockUseAvailableRepositories.mockReturnValue({
      isLoading: false,
      data: {
        body: repositories,
        pagination: { total: 2 }
      }
    });
  });

  it('renders available repositories', () => {
    renderTable();

    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.getByText('label-a')).toBeInTheDocument();
    expect(screen.getByText('label-b')).toBeInTheDocument();
  });

  it('selects a repository', () => {
    renderTable();

    fireEvent.click(screen.getAllByRole('checkbox')[0]);

    expect(setSelectedRepositories).toHaveBeenCalledWith([repositories[0]]);
  });

  it('deselects a repository', () => {
    renderTable([repositories[0]]);

    fireEvent.click(screen.getAllByRole('checkbox')[0]);

    expect(setSelectedRepositories).toHaveBeenCalledWith([]);
  });

  it('prevents selection while submitting', () => {
    renderTable([], true);

    fireEvent.click(screen.getAllByRole('checkbox')[0]);

    expect(setSelectedRepositories).not.toHaveBeenCalled();
  });

  it('renders the loading state', () => {
    mockUseAvailableRepositories.mockReturnValue({
      isLoading: true
    });

    renderTable();

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders the empty state', () => {
    mockUseAvailableRepositories.mockReturnValue({
      isLoading: false,
      data: {
        body: [],
        pagination: { total: 0 }
      }
    });

    renderTable();

    expect(screen.getByText('No results found')).toBeInTheDocument();
  });

  it('clears all filters', async () => {
    renderTable();

    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();

    mockUseAvailableRepositories.mockReturnValue({
      isLoading: false,
      data: {
        body: [],
        pagination: { total: 0 }
      }
    });

    fireEvent.click(screen.getByText('Filter name'));

    expect(await screen.findByText('No results found')).toBeInTheDocument();

    expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
    expect(screen.queryByText('Beta')).not.toBeInTheDocument();

    mockUseAvailableRepositories.mockReturnValue({
      isLoading: false,
      data: {
        body: repositories,
        pagination: { total: 2 }
      }
    });

    fireEvent.click(screen.getByText('Clear all filters'));

    expect(await screen.findByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.queryByText('No results found')).not.toBeInTheDocument();
  });
});

it('sorts repositories by label', () => {
  renderTable();

  fireEvent.click(screen.getByText('Label'));

  expect(mockUseAvailableRepositories).toHaveBeenLastCalledWith(
    'test-key',
    1,
    10,
    expect.any(Object),
    'repo_label',
    'asc'
  );
});

it('reverses the sort direction', () => {
  renderTable();

  fireEvent.click(screen.getByText('Label'));
  fireEvent.click(screen.getByText('Label'));

  expect(mockUseAvailableRepositories).toHaveBeenLastCalledWith(
    'test-key',
    1,
    10,
    expect.any(Object),
    'repo_label',
    'desc'
  );
});

it('displays only selected repositories', () => {
  renderTable([repositories[0]]);

  fireEvent.click(screen.getByText('Show selected'));

  expect(screen.getByText('Alpha')).toBeInTheDocument();
  expect(screen.queryByText('Beta')).not.toBeInTheDocument();
});

it('sorts selected repositories', () => {
  renderTable([...repositories]);

  fireEvent.click(screen.getByText('Show selected'));
  fireEvent.click(screen.getByText('Label'));
  fireEvent.click(screen.getByText('Label'));

  const rows = screen.getAllByRole('row');

  expect(within(rows[1]).getByText('Beta')).toBeInTheDocument();

  expect(within(rows[2]).getByText('Alpha')).toBeInTheDocument();
});

it('filters selected repositories by name', () => {
  jest.useFakeTimers();

  try {
    renderTable([...repositories]);

    fireEvent.click(screen.getByText('Show selected'));
    fireEvent.click(screen.getByText('Filter name'));

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.queryByText('Beta')).not.toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});

it('filters selected repositories by RPM type', () => {
  renderTable([...repositories]);

  fireEvent.click(screen.getByText('Show selected'));
  fireEvent.click(screen.getByText('Filter RPM'));

  expect(screen.getByText('Alpha')).toBeInTheDocument();
  expect(screen.queryByText('Beta')).not.toBeInTheDocument();
});

it('can change page', () => {
  mockUseAvailableRepositories.mockReturnValue({
    isLoading: false,
    data: {
      body: repositories,
      pagination: { total: 25 }
    }
  });

  renderTable();

  fireEvent.click(screen.getAllByLabelText('Go to next page')[0]);

  expect(mockUseAvailableRepositories).toHaveBeenLastCalledWith(
    'test-key',
    2,
    10,
    expect.any(Object),
    'repo_name',
    'asc'
  );
});
