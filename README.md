# Sonar Report

Reporte visual local de proyectos SonarQube (estilo "Overview" de SonarQube) con exportación a PDF.
Sin dependencias: solo Node.js ≥ 18.

## Uso

```bash
cp .env.example .env   # opcional: URL / token / puerto por defecto
npm start
# abrir http://localhost:4000
```

1. Ingresa la **URL de SonarQube** y tu **token** de usuario (o defínelos en `.env`).
2. Se listan **solo los proyectos a los que ese token tiene acceso**, con Quality Gate, calificaciones, cobertura, duplicaciones, etc.
3. Haz clic en un proyecto para ver su reporte: Quality Gate, Código nuevo / Código general, condiciones del Quality Gate y actividad (gráfico + análisis).
4. **Análisis anteriores**: en el reporte, el selector *Análisis* y los botones *Primero / Anterior / Siguiente / Actual* permiten ver el reporte de cualquier análisis realizado (el #1 es el primero). También puedes pulsar *Ver reporte* en la lista de actividad.
5. PDF:
   - **Generar PDF** en el reporte de un proyecto (del análisis que estés viendo).
   - **PDF de seleccionados**: marca varios proyectos y genera un solo PDF (un proyecto por página).
   - **PDF del resumen**: tabla con todos los proyectos filtrados.

   Se abre el diálogo de impresión: elige **"Guardar como PDF"**. En el PDF aparecen ambas vistas (código nuevo y general).

Enlaces directos:
- `http://localhost:4000/#/project/<clave>[,<clave2>]`
- `http://localhost:4000/#/project/<clave>/analysis/<idDelAnálisis>`

## Limitación de análisis anteriores

SonarQube guarda el historial de las métricas generales y el resultado del Quality Gate de cada análisis, pero **no** el detalle de "Código nuevo" de análisis pasados. En un análisis anterior, la sección *Código nuevo* muestra los valores evaluados por el Quality Gate (cobertura, duplicaciones y calificaciones) y la variación de issues desde el inicio del período.

## Seguridad

- El servidor local (`server.js`) solo escucha en `127.0.0.1` y actúa como proxy **de solo lectura**: acepta únicamente `GET` a una lista blanca de endpoints de consulta de la API de SonarQube. No puede modificar nada en SonarQube.
- El token se guarda en `sessionStorage` (o `localStorage` si marcas "Recordar en este equipo") y solo se envía al servidor SonarQube indicado.
- El token de `.env` solo se usa con la URL de `.env`; nunca se envía a otra URL escrita en la interfaz.

Más detalle del desarrollo en [`docs/DESARROLLO.md`](docs/DESARROLLO.md).
