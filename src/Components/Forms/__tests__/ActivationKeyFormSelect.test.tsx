import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ActivationKeysFormSelect from '../ActivationKeysFormSelect';
describe('ActivationKeysFormSelect', () => {
  const onSelect = jest.fn();
  const props = {
    label: 'Role',
    name: 'role',
    data: ['Server', 'Workstation'],
    onSelect,
    helperText: 'Select a system role',
    value: 'Server',
    placeholderValue: 'Not defined',
    disableDefaultValues: false
  };
  beforeEach(() => {
    jest.clearAllMocks();
  });
  it('renders the form select correctly', () => {
    render(<ActivationKeysFormSelect {...props} />);
    expect(screen.getByText('Role')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
  it('renders all available options', () => {
    render(<ActivationKeysFormSelect {...props} />);
    expect(screen.getByRole('option', { name: 'Server' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Workstation' })).toBeInTheDocument();
  });
  it('renders the helper text', () => {
    render(<ActivationKeysFormSelect {...props} />);
    expect(screen.getByText('Select a system role')).toBeInTheDocument();
  });
  it('displays the initial value', () => {
    render(<ActivationKeysFormSelect {...props} />);
    expect(screen.getByRole('combobox')).toHaveValue('Server');
  });
  it('updates the selected value', () => {
    render(<ActivationKeysFormSelect {...props} />);
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'Workstation' }
    });
    expect(onSelect).toHaveBeenCalledWith('Workstation');
    expect(screen.getByRole('combobox')).toHaveValue('Workstation');
  });
  it('renders the placeholder option', () => {
    render(<ActivationKeysFormSelect {...props} />);
    expect(screen.getByRole('option', { name: 'Not defined' })).toBeInTheDocument();
  });
  it('disables the default option when required', () => {
    render(<ActivationKeysFormSelect {...props} disableDefaultValues={true} />);
    expect(screen.getByRole('option', { name: 'Not defined' })).toBeDisabled();
  });
  it('renders without a placeholder value', () => {
    render(<ActivationKeysFormSelect {...props} placeholderValue={undefined} />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });
  it('renders when no options are available', () => {
    render(<ActivationKeysFormSelect {...props} data={[]} value="" />);
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });
  it('renders the supplied popover', () => {
    render(<ActivationKeysFormSelect {...props} popover={<span>Role information</span>} />);
    expect(screen.getByText('Role information')).toBeInTheDocument();
  });
});
