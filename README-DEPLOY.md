# 🚀 Despliegue en Hostinger - Configuración Simplificada

## ✅ **Configuración Actualizada**

Ahora `npm run build` está configurado **por defecto** para Hostinger en la ruta `/GestionMate/`.

## 🔧 **Comandos Disponibles**

### 🏗️ **Construcción**

```bash
# Para Hostinger (configuración por defecto)
npm run build

# Para desarrollo local
npm run build:local

# Para previsualizar
npm run preview
```

### 🚀 **Despliegue**

```bash
# Información de despliegue
npm run deploy:hostinger

# Construcción + despliegue completo
npm run deploy:full:hostinger
```

## 🌐 **Configuración Automática**

- **`npm run build`** → Genera versión para Hostinger (`/GestionMate/`)
- **`npm run build:local`** → Genera versión para desarrollo local (`/`)

## 📁 **Estructura de Despliegue**

```
public_html/
└── GestionMate/
    ├── index.html
    ├── .htaccess
    ├── assets/
    └── logo rincon mate.jpeg
```

## 🎯 **Pasos para Desplegar**

1. **Construir**: `npm run build`
2. **Subir archivos** de `dist/` a `public_html/GestionMate/`
3. **Verificar**: `https://cassdev.com.ar/GestionMate`

## 🔄 **Actualizaciones**

Para actualizar:
1. `npm run build`
2. Subir nuevos archivos a Hostinger
3. Reemplazar archivos existentes

---

**¡Listo! Ahora `npm run build` funciona directamente para Hostinger en cassdev.com.ar/GestionMate 🎉**
