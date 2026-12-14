import { printDate, sortByUpdatedAtDate } from '../dateHelpers';

describe('printDate', () => {
  it('formats a valid date', () => {
    expect(printDate('2023-10-21T10:30:00Z')).toBe('2023-10-21');
  });

  it('returns Invalid Date for an empty string', () => {
    expect(printDate('')).toBe('Invalid Date');
  });

  it('returns Invalid Date for an invalid string', () => {
    expect(printDate('invalid date')).toBe('Invalid Date');
  });

  it('pads single-digit months and days', () => {
    expect(printDate('2023-01-05T10:30:00Z')).toBe('2023-01-05');
  });

  it('formats a single-digit month', () => {
    expect(printDate('2023-01-21T10:30:00Z')).toBe('2023-01-21');
  });

  it('formats a single-digit day', () => {
    expect(printDate('2023-10-05T10:30:00Z')).toBe('2023-10-05');
  });
});

describe('sortByUpdatedAtDate', () => {
  const mockData = [
    { name: 'Key1', updatedAt: '2023-10-21T10:30:00Z' },
    { name: 'Key2', updatedAt: '2023-10-19T10:30:00Z' },
    { name: 'Key3', updatedAt: '2023-10-20T10:30:00Z' }
  ];

  it('sorts dates in ascending order', () => {
    const result = sortByUpdatedAtDate(mockData, 'asc');

    expect(result.map((key) => key.name)).toEqual(['Key2', 'Key3', 'Key1']);
  });

  it('sorts dates in descending order', () => {
    const result = sortByUpdatedAtDate(mockData, 'desc');

    expect(result.map((key) => key.name)).toEqual(['Key1', 'Key3', 'Key2']);
  });

  it('defaults to ascending order', () => {
    const result = sortByUpdatedAtDate(mockData);

    expect(result.map((key) => key.name)).toEqual(['Key2', 'Key3', 'Key1']);
  });

  it('returns an empty array for empty input', () => {
    expect(sortByUpdatedAtDate([])).toEqual([]);
  });

  it('handles missing updatedAt values', () => {
    const data = [
      { name: 'Key1', updatedAt: undefined },
      { name: 'Key2', updatedAt: '2023-10-19T10:30:00Z' },
      { name: 'Key3', updatedAt: undefined }
    ];

    expect(sortByUpdatedAtDate(data)).toEqual(data);
  });

  it('does not mutate the original array', () => {
    sortByUpdatedAtDate(mockData, 'asc');

    expect(mockData.map((key) => key.name)).toEqual(['Key1', 'Key2', 'Key3']);
  });
});
