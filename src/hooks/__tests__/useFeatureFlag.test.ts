import { renderHook } from '@testing-library/react';
import { useFlag, useFlagsStatus } from '@unleash/proxy-client-react';
import useFeatureFlag from '../useFeatureFlag';

jest.mock('@unleash/proxy-client-react');

describe('useFeatureFlag', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns true when flags are ready and enabled', () => {
    (useFlagsStatus as jest.Mock).mockReturnValue({
      flagsReady: true
    });
    (useFlag as jest.Mock).mockReturnValue(true);

    const { result } = renderHook(() => useFeatureFlag('test-flag'));

    expect(result.current).toBe(true);
    expect(useFlag).toHaveBeenCalledWith('test-flag');
  });

  it('returns false when the flag is disabled', () => {
    (useFlagsStatus as jest.Mock).mockReturnValue({
      flagsReady: true
    });
    (useFlag as jest.Mock).mockReturnValue(false);

    const { result } = renderHook(() => useFeatureFlag('test-flag'));

    expect(result.current).toBe(false);
  });

  it('returns false when flags are not ready', () => {
    (useFlagsStatus as jest.Mock).mockReturnValue({
      flagsReady: false
    });
    (useFlag as jest.Mock).mockReturnValue(true);

    const { result } = renderHook(() => useFeatureFlag('test-flag'));

    expect(result.current).toBe(false);
  });
});
