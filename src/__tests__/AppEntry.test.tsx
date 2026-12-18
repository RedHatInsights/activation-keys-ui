import React from 'react';
import { render, screen } from '@testing-library/react';
import { useQueryClient } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import AppEntry from '../AppEntry';

jest.mock('../App', () => ({
  __esModule: true,
  default: jest.fn()
}));

jest.mock('../Components/Authentication/Authentication', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="authentication">{children}</div>
  )
}));

jest.mock('@project-kessel/react-kessel-access-check', () => ({
  AccessCheck: {
    Provider: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="access-check">{children}</div>
    )
  }
}));

import App from '../App';

describe('AppEntry', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (App as jest.Mock).mockImplementation(() => <div>Activation Keys App</div>);
  });

  it('renders the application', () => {
    render(<AppEntry />);

    expect(screen.getByText('Activation Keys App')).toBeInTheDocument();
  });

  it('wraps the application with authentication', () => {
    render(<AppEntry />);

    expect(screen.getByTestId('authentication')).toContainElement(
      screen.getByText('Activation Keys App')
    );
  });

  it('wraps authentication with the access check provider', () => {
    render(<AppEntry />);

    expect(screen.getByTestId('access-check')).toContainElement(
      screen.getByTestId('authentication')
    );
  });

  it('configures the query client defaults', () => {
    (App as jest.Mock).mockImplementation(() => {
      const client = useQueryClient();
      const options = client.getDefaultOptions().queries;

      return <div>{JSON.stringify(options)}</div>;
    });

    render(<AppEntry />);

    expect(screen.getByText(/"retry":3/)).toBeInTheDocument();

    expect(screen.getByText(/"retryDelay":1000\s*[,}]/)).toBeInTheDocument();

    expect(screen.getByText(/"refetchOnWindowFocus":false/)).toBeInTheDocument();

    expect(screen.getByText(/"refetchOnMount":false/)).toBeInTheDocument();
  });
});
