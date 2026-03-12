# RV Asesor IA

CRM web para usar en Safari en iPad/iPhone como asesor comercial o energético.

## Qué incluye
- Alta de clientes
- Subida de fotos, PDF y archivos
- Botón para usar la cámara desde Safari
- Guardado local en el dispositivo
- Exportación de clientes en JSON
- Análisis inicial con IA si configuras la variable `OPENAI_API_KEY`
- Modo fallback si no configuras API key

## Cómo arrancarlo en local
```bash
npm install
npm run dev
```

## Cómo subirlo a Vercel
1. Sube esta carpeta a GitHub.
2. En Vercel importa el repositorio.
3. Si quieres IA real, añade la variable de entorno `OPENAI_API_KEY`.
4. Pulsa Deploy.

## Nombre del proyecto recomendado
Usa uno simple, por ejemplo:
- `rv-asesor-ia`
- `rv-comercial-ai`
- `rv-energia-app`

Evita espacios, tildes y caracteres raros.
