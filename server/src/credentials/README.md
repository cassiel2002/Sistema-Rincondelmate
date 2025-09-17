# 🔐 Credenciales de Firebase

## Configuración

1. **Descargar credenciales de Firebase**:
   - Ve a Firebase Console → Configuración del proyecto → Cuentas de servicio
   - Genera una nueva clave privada
   - Descarga el archivo JSON

2. **Colocar el archivo**:
   - Renombra el archivo descargado a: `mate3-a8bcc-firebase-adminsdk-fbsvc-49856c1c14.json`
   - Colócalo en esta carpeta (`server/src/credentials/`)

3. **Verificar .gitignore**:
   - El archivo `.gitignore` ya está configurado para ignorar esta carpeta
   - **NUNCA** subas credenciales reales al repositorio

## Estructura esperada

```
server/src/credentials/
├── README.md (este archivo)
├── firebase-credentials.example.json (ejemplo)
└── mate3-a8bcc-firebase-adminsdk-fbsvc-49856c1c14.json (tu archivo real)
```

## ⚠️ Importante

- **NO** compartas estas credenciales
- **NO** las subas a GitHub
- **NO** las incluyas en capturas de pantalla
- Mantén el archivo seguro y privado