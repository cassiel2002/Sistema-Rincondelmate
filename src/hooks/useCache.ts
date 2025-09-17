import { useState, useEffect, useCallback, useRef, useMemo } from 'react';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

interface CacheOptions {
  ttl?: number; // Time to live en milisegundos
  maxSize?: number; // Tamaño máximo del cache
}

export const useCache = <T>(options: CacheOptions = {}) => {
  const { ttl = 5 * 60 * 1000, maxSize = 100 } = options; // 5 minutos por defecto
  const [cache, setCache] = useState<Map<string, CacheEntry<T>>>(new Map());
  const cacheRef = useRef<Map<string, CacheEntry<T>>>(new Map());

  // Limpiar cache expirado
  const cleanupExpired = useCallback(() => {
    const now = Date.now();
    const newCache = new Map();
    
    for (const [key, entry] of cacheRef.current.entries()) {
      if (now - entry.timestamp < entry.ttl) {
        newCache.set(key, entry);
      }
    }
    
    cacheRef.current = newCache;
    setCache(newCache);
  }, []);

  // Obtener datos del cache
  const get = useCallback((key: string): T | null => {
    const entry = cacheRef.current.get(key);
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp >= entry.ttl) {
      cacheRef.current.delete(key);
      setCache(new Map(cacheRef.current));
      return null;
    }

    return entry.data;
  }, []);

  // Guardar datos en cache
  const set = useCallback((key: string, data: T, customTtl?: number) => {
    const now = Date.now();
    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      ttl: customTtl || ttl
    };

    // Si el cache está lleno, eliminar la entrada más antigua
    if (cacheRef.current.size >= maxSize) {
      let oldestKey = '';
      let oldestTime = now;
      
      for (const [key, entry] of cacheRef.current.entries()) {
        if (entry.timestamp < oldestTime) {
          oldestTime = entry.timestamp;
          oldestKey = key;
        }
      }
      
      if (oldestKey) {
        cacheRef.current.delete(oldestKey);
      }
    }

    cacheRef.current.set(key, entry);
    setCache(new Map(cacheRef.current));
  }, [ttl, maxSize]);

  // Eliminar entrada específica
  const remove = useCallback((key: string) => {
    cacheRef.current.delete(key);
    setCache(new Map(cacheRef.current));
  }, []);

  // Limpiar todo el cache
  const clear = useCallback(() => {
    cacheRef.current.clear();
    setCache(new Map());
  }, []);

  // Obtener estadísticas del cache
  const getStats = useCallback(() => {
    const now = Date.now();
    let expired = 0;
    let valid = 0;

    for (const entry of cacheRef.current.values()) {
      if (now - entry.timestamp >= entry.ttl) {
        expired++;
      } else {
        valid++;
      }
    }

    return {
      total: cacheRef.current.size,
      valid,
      expired,
      maxSize
    };
  }, [maxSize]);

  // Limpiar cache expirado periódicamente
  useEffect(() => {
    const interval = setInterval(cleanupExpired, 60000); // Cada minuto
    return () => clearInterval(interval);
  }, [cleanupExpired]);

  return useMemo(() => ({
    get,
    set,
    remove,
    clear,
    getStats,
    size: cache.size
  }), [get, set, remove, clear, getStats, cache.size]);
};

// Hook especializado para cache de productos
export const useProductCache = () => {
  const cache = useCache<any>({ ttl: 10 * 60 * 1000, maxSize: 50 }); // 10 minutos

  const getProduct = useCallback((productId: string) => {
    return cache.get(`product:${productId}`);
  }, [cache]);

  const setProduct = useCallback((productId: string, product: any) => {
    cache.set(`product:${productId}`, product);
  }, [cache]);

  const getProducts = useCallback((categoryId?: string) => {
    const key = categoryId ? `products:${categoryId}` : 'products:all';
    return cache.get(key);
  }, [cache]);

  const setProducts = useCallback((products: any[], categoryId?: string) => {
    const key = categoryId ? `products:${categoryId}` : 'products:all';
    cache.set(key, products);
  }, [cache]);

  const clear = useCallback(() => {
    cache.clear();
  }, [cache]);

  const getStats = useCallback(() => {
    return cache.getStats();
  }, [cache]);

  return useMemo(() => ({
    getProduct,
    setProduct,
    getProducts,
    setProducts,
    clear,
    getStats
  }), [getProduct, setProduct, getProducts, setProducts, clear, getStats]);
};

// Hook especializado para cache de mesas
export const useTableCache = () => {
  const cache = useCache<any>({ ttl: 2 * 60 * 1000, maxSize: 20 }); // 2 minutos

  const getTables = useCallback(() => {
    return cache.get('tables:all');
  }, [cache]);

  const setTables = useCallback((tables: any[]) => {
    cache.set('tables:all', tables);
  }, [cache]);

  const getTable = useCallback((tableId: string) => {
    return cache.get(`table:${tableId}`);
  }, [cache]);

  const setTable = useCallback((tableId: string, table: any) => {
    cache.set(`table:${tableId}`, table);
  }, [cache]);

  const clear = useCallback(() => {
    cache.clear();
  }, [cache]);

  const getStats = useCallback(() => {
    return cache.getStats();
  }, [cache]);

  return useMemo(() => ({
    getTables,
    setTables,
    getTable,
    setTable,
    clear,
    getStats
  }), [getTables, setTables, getTable, setTable, clear, getStats]);
}; 