import { downloadFile, pluralize } from '../helpers';

describe('pluralize', () => {
  it('returns singular when count is one', () => {
    expect(pluralize(1, 'key')).toBe('key');
  });

  it('returns plural when count is greater than one', () => {
    expect(pluralize(2, 'key')).toBe('keys');
  });

  it('returns fallback when provided', () => {
    expect(pluralize(2, 'repository', 'repositories')).toBe('repositories');
  });

  it('returns singular when count is zero', () => {
    expect(pluralize(0, 'key')).toBe('key');
  });
});

describe('downloadFile', () => {
  beforeEach(() => {
    URL.createObjectURL = jest.fn(() => 'blob:test');
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('downloads a file with the provided filename', () => {
    downloadFile('test data', 'activation-key');

    expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob));

    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1);
  });

  it('downloads a file without a provided filename', () => {
    downloadFile('test data');

    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1);
  });
});
