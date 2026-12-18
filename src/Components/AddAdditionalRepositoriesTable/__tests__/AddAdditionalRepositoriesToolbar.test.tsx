import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AddAdditionalRepositoriesToolbar, {
  type AddAdditionalRepositoriesToolbarProps,
  isMultiRepositoryFilter
} from '../AddAdditionalRepositoriesToolbar';

describe('AddAdditionalRepositoriesToolbar', () => {
  const setName = jest.fn();
  const setRpmType = jest.fn();
  const setOnlyShowSelectedRepositories = jest.fn();

  const props: AddAdditionalRepositoriesToolbarProps = {
    friendlyNameMap: {
      repo_name: 'Name',
      rpm_type: 'RPM Type'
    },
    filters: {
      repo_name: {
        value: '',
        set: setName
      },
      rpm_type: {
        value: [],
        set: setRpmType,
        opts: ['binary', 'debug', 'source'],
        placeholder: 'Type'
      }
    },
    selectedOnlyToggleIsDisabled: false,
    searchIsDisabled: false,
    pagination: <div>Pagination content</div>,
    onlyShowSelectedRepositories: false,
    setOnlyShowSelectedRepositories
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the toolbar correctly', () => {
    render(<AddAdditionalRepositoriesToolbar {...props} />);

    expect(screen.getByPlaceholderText('Filter by Name')).toBeInTheDocument();
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('Selected')).toBeInTheDocument();
    expect(screen.getByText('Pagination content')).toBeInTheDocument();
  });

  it('updates the text filter', () => {
    render(<AddAdditionalRepositoriesToolbar {...props} />);

    fireEvent.change(screen.getByPlaceholderText('Filter by Name'), {
      target: { value: 'test-repo' }
    });

    expect(setName).toHaveBeenCalledWith('test-repo');
  });

  it('disables the search input', () => {
    render(<AddAdditionalRepositoriesToolbar {...props} searchIsDisabled={true} />);

    expect(screen.getByPlaceholderText('Filter by Name')).toBeDisabled();
  });

  it('switches to a multi-value filter', () => {
    render(<AddAdditionalRepositoriesToolbar {...props} />);

    fireEvent.click(screen.getByRole('button', { name: 'Name' }));
    fireEvent.click(screen.getByText('RPM Type'));

    expect(screen.getByRole('button', { name: 'Type' })).toBeInTheDocument();
  });

  it('selects a multi-value filter option', () => {
    render(<AddAdditionalRepositoriesToolbar {...props} />);

    fireEvent.click(screen.getByRole('button', { name: 'Name' }));
    fireEvent.click(screen.getByText('RPM Type'));
    fireEvent.click(screen.getByRole('button', { name: 'Type' }));
    fireEvent.click(screen.getByText('binary'));

    expect(setRpmType).toHaveBeenCalledWith(['binary']);
  });

  it('switches to selected repositories', () => {
    render(<AddAdditionalRepositoriesToolbar {...props} />);

    fireEvent.click(screen.getByText('Selected'));

    expect(setOnlyShowSelectedRepositories).toHaveBeenCalledWith(true);
  });

  it('switches back to all repositories', () => {
    render(<AddAdditionalRepositoriesToolbar {...props} onlyShowSelectedRepositories={true} />);

    fireEvent.click(screen.getByText('All'));

    expect(setOnlyShowSelectedRepositories).toHaveBeenCalledWith(false);
  });

  it('disables the selected repositories toggle', () => {
    render(<AddAdditionalRepositoriesToolbar {...props} selectedOnlyToggleIsDisabled={true} />);

    expect(screen.getByRole('button', { name: 'Selected' })).toBeDisabled();
  });

  it('renders active filter labels', () => {
    render(
      <AddAdditionalRepositoriesToolbar
        {...props}
        filters={{
          repo_name: {
            value: 'test-repo',
            set: setName
          },
          rpm_type: {
            value: ['binary', 'debug'],
            set: setRpmType,
            opts: ['binary', 'debug', 'source'],
            placeholder: 'Type'
          }
        }}
      />
    );

    expect(screen.getByText('test-repo')).toBeInTheDocument();
    expect(screen.getByText('binary')).toBeInTheDocument();
    expect(screen.getByText('debug')).toBeInTheDocument();
  });

  it('identifies text and multi-value filters', () => {
    expect(isMultiRepositoryFilter(props.filters.repo_name)).toBe(false);

    expect(isMultiRepositoryFilter(props.filters.rpm_type)).toBe(true);
  });
});
