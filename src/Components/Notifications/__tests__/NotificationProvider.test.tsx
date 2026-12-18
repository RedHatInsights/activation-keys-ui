import React, { useContext } from 'react';
import { act, render, renderHook, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { v4 as uuid } from 'uuid';
import NotificationProvider, { NotificationContext } from '../../../contexts/NotificationProvider';

jest.mock('uuid', () => ({
  v4: jest.fn()
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <NotificationProvider>{children}</NotificationProvider>
);

describe('NotificationProvider', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    (uuid as jest.Mock).mockReturnValue('notification-1');
  });

  it('renders children correctly', () => {
    render(<NotificationProvider>        Test Content       </NotificationProvider>);

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('initializes with no notifications', () => {
    const { result } = renderHook(() => useContext(NotificationContext), { wrapper });

    expect(result.current.notifications).toEqual([]);
  });

  it('adds a notification with default options', () => {
    const { result } = renderHook(() => useContext(NotificationContext), { wrapper });

    act(() => {
      const key = result.current.addNotification('success', 'Success');
      expect(key).toBe('notification-1');
    });

    expect(result.current.notifications).toHaveLength(1);

    expect(result.current.notifications[0]).toMatchObject({
      key: 'notification-1',
      variant: 'success',
      message: 'Success',
      timeout: true
    });
  });

  it('adds a notification with custom options', () => {
    const { result } = renderHook(() => useContext(NotificationContext), { wrapper });

    act(() => {
      result.current.addNotification('danger', 'Error', {
        hasTimeout: false,
        description: 'Something went wrong'
      });
    });

    expect(result.current.notifications[0]).toMatchObject({
      variant: 'danger',
      message: 'Error',
      timeout: false,
      description: 'Something went wrong'
    });
  });

  it('adds a notification with an alert link', () => {
    const { result } = renderHook(() => useContext(NotificationContext), { wrapper });

    act(() => {
      result.current.addNotification('info', 'Information', {
        alertLinkText: 'View details',
        alertLinkHref: '/details'
      });
    });

    render(<>{result.current.notifications[0].actionLinks}</>);

    expect(screen.getByRole('link', { name: 'View details' })).toHaveAttribute('href', '/details');
  });

  it('adds a notification with a download link', () => {
    const { result } = renderHook(() => useContext(NotificationContext), { wrapper });

    act(() => {
      result.current.addNotification('success', 'Download ready', {
        alertLinkText: 'Download',
        alertLinkHref: 'blob:test',
        alertLinkIsDownload: true
      });
    });

    expect(result.current.notifications[0].downloadHref).toBe('blob:test');

    render(<>{result.current.notifications[0].actionLinks}</>);

    expect(screen.getByRole('link', { name: 'Download' })).toHaveAttribute('download');
  });

  it('replaces an existing notification', () => {
    const { result } = renderHook(() => useContext(NotificationContext), { wrapper });

    act(() => {
      result.current.addNotification('info', 'Original');
    });

    (uuid as jest.Mock).mockReturnValue('notification-2');

    act(() => {
      result.current.addNotification('success', 'Replacement', {
        keyOfAlertToReplace: 'notification-1'
      });
    });

    expect(result.current.notifications).toHaveLength(1);

    expect(result.current.notifications[0]).toMatchObject({
      key: 'notification-2',
      message: 'Replacement'
    });
  });

  it('removes a notification', () => {
    const { result } = renderHook(() => useContext(NotificationContext), { wrapper });

    act(() => {
      result.current.addNotification('success', 'Success');
    });

    act(() => {
      result.current.removeNotification('notification-1');
    });

    expect(result.current.notifications).toHaveLength(0);
  });

  it('returns default context values without a provider', () => {
    const { result } = renderHook(() => useContext(NotificationContext));

    expect(result.current.notifications).toEqual([]);
    expect(result.current.addNotification('info', 'Test')).toBe('');
    expect(result.current.removeNotification('test')).toBeUndefined();
  });
});
