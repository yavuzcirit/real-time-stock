import { CacheService } from '../services/CacheService';

describe('CacheService', () => {
  let cacheService: CacheService;

  beforeEach(() => {
    cacheService = new CacheService();
  });

  test('should set and get value', () => {
    cacheService.set('key1', 'value1');
    const value = cacheService.get<string>('key1');
    expect(value).toBe('value1');
  });

  test('should return undefined for non-existent key', () => {
    const value = cacheService.get('nonexistent');
    expect(value).toBeUndefined();
  });

  test('should delete value', () => {
    cacheService.set('key1', 'value1');
    cacheService.delete('key1');
    const value = cacheService.get('key1');
    expect(value).toBeUndefined();
  });

  test('should check if key exists', () => {
    cacheService.set('key1', 'value1');
    expect(cacheService.has('key1')).toBe(true);
    expect(cacheService.has('nonexistent')).toBe(false);
  });

  test('should clear all values', () => {
    cacheService.set('key1', 'value1');
    cacheService.set('key2', 'value2');
    cacheService.clear();
    expect(cacheService.get('key1')).toBeUndefined();
    expect(cacheService.get('key2')).toBeUndefined();
  });
});

