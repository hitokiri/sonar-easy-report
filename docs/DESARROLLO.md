# Bitácora de desarrollo — Sonar Report

Registro de las etapas del proyecto, decisiones y cómo está construido.

## Arquitectura

```
server.js          Servidor Node sin dependencias (127.0.0.1:PORT)
                   ├─ sirve /public
                   ├─ /config  → URL por defecto y si hay token en .env
                   └─ /sonar/api/* → proxy GET de solo lectura a SonarQube (lista blanca)
public/index.html  Vistas: conexión, listado de proyectos, reporte
public/app.js      Lógica: llamadas a la API, reporte, gráficos SVG, histórico, PDF
public/styles.css  Estilos de pantalla + estilos de impresión (@media print, A4)
```

### Endpoints de SonarQube usados (todos GET)

| Endpoint | Uso |
|---|---|
| `api/authentication/validate` | Validar el token |
| `api/components/search_projects` | Proyectos accesibles con el token |
| `api/measures/search` | Métricas del listado (varios proyectos a la vez) |
| `api/components/show` | Versión, fecha de análisis, inicio del código nuevo |
| `api/measures/component` | Métricas actuales del proyecto (incluye código nuevo) |
| `api/qualitygates/project_status` | Quality Gate actual (`projectKey`) o de un análisis (`analysisId`) |
| `api/project_analyses/search` | Lista de análisis y eventos |
| `api/measures/search_history` | Historial de métricas por análisis (gráfico y reportes históricos) |

### Notas sobre los datos

- Servidor: SonarQube Community Build 26.9 en modo MQR. Las métricas `software_quality_*` solo existen desde que los proyectos se analizan con esa versión; para proyectos más antiguos se usan las métricas clásicas (`vulnerabilities`, `bugs`, `code_smells`, `security_rating`, etc.).
- `security_issues`, `reliability_issues` y `maintainability_issues` son JSON con el desglose por severidad (BLOCKER/HIGH/MEDIUM/LOW/INFO).
- Las métricas `new_*` (código nuevo) **no** tienen historial en SonarQube. Para análisis anteriores se usan las condiciones del Quality Gate de ese análisis.
- Sonar devuelve la versión `not provided` cuando un análisis no tiene versión; la interfaz la oculta.

## Etapas

### Etapa 1 — Reporte visual y PDF (2026-10-27)
- Exploración de la API de `sonarqube.cikume.net` con el token, solo con consultas de lectura (45 proyectos accesibles).
- Servidor proxy local de solo lectura (solo GET y lista blanca de endpoints).
- Pantalla de conexión con token (sessionStorage / localStorage opcional).
- Listado de proyectos con indicadores (KPIs), búsqueda, filtro por Quality Gate, orden por columna y selección múltiple.
- Reporte por proyecto al estilo de SonarQube: Quality Gate, pestañas Código nuevo / Código general, barras de severidad, condiciones del Quality Gate, gráfico de actividad (Issues / Cobertura / Duplicaciones con el área de código nuevo marcada) y lista de análisis con eventos y variaciones.
- Exportación a PDF con el diálogo de impresión del navegador: reporte individual, varios proyectos (uno por página) y resumen.
- Verificado con Chrome sin interfaz (capturas y PDF generados).

### Etapa 2 — Análisis anteriores y URL configurable (2026-10-27)
- Navegación por todos los análisis realizados: selector numerado (#1 = primero), botones Primero / Anterior / Siguiente / Actual y *Ver reporte* en la lista de actividad.
- Reconstrucción del reporte de un análisis anterior: métricas generales desde `search_history`, Quality Gate y condiciones con `project_status?analysisId=`, código nuevo a partir de las condiciones del Quality Gate y la variación de issues desde el inicio del período.
- El gráfico marca el análisis seleccionado; la lista de actividad parte del análisis seleccionado; opción "Todos" en la cantidad de análisis.
- El nombre del PDF incluye el número, la versión y la fecha cuando se exporta un análisis anterior.
- Enlace directo `#/project/<clave>/analysis/<id>`.
- La pantalla de conexión pide la **URL de SonarQube** además del token. El proxy acepta la URL elegida (solo http/https). El token de `.env` nunca se envía a una URL distinta de la de `.env`.
- Verificado: el análisis #97 (v88.0.0) muestra Quality Gate *Failed* (confiabilidad C), igual que en SonarQube; el análisis #1 (14 ago 2024) se genera correctamente en PDF.
