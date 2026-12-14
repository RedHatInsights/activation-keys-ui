import { act, renderHook } from '@testing-library/react';
import { useDebouncedState } from '../useDebouncedState';

describe('useDebouncedState', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('returns the initial value', () => {
    const { result } = renderHook(() => useDebouncedState('initial', 300));

    expect(result.current[0]).toBe('initial');
  });

  it('updates the value after the delay', () => {
    const { result } = renderHook(() => useDebouncedState('initial', 300));

    act(() => {
      result.current[1]('updated');
    });

    expect(result.current[0]).toBe('initial');

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current[0]).toBe('updated');
  });

  it('cancels the previous pending update', () => {
    const { result } = renderHook(() => useDebouncedState('initial', 300));

    act(() => {
      result.current[1]('first');
      jest.advanceTimersByTime(200);
      result.current[1]('second');
    });

    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(result.current[0]).toBe('initial');

    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(result.current[0]).toBe('second');
  });

  it('clears the pending timer on unmount', () => {
    const { result, unmount } = renderHook(() => useDebouncedState('initial', 300));

    act(() => {
      result.current[1]('updated');
    });

    expect(jest.getTimerCount()).toBe(1);

    unmount();

    expect(jest.getTimerCount()).toBe(0);
  });

  it('unmounts without a pending timer', () => {
    const { unmount } = renderHook(() => useDebouncedState('initial', 300));

    unmount();

    expect(jest.getTimerCount()).toBe(0);
  });
});
