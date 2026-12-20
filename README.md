# Lecturas para Todos — Préstamos y disponibilidad de copias

| | |
|---|---|
| **Alumna** | Guiselle Sepúlveda Bustos |
| **Asignatura** | Desarrollo Frontend II (PFY2202) |
| **Institución** | Duoc UC |
| **Evaluación** | Evaluación Final Transversal — Semana 9 |

Aplicación web (SPA) de **solo lectura** para la administración de la biblioteca **"Lecturas para Todos"**. Muestra los préstamos de cada usuario y la disponibilidad de copias por género literario. Todo el backend es **mock** y se consume de verdad por **REST** y **GraphQL**, mediante [MSW](https://mswjs.io/).

![Inicio en desktop](docs/capturas/inicio-desktop.png)

---

## Índice

1. [Caso de negocio y funcionalidades](#1-caso-de-negocio-y-funcionalidades)
2. [Stack tecnológico](#2-stack-tecnológico)
3. [Arquitectura](#3-arquitectura)
4. [Estructura de carpetas](#4-estructura-de-carpetas)
5. [Requisitos previos, instalación y ejecución](#5-requisitos-previos-instalación-y-ejecución)
6. [Scripts](#6-scripts)
7. [API mock (REST + GraphQL)](#7-api-mock-rest--graphql)
8. [Pruebas y cobertura](#8-pruebas-y-cobertura)
9. [Diseño responsive y accesibilidad](#9-diseño-responsive-y-accesibilidad)
10. [Estrategia de branches y commits](#10-estrategia-de-branches-y-commits)
11. [Decisiones técnicas](#11-decisiones-técnicas)
12. [Mejoras aplicadas desde la retroalimentación anterior](#12-mejoras-aplicadas-desde-la-retroalimentación-anterior)
13. [Capturas](#13-capturas)
14. [Autoría](#14-autoría)

---

## 1. Caso de negocio y funcionalidades

La biblioteca "Lecturas para Todos" aumentó su colección de libros y de usuarios, y la gestión manual de préstamos y de disponibilidad de copias ya no da abasto. La administración necesita un sistema para **visualizar** esta información de forma eficiente. El sistema no tiene login ni operaciones de creación, edición o eliminación.

### RF1 — Usuarios y sus préstamos (`/usuarios`, `/usuarios/:id`)

- Nombre de cada usuario y, por cada préstamo: **título, autor e ISBN** del libro.
- **Fecha de préstamo**, **fecha de devolución comprometida** y, si el libro ya se devolvió, la **fecha real de devolución**.
- **Estado calculado** del préstamo: **Activo**, **Atrasado** o **Devuelto**, como badge con color **y texto**.
- **Tabla** semántica en tablet y desktop, y **tarjetas apiladas** en móvil.
- Vista de detalle por usuario, con manejo de **404** (usuario inexistente) y **400** (id con formato inválido).

### RF2 — Filtro por género y disponibilidad (`/libros?genero=`, `/libros/:id`)

- Selector **accesible** de género (`<label>` + `<select>`), sincronizado con la URL (`?genero=fantasia`).
- **Máximo 10 libros por género**: el límite lo aplica el backend (argumento `limit` de GraphQL, con validación) y la UI lo informa: *"Mostrando 10 de 13 libros de Fantasía (máximo 10 por género)"*.
- Por cada libro: **copias prestadas y disponibles**, detalles (título, autor, ISBN) y **usuarios que mantienen copias prestadas** (nombre y fechas).
- Vista de detalle del libro con sus copias y prestatarios.

### Otras vistas

- `/` **Inicio**: resumen (libros en catálogo, copias prestadas, préstamos atrasados, usuarios activos) y accesos rápidos por género.
- `*` **Página 404** propia.
- Estados de **carga** (skeleton + `aria-live`), **error** (mensaje específico + botón **Reintentar**) y **vacío** en todas las vistas.

---

## 2. Stack tecnológico

Todas las versiones están fijadas, sin `^` ni `latest`.

| Área | Tecnología | Versión |
|---|---|---|
| Runtime | Node.js (`.nvmrc` = 24, `engines` ≥ 22.12) | 24 LTS |
| Build | Vite + @vitejs/plugin-react | 8.4.4 / 6.3.1 |
| UI | React + React DOM | 19.3.1 |
| Enrutamiento | React Router (`createBrowserRouter`) | 7.18.8 |
| Estado | Redux Toolkit + React Redux | 2.16.0 / 9.3.1 |
| CSS | Tailwind CSS v4 + @tailwindcss/vite (tokens en `@theme`) | 4.3.5 |
| Backend mock | MSW v2 (REST `http` + `graphql.link`) | 2.15.0 |
| Pruebas unitarias | Jest + babel-jest + jest-fixed-jsdom | 30.5.2 / 0.0.11 |
| | React Testing Library + user-event + jest-dom | 16.3.3 / 14.6.15 / 6.9.1 |
| Pruebas E2E | Cypress + @cypress/code-coverage | 16.6.0 / 4.1.3 |
| Cobertura E2E | vite-plugin-istanbul + nyc | 9.0.1 / 18.0.0 |
| Calidad | ESLint (flat config) + react, react-hooks, jsx-a11y, jest, cypress | 9.39.5 |
| Utilidades | start-server-and-test, cross-env, archiver | 3.0.13 / 10.1.0 / 7.0.1 |

> **¿Por qué ESLint 9 y no 10?** `eslint-plugin-react` y `eslint-plugin-jsx-a11y` todavía no declaran compatibilidad con ESLint 10. Por eso se usa la última versión 9.x, junto con `eslint-plugin-cypress` 6.x, compatible con ella.

---

## 3. Arquitectura

```mermaid
flowchart LR
  subgraph UI["UI (React + Tailwind)"]
    P["pages/<br/>orquestan"] --> C["components/<br/>layout · common · users · books · home"]
  end
  P --> H["hooks/<br/>useUsers · useBooksByGenre · useGenreParam…"]
  H -->|dispatch| T["Redux Toolkit<br/>createAsyncThunk + slices"]
  T -->|selectores memoizados| H
  T --> S["services/<br/>usersService · booksService…"]
  S --> HTTP["http.js<br/>ApiError tipado"]
  S --> GQL["graphqlClient.js"]
  GQL --> HTTP
  HTTP -->|"GET /api/*"| REST["MSW REST<br/>http.get"]
  HTTP -->|"POST /graphql"| GRAPH["MSW GraphQL<br/>graphql.link('/graphql')"]
  REST --> DB["mocks/db.js<br/>+ mocks/data/"]
  GRAPH --> DB
  H -. "?genero= (solo en la URL)" .- URL["React Router"]
```

| Capa | Responsabilidad | Archivos clave |
|---|---|---|
| **Páginas** | Solo orquestan: leen la URL, llaman hooks y componen subcomponentes (ninguna supera las 55 líneas). | `src/pages/*.jsx` |
| **Componentes** | Pequeños y de responsabilidad única; cada uno lleva un JSDoc que explica su función. | `src/components/**` |
| **Hooks** | Conectan la UI con Redux; `useAutoFetch` despacha al montar y **aborta en el cleanup**. | `src/hooks/*.js` |
| **Estado (Redux)** | Slices por dominio con `createAsyncThunk`, estados `idle/loading/succeeded/failed`, `condition` (caché) y errores serializables. | `src/features/**` |
| **Servicios** | Una función por endpoint u operación; reciben el `AbortSignal`. | `src/services/*Service.js` |
| **Cliente HTTP** | `request()` + `ApiError` (`status`, `code`, `message`); traduce 400/401/403/404/5xx, red, JSON malformado y respuesta sin `data`. | `src/services/http.js` |
| **Cliente GraphQL** | POST con `operationName` + `variables` (objetos reales); convierte el array `errors` y la falta de `data` en `ApiError`. | `src/services/graphqlClient.js` |
| **Mensajes** | Textos amigables centralizados por código de error. | `src/services/errorMessages.js` |
| **Backend mock** | Handlers MSW compartidos por el navegador, Jest y Cypress; datos en una sola fuente. | `src/mocks/**` |

**Flujo de una petición** (ejemplo `/libros?genero=fantasia`): `BooksPage` → `useGenreParam()` lee `fantasia` desde la URL → `useBooksByGenre('fantasia')` → `dispatch(fetchBooksByGenre({ genre }))` → `condition` verifica la caché → `booksService.getBooksByGenre` → `graphqlRequest({ operationName: 'BooksByGenre', variables: { genre, limit: 10 } })` → `POST /graphql` → handler `graphql.link('/graphql').query('BooksByGenre')` → `db.findBooksByGenre` → respuesta → reducer → selector → UI.

---

## 4. Estructura de carpetas

```text
EFT-Frontend/
├── README.md · guion.md   # documentación y guion del video
├── .nvmrc · .gitignore · .gitattributes · .nycrc.json
├── babel.config.cjs        # Babel solo para Jest (incluye el mapeo de import.meta.env)
├── jest.config.cjs         # jest-fixed-jsdom, moduleNameMapper, umbrales del 80 %
├── eslint.config.js        # flat config: react, react-hooks, jsx-a11y, jest, cypress
├── vite.config.js          # React + Tailwind + istanbul (solo con CYPRESS_COVERAGE=true)
├── cypress.config.js       # code-coverage + post-proceso de capturas
├── config/e2eInstrumenter.js  # instrumentador de cobertura E2E (ver Decisiones técnicas)
├── scripts/zip.mjs         # genera el zip de entrega (Node, sin git)
├── public/
│   ├── mockServiceWorker.js   # worker de MSW (se versiona: necesario al clonar)
│   └── favicon.svg            # logo propio
├── docs/capturas/          # capturas en móvil / tablet / desktop (npm run capturas)
├── cypress/
│   ├── e2e/                # 01-navegacion … 06-responsive (uno por flujo)
│   ├── capturas/           # spec que genera docs/capturas
│   └── support/            # mockBackend.js (handlers MSW → cy.intercept), commands.js, e2e.js
└── src/
    ├── main.jsx            # arranca MSW y luego monta la app
    ├── bootstrap.js        # startMocking(): worker en dev/preview/build; ?escenario solo en dev
    ├── index.css           # @import "tailwindcss" + @theme (identidad visual)
    ├── config/env.js       # ÚNICO acceso a import.meta.env
    ├── app/                # App (RouterProvider), routes (rutas como objetos), store
    ├── features/           # asyncEntry (helpers comunes) + slices y selectores por dominio
    ├── services/           # http, graphqlClient, queries, *Service, errorMessages
    ├── hooks/              # useAutoFetch, useUsers, useUser, useGenres, useBooksByGenre, useBook, useStats, useGenreParam
    ├── components/
    │   ├── layout/         # AppLayout, Navbar, Footer, Logo
    │   ├── common/         # PageHeader, LoadingState, ErrorState, EmptyState, Badge, StatCard, AsyncContent, ScenarioBanner
    │   ├── home/           # StatsOverview, QuickLinks
    │   ├── users/          # UserLoansList, UserCard, LoanList, LoanTable, LoanRow, LoanCardMobile, LoanStatusBadge, LoanSummary, UserDetail
    │   └── books/          # GenreFilter, LimitNotice, BookList, BookCard, CopiesIndicator, BorrowersList, BookDetail
    ├── pages/              # HomePage, UsersPage, UserDetailPage, BooksPage, BookDetailPage, NotFoundPage
    ├── utils/              # clock (inyectable), formatDate (es-CL), pluralize, loanStatus
    ├── mocks/
    │   ├── data/           # FUENTE ÚNICA: genres, books, users, loans, reference (fecha "hoy")
    │   ├── db.js           # consultas puras (copias calculadas, joins, resumen)
    │   ├── handlers.js     # createHandlers(): REST + GraphQL
    │   ├── scenarios.js    # resolveScenario() + createScenarioController()
    │   ├── browser.js      # setupWorker (navegador)
    │   └── server.js       # setupServer (Jest)
    ├── test-utils/         # renderWithProviders, renderApp, trackRequests, fixtures
    └── **/__tests__/       # pruebas Jest junto a cada capa
```

---

## 5. Requisitos previos, instalación y ejecución

**Requisitos:** Node.js **22.12 o superior** (recomendado **24 LTS**, ver `.nvmrc`) y npm 10 o superior. Para las pruebas E2E se usa Cypress, que descarga su binario automáticamente durante `npm ci` (se necesita internet la primera vez).

> Node 20 llegó al fin de su soporte en abril de 2026, y Vite 8 y Cypress 16 exigen Node 22 o superior. Por eso el piso es 22.12.

```bash
# 1. Clonar el repositorio
git clone https://github.com/<usuario>/<repositorio>.git
cd <repositorio>

# 2. Usar la versión de Node del proyecto (opcional, con nvm)
nvm use

# 3. Instalar dependencias exactas desde package-lock.json
npm ci

# 4. Levantar en modo desarrollo → http://localhost:5173
npm run dev
```

No se necesita ningún backend: MSW intercepta las peticiones en el navegador. Para el build de producción:

```bash
npm run build     # genera dist/
npm run preview   # sirve dist/ en http://localhost:4173 (MSW también se inicia aquí)
```

Para validar todo de una vez (lint, pruebas unitarias con cobertura, E2E con cobertura y build):

```bash
npm run verify
```

> `package.json` incluye `allowScripts` (npm 11) para autorizar solo los scripts de instalación de **cypress** (descarga del binario) y **msw**.

---

## 6. Scripts

| Script | Función |
|---|---|
| `npm run dev` | Vite en modo desarrollo (MSW + selector `?escenario=`). |
| `npm run build` | Build de producción en `dist/`. |
| `npm run preview` | Sirve el build en `http://localhost:4173`. |
| `npm run lint` | ESLint en todo el proyecto con `--max-warnings 0`. |
| `npm test` | Jest (pruebas unitarias e integración). |
| `npm run test:watch` | Jest en modo watch. |
| `npm run test:coverage` | Jest con cobertura y umbrales del 80 % → `coverage/unit/`. |
| `npm run build:e2e` | Build instrumentado con istanbul (`CYPRESS_COVERAGE=true`) en `dist-e2e/`. |
| `npm run preview:e2e` | Sirve `dist-e2e/` en el puerto 4173. |
| `npm run e2e` | `build:e2e` y luego Cypress headless con `start-server-and-test`. |
| `npm run e2e:open` | `build:e2e` y luego Cypress interactivo (para el video). |
| `npm run coverage:e2e` | Reporte nyc en `coverage/e2e/` + `nyc check-coverage --lines 70 --statements 70`. |
| `npm run capturas` | Genera las capturas de las vistas principales en 375, 768 y 1280 px en `docs/capturas/`. |
| `npm run verify` | `lint` → `test:coverage` → `e2e` → `coverage:e2e` → `build`. |
| `npm run zip` | Genera `Guiselle_Sepulveda_PFY2202_EFT_S9.zip`, sin `node_modules`, `dist`, `coverage`, `.nyc_output` ni artefactos de Cypress. |

---

## 7. API mock (REST + GraphQL)

Los handlers viven en `src/mocks/handlers.js` y se crean con `createHandlers({ today, scenario })`. Los usan **los tres entornos**:

- **Navegador**: `setupWorker` (`src/mocks/browser.js`), en dev, preview y build.
- **Jest**: `setupServer` (`src/mocks/server.js`).
- **Cypress**: `getResponse(handlers, request)` de MSW dentro de `cy.intercept` (`cypress/support/mockBackend.js`).

### REST

Todas las respuestas exitosas tienen la forma `{ "data": … }` y los errores, `{ "error": { "code", "message" } }`.

| Método | Endpoint | Respuesta | Errores | Lo consume |
|---|---|---|---|---|
| GET | `/api/users` | Usuarios con `loans[]` y `book { id, title, author, isbn }` embebido | — | `/usuarios` |
| GET | `/api/users/:id` | Detalle del usuario con sus préstamos | **400** si el id no cumple `^u\d+$`, **404** si no existe | `/usuarios/:id` |
| GET | `/api/genres` | `[{ id, name, bookCount }]` | — | Filtro de género e inicio |
| GET | `/api/stats` | `{ totalBooks, totalCopies, borrowedCopies, availableCopies, overdueLoans, activeUsers, totalUsers, totalGenres }` | — | Inicio |

### GraphQL (`POST /graphql`, fijado con `graphql.link('/graphql')`)

Schema equivalente (SDL):

```graphql
type Genre { id: ID! name: String! }
type Borrower { id: ID! name: String! loanDate: String! dueDate: String! }
type Book {
  id: ID!
  title: String!
  author: String!
  isbn: String!
  year: Int!
  genre: Genre!
  totalCopies: Int!
  borrowedCopies: Int!     # préstamos sin devolver (calculado)
  availableCopies: Int!    # totalCopies - borrowedCopies (calculado)
  currentBorrowers: [Borrower!]!
}
type BooksByGenreResult { genre: Genre! total: Int! limit: Int! books: [Book!]! }
type Query {
  booksByGenre(genre: String!, limit: Int = 10): BooksByGenreResult!
  book(id: ID!): Book
}
```

Consultas que usa la app (`src/services/queries.js`); todas declaran `operationName`:

```graphql
query BooksByGenre($genre: String!, $limit: Int = 10) {
  booksByGenre(genre: $genre, limit: $limit) {
    genre { id name }
    total
    limit
    books { id title author isbn borrowedCopies availableCopies currentBorrowers { id name loanDate dueDate } }
  }
}

query Book($id: ID!) {
  book(id: $id) { id title author isbn year totalCopies borrowedCopies availableCopies genre { id name } currentBorrowers { id name loanDate dueDate } }
}
```

Ejemplo de request real (pestaña Network):

```json
{ "operationName": "BooksByGenre", "query": "query BooksByGenre(…)", "variables": { "genre": "fantasia", "limit": 10 } }
```

Errores GraphQL (siempre con `data: null` y un array `errors`):

| Caso | `extensions.code` | Código en la app |
|---|---|---|
| `limit` > 10, < 1 o no entero | `BAD_USER_INPUT` | `BAD_REQUEST` |
| Género o libro inexistente | `NOT_FOUND` | `NOT_FOUND` |
| Cualquier otro error | p. ej. `INTERNAL_SERVER_ERROR` | `GRAPHQL_ERROR` |

### Códigos de error del cliente (`ApiError.code`)

`BAD_REQUEST` (400) · `UNAUTHORIZED` (401) · `FORBIDDEN` (403) · `NOT_FOUND` (404) · `SERVER_ERROR` (5xx) · `UNKNOWN` (otros) · `NETWORK_ERROR` · `ABORTED` · `INVALID_JSON` · `NO_DATA` · `GRAPHQL_ERROR`. Cada código tiene su título y descripción en `src/services/errorMessages.js`.

### Escenarios de error en vivo (solo desarrollo): `?escenario=`

| URL de ejemplo | Efecto |
|---|---|
| `http://localhost:5173/usuarios?escenario=400` | REST y GraphQL responden 400 |
| `…?escenario=401` | 401 |
| `…?escenario=404` | 404 |
| `…?escenario=500` | 500 |
| `…?escenario=network` | Error de red (`HttpResponse.error()`) |
| `http://localhost:5173/libros?genero=fantasia&escenario=graphql-error` | Solo GraphQL: array `errors` |

- `resolveScenario(search, isDev)` en `src/mocks/scenarios.js` es una **función pura y testeada**. Fuera de desarrollo siempre devuelve `null`, así que en preview y build el parámetro se ignora.
- Falla **el primer intento** de cada operación (incluida la ráfaga doble que genera `StrictMode` en desarrollo). Un **"Reintentar"** posterior responde con normalidad, lo que demuestra la recuperación.
- No usa `localStorage`: el escenario vive en memoria hasta recargar sin el parámetro. Mientras está activo, la app muestra un aviso.

### Datos mock (`src/mocks/data/`, fuente única)

- 15 usuarios (u15 sin préstamos), 45 libros (99 copias), 6 géneros y 40 préstamos.
- **Fantasía** tiene 13 libros (demuestra el límite de 10) y **Poesía**, 3.
- *El Dragón que Contaba Estrellas* (b05) tiene **0 copias disponibles** y hay varios libros sin préstamos (por ejemplo, *La Reina de Cristal*).
- Con la fecha de referencia **2026-12-19** hay 27 préstamos activos, 5 atrasados y 8 devueltos.
- ISBN-13 con dígito verificador válido (lo comprueba un test) e ids de tipo string.
- Las copias prestadas y disponibles **no se guardan**: se calculan en `db.js` a partir de los préstamos sin `returnDate`.
- "Hoy" sale de `src/utils/clock.js` (`clock.now()`): Jest lo mockea con `jest.spyOn` y Cypress lo fija con `cy.clock`.

---

## 8. Pruebas y cobertura

```bash
npm test                 # unitarias + integración
npm run test:coverage    # con cobertura → coverage/unit/index.html
npm run e2e              # E2E headless (build instrumentado + Cypress)
npm run coverage:e2e     # reporte E2E → coverage/e2e/index.html
npm run e2e:open         # Cypress interactivo
```

### Resultados reales (`npm run verify`)

| Tipo | Pruebas | Statements | Branches | Functions | Lines | Umbral |
|---|---|---|---|---|---|---|
| **Unitarias (Jest)** | 188 tests · 24 suites | **100 %** (467/467) | **100 %** (249/249) | **100 %** (213/213) | **100 %** (394/394) | 80 % global |
| **E2E (Cypress)** | 37 tests · 6 specs | **93,58 %** (321/343) | **77,57 %** (128/165) | **98,2 %** (164/167) | **93,77 %** (271/289) | 70 % lines/statements |

La cobertura unitaria **incluye `src/mocks/**` y `src/main.jsx`**. Solo se excluyen `src/test-utils/` y los propios tests. La E2E mide el código de la app que corre en el navegador; los mocks se ejecutan en el bridge de Cypress y ya están cubiertos al 100 % por las pruebas unitarias.

### Qué se prueba (Jest + RTL + MSW)

- **utils**: fechas es-CL, pluralización, estados de préstamo y reloj inyectable.
- **http.js**: todas las ramas (400, 401, 403, 404, 5xx, desconocido, red, abort, JSON malformado, sin `data`, cuerpo vacío).
- **graphqlClient**: `operationName` y `variables`, mapeo de `extensions.code`, `errors` sin mensaje, ausencia de `data`.
- **Handlers MSW**: forma de las respuestas, 400/404, límite 10, error por `limit > 10`, `Book` inexistente y todos los escenarios.
- **Datos**: integridad (ISBN válidos, referencias, casos borde exigidos).
- **Slices**: reducers, thunks contra MSW, `condition` (caché), `force` y **cancelación** (se verifica que el `AbortSignal` quedó `aborted` y que el estado no cambió).
- **Selectores** memoizados, componentes con RTL y páginas integradas con MSW.
- **Enrutamiento**: cada ruta, el NavLink activo y la 404, con `createMemoryRouter` y las mismas rutas de producción.
- **ErrorState + "Reintentar"** en REST y GraphQL, y el **bootstrap** (`startMocking` y `main.jsx`).

Buenas prácticas aplicadas:

- Sin `setTimeout` ni esperas fijas: se usa `findBy*` y `waitFor`.
- `afterEach` con `server.resetHandlers()`, `server.events.removeAllListeners()` y `jest.restoreAllMocks()`.
- Consultas por rol y texto accesible, sin `data-testid`.
- Nombres de tests en español.

### E2E (Cypress)

| Spec | Flujo |
|---|---|
| `01-navegacion.cy.js` | Todas las rutas, NavLink activo, logo, historial y 404 |
| `02-usuarios-prestamos.cy.js` | `@getUsers` / `@getUser`; título, autor, ISBN, fechas y estados; detalle; 404 |
| `03-filtro-genero.cy.js` | `@getGenres`, `@gqlBooksByGenre` (operationName y variables); `?genero=`; límite 10; copias y prestatarios; caché |
| `04-detalle-libro.cy.js` | `@gqlBook`; libro sin copias; libro sin préstamos; navegación cruzada |
| `05-errores-reintento.cy.js` | 400, 401, 404 y 500 REST; red (REST y GraphQL); `errors` GraphQL; 500 GraphQL; géneros → **Reintentar** |
| `06-responsive.cy.js` | 375, 768 y 1280 px: menú, tabla o tarjetas, columnas, sin scroll horizontal |

- Cada spec es independiente (hace su propio `cy.visit` con `cy.visitApp`).
- `cy.clock` fija la fecha de referencia.
- Las aserciones **derivan de `src/mocks/data` y `src/mocks/db.js`**, y se formatean con las mismas utilidades de la app (`formatDate`, `pluralize`, `getLoanStatus`). No hay cantidades fijas.



##  Capturas

Generadas con `npm run capturas` (Cypress sobre el build de producción).

| Vista | Móvil (375 px) | Tablet (768 px) | Desktop (1280 px) |
|---|---|---|---|
| Inicio | [ver](docs/capturas/inicio-movil.png) | [ver](docs/capturas/inicio-tablet.png) | [ver](docs/capturas/inicio-desktop.png) |
| Usuarios y préstamos | [ver](docs/capturas/usuarios-movil.png) | [ver](docs/capturas/usuarios-tablet.png) | [ver](docs/capturas/usuarios-desktop.png) |
| Detalle de usuario | [ver](docs/capturas/detalle-usuario-movil.png) | [ver](docs/capturas/detalle-usuario-tablet.png) | [ver](docs/capturas/detalle-usuario-desktop.png) |
| Libros por género | [ver](docs/capturas/libros-genero-movil.png) | [ver](docs/capturas/libros-genero-tablet.png) | [ver](docs/capturas/libros-genero-desktop.png) |
| Detalle de libro | [ver](docs/capturas/detalle-libro-movil.png) | [ver](docs/capturas/detalle-libro-tablet.png) | [ver](docs/capturas/detalle-libro-desktop.png) |

<p>
  <img src="docs/capturas/libros-genero-desktop.png" alt="Libros de Fantasía en desktop con el límite de 10" width="62%" />
  <img src="docs/capturas/usuarios-movil.png" alt="Préstamos en tarjetas apiladas en móvil" width="22%" />
</p>

---

