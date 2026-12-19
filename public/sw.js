const CACHE_NAME = 'rincon-mate-v4';
const STATIC_CACHE = 'static-v4';
const DYNAMIC_CACHE = 'dynamic-v4';

const urlsToCache = [
  'https://cassdev.com.ar/GestionMate/',
  'https://cassdev.com.ar/GestionMate/index.html',
  'https://cassdev.com.ar/GestionMate/manifest.json',
  'https://cassdev.com.ar/GestionMate/logo%20rincon%20mate.jpeg'
];

// Instalación del Service Worker
self.addEventListener('install', (event) => {
  console.log('🔄 Service Worker instalando...');
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE)
        .then((cache) => {
          console.log('📦 Cache estático abierto');
          return cache.addAll(urlsToCache);
        }),
      caches.open(DYNAMIC_CACHE)
        .then((cache) => {
          console.log('⚡ Cache dinámico abierto');
          return cache;
        })
    ])
  );
  self.skipWaiting();
});

// Activación del Service Worker
self.addEventListener('activate', (event) => {
  console.log('✅ Service Worker activando...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
            console.log('🗑️ Eliminando cache antiguo:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Estrategia de cache: Network First con fallback a cache
async function networkFirst(request) {
  try {
    const networkResponse = await fetch(request);
    const cache = await caches.open(DYNAMIC_CACHE);
    cache.put(request, networkResponse.clone());
    return networkResponse;
  } catch (error) {
    console.log('📡 Error de red, usando cache:', error);
    const cachedResponse = await caches.match(request);
    return cachedResponse || new Response('No hay conexión', { status: 503 });
  }
}

// Estrategia de cache: Cache First para recursos estáticos
async function cacheFirst(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  try {
    const networkResponse = await fetch(request);
    const cache = await caches.open(STATIC_CACHE);
    cache.put(request, networkResponse.clone());
    return networkResponse;
  } catch (error) {
    console.log('❌ Error cargando recurso:', error);
    return new Response('Recurso no disponible', { status: 404 });
  }
}

// Interceptar peticiones
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Verificar si la URL está dentro del scope del PWA
  if (!url.pathname.startsWith('/GestionMate/')) {
    return; // No manejar peticiones fuera del scope
  }
  
  // Estrategia para diferentes tipos de recursos
  if (request.destination === 'document' || request.destination === '') {
    // Para páginas HTML, usar Network First
    event.respondWith(networkFirst(request));
  } else if (request.destination === 'image' || 
             request.destination === 'style' || 
             request.destination === 'script' ||
             request.destination === 'font') {
    // Para recursos estáticos, usar Cache First
    event.respondWith(cacheFirst(request));
  } else if (url.pathname.startsWith('/api/') || url.hostname.includes('firebase')) {
    // Para APIs y Firebase, usar Network First
    event.respondWith(networkFirst(request));
  } else {
    // Para otros recursos, usar Cache First
    event.respondWith(cacheFirst(request));
  }
});

// Manejo de mensajes
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
});

// Manejo de push notifications (para futuras funcionalidades)
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: 'https://cassdev.com.ar/GestionMate/logo%20rincon%20mate.jpeg',
      badge: 'https://cassdev.com.ar/GestionMate/logo%20rincon%20mate.jpeg',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: 1
      },
      actions: [
        {
          action: 'explore',
          title: 'Ver',
          icon: 'https://cassdev.com.ar/GestionMate/logo%20rincon%20mate.jpeg'
        },
        {
          action: 'close',
          title: 'Cerrar',
          icon: 'https://cassdev.com.ar/GestionMate/logo%20rincon%20mate.jpeg'
        }
      ]
    };
    
    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

// Manejo de clics en notificaciones
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('https://cassdev.com.ar/GestionMate/')
    );
  }
});
