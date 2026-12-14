import { useContext } from 'react';
import { renderHook } from '@testing-library/react';
import useNotifications from '../useNotifications';

jest.mock('react', () => ({
  ...jest.requireActual('react'),
  useContext: jest.fn()
}));

describe('useNotifications', () => {
  const addNotification = jest.fn();
  const removeNotification = jest.fn();
  const notifications: ReturnType<typeof useNotifications>['notifications'] = [];

  beforeEach(() => {
    jest.clearAllMocks();

    (useContext as jest.Mock).mockReturnValue({
      notifications,
      addNotification,
      removeNotification
    });
  });

  it('adds a success notification', () => {
    const { result } = renderHook(() => useNotifications());

    result.current.addSuccessNotification('Success');

    expect(addNotification).toHaveBeenCalledWith('success', 'Success', undefined);
  });

  it('adds an error notification', () => {
    const { result } = renderHook(() => useNotifications());

    result.current.addErrorNotification('Error');

    expect(addNotification).toHaveBeenCalledWith('danger', 'Error', undefined);
  });

  it('adds an info notification', () => {
    const { result } = renderHook(() => useNotifications());

    result.current.addInfoNotification('Info');

    expect(addNotification).toHaveBeenCalledWith('info', 'Info', undefined);
  });

  it('returns notifications and removeNotification', () => {
    const { result } = renderHook(() => useNotifications());

    expect(result.current.notifications).toBe(notifications);
    expect(result.current.removeNotification).toBe(removeNotification);
  });
});
