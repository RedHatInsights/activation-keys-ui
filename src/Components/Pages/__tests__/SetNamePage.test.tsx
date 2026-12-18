import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import SetNamePage from '../SetNamePage';

jest.mock('uuid', () => ({
  ...jest.requireActual('uuid'),
  v4: jest.fn(() => '11111111-1111-1111-1111-111111111111')
}));

describe('SetNamePage', () => {
  const props = {
    name: 'test-key',
    setName: jest.fn(),
    nameIsValid: true,
    isNameDisabled: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the name input', () => {
    render(<SetNamePage {...props} />);

    expect(screen.getByRole('textbox')).toHaveValue('test-key');
  });

  it('generates a name when no name is provided', () => {
    render(<SetNamePage {...props} name="" />);

    expect(props.setName).toHaveBeenCalledWith('11111111-1111-1111-1111-111111111111');
  });

  it('updates the name when the input changes', () => {
    render(<SetNamePage {...props} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'new-key' }
    });

    expect(props.setName).toHaveBeenCalledWith('new-key');
  });

  it('displays validation feedback on blur', () => {
    render(<SetNamePage {...props} nameIsValid={false} />);

    fireEvent.blur(screen.getByRole('textbox'));

    expect(screen.getByText(/Name requirements have not been met/)).toBeInTheDocument();
  });

  it('disables the name input when required', () => {
    render(<SetNamePage {...props} isNameDisabled={true} />);

    expect(screen.getByRole('textbox')).toBeDisabled();
    expect(screen.queryByText('Click here')).not.toBeInTheDocument();
  });

  it('regenerates a secure name', () => {
    render(<SetNamePage {...props} />);

    fireEvent.click(screen.getByText('Click here'));

    expect(props.setName).toHaveBeenCalledWith('11111111-1111-1111-1111-111111111111');
  });

  it('does not display the warning for a valid UUID', () => {
    render(<SetNamePage {...props} name="11111111-1111-1111-8111-111111111111" />);

    expect(screen.queryByText('Click here')).not.toBeInTheDocument();
  });

  it('prevents the default form submission', () => {
    const { container } = render(<SetNamePage {...props} />);

    expect(fireEvent.submit(container.querySelector('form')!)).toBe(false);
  });
});
