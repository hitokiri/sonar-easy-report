<div align="center">

# Sonar Easy Report

**Reporte visual local de proyectos SonarQube (estilo "Overview" de SonarQube) con exportación a PDF.**

[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-43853d?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencias-0-brightgreen?style=flat-square)](./package.json)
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
- [Enlaces directos](#enlaces-directos)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Seguridad](#seguridad)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Documentación](#documentación)
- [Licencia](#licencia)

## Acerca de

Sonar Easy Report es una pequeña aplicación web local que se conecta a cualquier servidor SonarQube y genera reportes limpios y autocontenidos de tus proyectos. Sin plugins, sin nube, sin cuentas externas: todo corre en tu máquina. Un servidor Node.js sin dependencias actúa como proxy de solo lectura y el navegador renderiza los reportes.

## Características

- **Cero dependencias** — solo Node.js ≥ 18; no hay nada que instalar.
- **Solo lectura por diseño** — el proxy local solo reenvía peticiones `GET` a una lista blanca de endpoints de la API de SonarQube; no puede modificar nada.
- **Resumen de proyectos** — Quality Gate, calificaciones, cobertura, duplicaciones y hotspots de todos los proyectos a los que tu token tiene acceso, con KPIs, búsqueda, filtros y orden por columna.
- **Reportes al estilo SonarQube** — estado del Quality Gate, pestañas *Código nuevo* / *Código general*, barras de severidad, condiciones del gate, gráfico de actividad e historial de análisis.
- **Análisis anteriores** — abre el reporte de cualquier análisis pasado (#1 es el primero) con navegación Primero / Anterior / Siguiente / Actual.
- **Exportación a PDF** — un reporte, varios proyectos (uno por página) o la tabla completa del resumen.

## Inicio rápido

```bash
git clone https://github.com/hitokiri/sonar-easy-report.git
cd sonar-easy-report
npm start        # sin instalación: cero dependencias
```

Luego abre **http://localhost:4000**.

Opcional: copia `.env.example` a `.env` para predefinir la URL de SonarQube, un token por defecto o el puerto.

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

Se abre el diálogo de impresión del navegador: elige **"Guardar como PDF"**. El PDF incluye ambas vistas (código nuevo y código general). Al exportar un análisis anterior, el nombre del archivo incluye su número, versión y fecha.

## Enlaces directos

- `http://localhost:4000/#/project/<clave>[,<clave2>]`
- `http://localhost:4000/#/project/<clave>/analysis/<idDelAnálisis>`

## Limitaciones conocidas

SonarQube guarda el historial de las métricas generales y el resultado del Quality Gate de cada análisis, pero **no** el detalle de *Código nuevo* de análisis pasados. En un análisis anterior, la sección *Código nuevo* muestra los valores evaluados por el Quality Gate de ese análisis (cobertura, duplicaciones y calificaciones) y la variación de issues desde el inicio del período.

## Seguridad

- El servidor local (`server.js`) solo escucha en `127.0.0.1` y actúa como proxy **de solo lectura**: acepta únicamente peticiones `GET` a una lista blanca de endpoints de consulta de la API de SonarQube. No puede modificar nada en SonarQube.
- El token se guarda en `sessionStorage` (o `localStorage` si marcas "Recordar en este equipo") y solo se envía al servidor SonarQube que indicaste.
- El token de `.env` solo se usa con la URL de `.env`; nunca se envía a otra URL escrita en la interfaz.

## Estructura del proyecto

```text
server.js          Servidor Node sin dependencias (127.0.0.1:PORT)
                   ├─ sirve /public
                   ├─ /config  → URL por defecto y si hay token en .env
                   └─ /sonar/api/* → proxy GET de solo lectura a SonarQube (lista blanca)
public/index.html  Vistas: conexión, listado de proyectos, reporte
public/app.js      Lógica: llamadas a la API, reporte, gráficos SVG, histórico, PDF
public/styles.css  Estilos de pantalla + estilos de impresión (@media print, A4)
```

## Documentación

Más detalles de desarrollo (arquitectura, endpoints de SonarQube usados, notas sobre los datos, bitácora por etapas) en [docs/DESARROLLO.md](./docs/DESARROLLO.md).

## Licencia

Uso libre para fines abiertos / no comerciales con atribución; el uso comercial o privativo requiere permiso previo por escrito. Ver [LICENSE](./LICENSE) (español) o [LICENSE.en](./LICENSE.en) (inglés).