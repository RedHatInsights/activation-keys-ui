import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Notifications from '../Notifications';
import useNotifications from '../../../hooks/useNotifications';

jest.mock('../../../hooks/useNotifications');

const mockUseNotifications = useNotifications as unknown as jest.Mock;

describe('Notifications', () => {
  it('displays notification messages', () => {
    mockUseNotifications.mockReturnValue({
      notifications: [
        { message: 'Some stuff went well!', variant: 'success', key: '123' },
        { message: 'Some other stuff did not.', variant: 'danger', key: '456' },
        { message: 'And this happened.', variant: 'info', key: '789' }
      ]
    });
    render(<Notifications />);
    expect(screen.getByText('Some stuff went well!')).toBeInTheDocument();
    expect(screen.getByText('Some other stuff did not.')).toBeInTheDocument();
    expect(screen.getByText('And this happened.')).toBeInTheDocument();
  });

  it('calls the remove notifications method on click of the X', () => {
    const mockRemoveNotification = jest.fn();
    mockUseNotifications.mockReturnValue({
      notifications: [{ message: 'Some stuff went well!', variant: 'success', key: '123' }],
      removeNotification: mockRemoveNotification
    });
    const { getByTestId } = render(<Notifications />);
    fireEvent.click(getByTestId('notification-close-btn-0'));
    expect(mockRemoveNotification).toHaveBeenCalledTimes(1);
    expect(mockRemoveNotification).toHaveBeenCalledWith('123');
  });

  it('revokes object URL if downloadHref is passed across and user clicks X', () => {
    const mockRemoveNotification = jest.fn();
    window.URL.revokeObjectURL = jest.fn();

    mockUseNotifications.mockReturnValue({
      notifications: [
        {
          message: 'Some stuff went well!',
          variant: 'success',
          key: '123',
          downloadHref: 'foo.com'
        }
      ],
      removeNotification: mockRemoveNotification
    });
    const { getByTestId } = render(<Notifications />);
    fireEvent.click(getByTestId('notification-close-btn-0'));
    expect(window.URL.revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(window.URL.revokeObjectURL).toHaveBeenCalledWith('foo.com');
  });
  it('displays the notification description when provided', () => {
    mockUseNotifications.mockReturnValue({
      notifications: [
        {
          message: 'Some stuff went well!',
          variant: 'success',
          key: '123',
          description: 'Activation key created successfully.'
        }
      ]
    });

    render(<Notifications />);

    expect(screen.getByText('Activation key created successfully.')).toBeInTheDocument();
  });
});
