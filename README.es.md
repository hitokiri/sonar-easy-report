<div align="center">

# Sonar Easy Report

**Reporte visual local de proyectos SonarQube (estilo "Overview" de SonarQube) con exportación a PDF.**

[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?style=flat-square&logo=tauri&logoColor=white)](https://tauri.app)
[![Plataformas](https://img.shields.io/badge/plataformas-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-blue?style=flat-square)](#inicio-rápido)
[![Proxy](https://img.shields.io/badge/proxy-solo%20lectura-blue?style=flat-square)](#seguridad)
[![Export](https://img.shields.io/badge/exportaci%C3%B3n-PDF-critical?style=flat-square)](#exportaci%C3%B3n-a-pdf)
[![License](https://img.shields.io/badge/licencia-ver%20LICENSE-lightgrey?style=flat-square)](#licencia)

[![English](https://img.shields.io/badge/English-6a737d?style=for-the-badge)](./README.md)
[![Español](https://img.shields.io/badge/Espa%C3%B1ol-2da44e?style=for-the-badge)](./README.es.md)

<img src="./assets/hero.png" alt="Sonar Easy Report — pantalla de conexión" width="640">

</div>

---

## Índice

- [Acerca de](#acerca-de)
- [Características](#características)
- [Inicio rápido](#inicio-rápido)
- [Uso](#uso)
- [Exportación a PDF](#exportación-a-pdf)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Seguridad](#seguridad)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Documentación](#documentación)
- [Licencia](#licencia)

## Acerca de

Sonar Easy Report es una pequeña aplicación de escritorio (Windows, macOS y Linux) que se conecta a cualquier servidor SonarQube y genera reportes limpios y autocontenidos de tus proyectos. Sin plugins, sin nube, sin cuentas externas: todo corre en tu máquina. Un proxy integrado en Rust hace todo el contacto con SonarQube: no necesita servidor local ni navegador.

## Características

- **App de escritorio** — instaladores para Windows, macOS y Linux; sin Node.js, sin navegador, sin nada que configurar.
- **Solo lectura por diseño** — el proxy local solo reenvía peticiones `GET` a una lista blanca de endpoints de la API de SonarQube; no puede modificar nada.
- **Resumen de proyectos** — Quality Gate, calificaciones, cobertura, duplicaciones y hotspots de todos los proyectos a los que tu token tiene acceso, con KPIs, búsqueda, filtros y orden por columna.
- **Reportes al estilo SonarQube** — estado del Quality Gate, pestañas *Código nuevo* / *Código general*, barras de severidad, condiciones del gate, gráfico de actividad e historial de análisis.
- **Análisis anteriores** — abre el reporte de cualquier análisis pasado (#1 es el primero) con navegación Primero / Anterior / Siguiente / Actual.
- **Exportación a PDF** — un reporte, varios proyectos (uno por página) o la tabla completa del resumen.
- **Interfaz bilingüe** — inglés por defecto con un clic para cambiar a español (botón EN/ES en la barra superior); la elección se recuerda.
- **Consola de logs integrada** — el botón *Logs* (abajo a la derecha) muestra lo que hace la app, para poder diagnosticar cualquier problema.

## Inicio rápido

Descarga el instalador de tu plataforma desde [Releases](https://github.com/hitokiri/sonar-easy-report/releases):

| Plataforma | Archivo |
|---|---|
| Windows (x64) | `sonar-report-<version>-win-x64-setup.exe` |
| macOS (Apple Silicon) | `sonar-report-<version>-macos-arm64.dmg` |
| Linux (x86_64, Ubuntu 24.04+) | `sonar-report-<version>-linux-x86_64.AppImage` |

Opcional: copia `.env.example` a `.env` (junto al ejecutable) para predefinir la URL de SonarQube y un token por defecto.

### Ejecutar desde el código (desarrollo)

```bash
git clone https://github.com/hitokiri/sonar-easy-report.git
cd sonar-easy-report
npm install
npm run tauri:dev   # requiere la toolchain de Rust (y las libs WebView en Linux)
```

## Uso

1. Ingresa la **URL de SonarQube** y tu **token** de usuario (o defínelos en `.env`).
2. Se listan **solo los proyectos a los que ese token tiene acceso**, con Quality Gate, calificaciones, cobertura, duplicaciones, etc.
3. Haz clic en un proyecto para ver su reporte: Quality Gate, *Código nuevo* / *Código general*, condiciones del Quality Gate y actividad (gráfico + análisis).
4. **Análisis anteriores** — en el reporte, el selector *Análisis* y los botones *Primero / Anterior / Siguiente / Actual* permiten ver el reporte de cualquier análisis realizado (#1 es el primero). También puedes pulsar *Ver reporte* en la lista de actividad.

## Exportación a PDF

| Botón | Resultado |
|---|---|
| **Generar PDF** | Reporte del proyecto que estás viendo, del análisis seleccionado actualmente. |
| **PDF de seleccionados** | Marca varios proyectos y genera un solo PDF (un proyecto por página). |
| **PDF del resumen** | Tabla con todos los proyectos que coincidan con los filtros actuales. |

Se abre el diálogo de impresión: elige **"Guardar como PDF"**. El PDF incluye ambas vistas (código nuevo y código general). Al exportar un análisis anterior, el nombre del archivo incluye su número, versión y fecha.

## Limitaciones conocidas

SonarQube guarda el historial de las métricas generales y el resultado del Quality Gate de cada análisis, pero **no** el detalle de *Código nuevo* de análisis pasados. En un análisis anterior, la sección *Código nuevo* muestra los valores evaluados por el Quality Gate de ese análisis (cobertura, duplicaciones y calificaciones) y la variación de issues desde el inicio del período.

## Seguridad

- La propia app actúa como proxy **de solo lectura**: solo emite peticiones `GET` a una lista blanca de endpoints de consulta de la API de SonarQube (el comando Rust `sonar_request`). No puede modificar nada en SonarQube.
- El token se guarda en el `sessionStorage` de la app (o `localStorage` si marcas "Recordar en este equipo") y solo se envía al servidor SonarQube que indicaste.
- El token de `.env` solo se usa con la URL de `.env`; nunca se envía a otra URL escrita en la interfaz.

## Estructura del proyecto

```text
src-tauri/         App de escritorio (Tauri 2, Rust)
  ├─ src/main.rs   → ventana, comandos y arranque
  ├─ src/sonar.rs  → proxy GET de solo lectura a SonarQube (lista blanca) + .env
  └─ src/applog.rs → consola de logs en la app + archivo app.log (rota a 512 KB)
public/index.html  Vistas: conexión, listado de proyectos, reporte, consola de logs
public/app.js      Lógica: llamadas a la API (invoke), reporte, gráficos SVG, histórico, PDF
public/styles.css  Estilos de pantalla + estilos de impresión (@media print, A4)
```

## Documentación

Más detalles de desarrollo (arquitectura, endpoints de SonarQube usados, notas sobre los datos, bitácora por etapas) en [docs/DESARROLLO.md](./docs/DESARROLLO.md).

## Licencia

Uso libre para fines abiertos / no comerciales con atribución; el uso comercial o privativo requiere permiso previo por escrito. Ver [LICENSE](./LICENSE) (español) o [LICENSE.en](./LICENSE.en) (inglés).

## Contacto

Solicitudes de permiso y consultas: [lastvnm@gmail.com](mailto:lastvnm@gmail.com)