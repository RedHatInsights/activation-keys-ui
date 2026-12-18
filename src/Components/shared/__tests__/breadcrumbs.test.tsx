import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import Breadcrumbs from '../breadcrumbs';

describe('Breadcrumbs', () => {
  it('renders a breadcrumb link', () => {
    render(
      <MemoryRouter>
                
        <Breadcrumbs
          {...[
            {
              title: 'Activation Keys',
              to: '/activation-keys',
              isActive: false
            }
          ]}
        />
              
      </MemoryRouter>
    );

    expect(
      screen.getByRole('link', {
        name: 'Activation Keys'
      })
    ).toHaveAttribute('href', '/activation-keys');
  });

  it('renders a breadcrumb without a link', () => {
    render(
      <MemoryRouter>
                
        <Breadcrumbs
          {...[
            {
              title: 'Details',
              to: '',
              isActive: true
            }
          ]}
        />
              
      </MemoryRouter>
    );

    expect(screen.getByText('Details')).toBeInTheDocument();

    expect(
      screen.queryByRole('link', {
        name: 'Details'
      })
    ).not.toBeInTheDocument();
  });

  it('does not render an entry without a title', () => {
    render(
      <MemoryRouter>
                
        <Breadcrumbs
          {...[
            {
              title: '',
              to: '/hidden',
              isActive: false
            }
          ]}
        />
              
      </MemoryRouter>
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
