import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';

const mockHideGlobalFilter = jest.fn();

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: () => ({
    hideGlobalFilter: mockHideGlobalFilter
  })
}));

jest.mock('../Routes', () => ({
  __esModule: true,
  default: () => <div>Application Routes</div>
}));

jest.mock('../Components/Notifications', () => ({
  __esModule: true,
  default: () => <div>Application Notifications</div>
}));

describe('App', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders application routes', () => {
    render(<App />);

    expect(screen.getByText('Application Routes')).toBeInTheDocument();
  });

  it('renders notifications', () => {
    render(<App />);

    expect(screen.getByText('Application Notifications')).toBeInTheDocument();
  });

  it('hides the global filter on mount', () => {
    render(<App />);

    expect(mockHideGlobalFilter).toHaveBeenCalledWith(true);
  });
});
