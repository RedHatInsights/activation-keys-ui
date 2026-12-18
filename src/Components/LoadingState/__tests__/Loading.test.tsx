import React from 'react';
import { render, screen } from '@testing-library/react';
import Loading from '../Loading';

it('displays a loading indicator', () => {
  render(<Loading />);
  expect(screen.getByRole('progressbar')).toBeInTheDocument();
});
