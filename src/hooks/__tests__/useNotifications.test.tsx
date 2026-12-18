import React, { type ReactNode } from 'react';
import { act, renderHook, screen } from '@testing-library/react';
import NotificationProvider from '../../contexts/NotificationProvider';
import Notifications from '../../Components/Notifications/Notifications';
import useNotifications from '../useNotifications';

const wrapper = ({ children }: { children: ReactNode }) => (
  <NotificationProvider>
        
    <Notifications />
        {children}
      
  </NotificationProvider>
);

describe('useNotifications', () => {
  it('adds a success notification', () => {
    const { result } = renderHook(() => useNotifications(), {
      wrapper
    });

    act(() => {
      result.current.addSuccessNotification('Success notification');
    });

    expect(screen.getByText('Success notification')).toBeInTheDocument();
    expect(result.current.notifications[0].variant).toBe('success');
  });

  it('adds an error notification', () => {
    const { result } = renderHook(() => useNotifications(), {
      wrapper
    });

    act(() => {
      result.current.addErrorNotification('Error notification');
    });

    expect(screen.getByText('Error notification')).toBeInTheDocument();
    expect(result.current.notifications[0].variant).toBe('danger');
  });

  it('adds an info notification', () => {
    const { result } = renderHook(() => useNotifications(), {
      wrapper
    });

    act(() => {
      result.current.addInfoNotification('Info notification');
    });

    expect(screen.getByText('Info notification')).toBeInTheDocument();
    expect(result.current.notifications[0].variant).toBe('info');
  });

  it('removes a notification', () => {
    const { result } = renderHook(() => useNotifications(), {
      wrapper
    });

    let key = '';

    act(() => {
      key = result.current.addSuccessNotification('Notification to remove');
    });

    expect(screen.getByText('Notification to remove')).toBeInTheDocument();

    act(() => {
      result.current.removeNotification(key);
    });

    expect(screen.queryByText('Notification to remove')).not.toBeInTheDocument();
    expect(result.current.notifications).toHaveLength(0);
  });
});
