# Pre-entrega N° 5 — Programación Backend II (Coderhouse)
## API REST de Gestión de Eventos con Autenticación JWT y Control de Acceso Basado en Roles (RBAC)

| Ficha Técnica | Detalle |
| :--- | :--- |
| **Curso** | Programación Backend II: Diseño y Arquitectura Backend |
| **Institución** | Coderhouse |
| **Entrega** | Pre-entrega N° 5 — Seguridad, Autenticación y Autorización (RBAC) |
| **Alumno** | Rodrigo |
| **Arquitectura** | N-Capas (`Router ➔ Controller ➔ Service ➔ Repository ➔ DAO`) |
| **Base de Datos** | MongoDB + Mongoose ODM |

---

## Descripción del Proyecto

Backend profesional desarrollado en **Node.js** y **Express** para la gestión integral de eventos, diseñado bajo una arquitectura modular en **N-Capas**. La aplicación implementa flujos completos de registro e inicio de sesión mediante **JSON Web Tokens (JWT)** transportados en cookies (`currentUser`), encriptación unidireccional de contraseñas con **bcrypt**, y un sistema de autorización de doble nivel:

1. **Control de Acceso Basado en Roles (RBAC):** Middleware `authorize(...roles)` que restringe el acceso a rutas protegidas según el rol del usuario (`user`, `organizer`, `admin`).
2. **Validación de Propiedad de Recursos (Ownership):** Verificación en la capa de controlador/servicio que garantiza que un usuario con rol `organizer` únicamente pueda modificar los eventos creados por su propia cuenta, mientras que el rol `admin` posee privilegios globales sobre cualquier recurso.

---

## Stack Tecnológico

* **Runtime & Framework:** Node.js, Express.js
* **Persistencia & ODM:** MongoDB (Local / Compass), Mongoose
* **Autenticación & Seguridad:** `jsonwebtoken` (JWT), `bcrypt`, `cookie-parser`, `dotenv`
* **Herramientas de Desarrollo y Testing:** Visual Studio Code, Thunder Client, MongoDB Compass, Git & GitHub

---

## Arquitectura en N-Capas y Estructura de Directorios

El flujo de cada petición HTTP atraviesa capas estrictamente desacopladas para garantizar escalabilidad, mantenibilidad y separación de responsabilidades:

```text
Cliente (Thunder Client)
   │
   ▼
[ Router ] ──► Define endpoints y aplica middlewares (authMiddleware, authorize)
   │
   ▼
[ Controller ] ──► Gestiona req/res, códigos HTTP y verifica propiedad del recurso
   │
   ▼
[ Service ] ──► Ejecuta la lógica de negocio, hashing y generación de tokens JWT
   │
   ▼
[ Repository ] ──► Abstrae el dominio de negocio frente a la persistencia
   │
   ▼
[ DAO ] ──► Ejecuta operaciones CRUD directas sobre MongoDB mediante Mongoose
```

### Árbol de Directorios del Proyecto

```text
back-end-2-preentrega-5/
├── evidencias/                     # Capturas de validación funcional en Thunder Client (1.png a 7.png)
├── src/
│   ├── config/
│   │   └── db.config.js            # Conexión a MongoDB mediante Mongoose
│   ├── controllers/
│   │   ├── sessions.controller.js  # Controladores de registro, login y emisión de cookies JWT
│   │   └── events.controller.js    # Controladores CRUD de eventos y validación de propiedad
│   ├── dao/
│   │   ├── users.dao.js            # Operaciones de base de datos para la colección users
│   │   └── events.dao.js           # Operaciones de base de datos para la colección events
│   ├── middlewares/
│   │   ├── auth.middleware.js      # Verificación de token JWT desde cookie currentUser (401)
│   │   └── authorize.middleware.js # Validación de roles permitidos por ruta (403)
│   ├── models/
│   │   ├── user.model.js           # Esquema Mongoose de Usuario (roles y credenciales)
│   │   └── event.model.js          # Esquema Mongoose de Evento (datos y referencia al creador)
│   ├── repositories/
│   │   ├── users.repository.js     # Capa intermedia de acceso a datos de usuarios
│   │   └── events.repository.js    # Capa intermedia de acceso a datos de eventos
│   ├── routes/
│   │   ├── sessions.routes.js      # Rutas /api/sessions (register, login)
│   │   └── events.routes.js        # Rutas /api/events (GET, POST, PUT /:id)
│   ├── services/
│   │   ├── sessions.service.js     # Lógica de registro, validación de hash bcrypt y firma JWT
│   │   └── events.service.js       # Lógica de creación, consulta y actualización de eventos
│   └── app.js                      # Configuración de Express, middlewares globales y montaje de rutas
├── .env                            # Variables de entorno locales (no versionado)
├── package.json                    # Dependencias y scripts de ejecución
└── README.md                       # Documentación técnica y evidencias de validación
```

### Responsabilidad de cada Capa

* **Routes (`src/routes`):** Mapea las rutas HTTP y encadena los middlewares de seguridad antes de delegar al controlador (`authMiddleware` para validar identidad y `authorize('organizer', 'admin')` para validar permisos).
* **Middlewares (`src/middlewares`):**
  * `authMiddleware`: Extrae el JWT de `req.cookies.currentUser`, verifica su firma con `JWT_SECRET` e inyecta el payload decodificado en `req.user`. Si no existe o expiró, responde `401 Unauthorized`.
  * `authorize`: Evalúa si `req.user.role` está incluido dentro de los roles autorizados para el endpoint. Si no cumple, responde `403 Forbidden`.
* **Controllers (`src/controllers`):** Extrae parámetros y cuerpos de petición (`req.body`, `req.params`), invoca los servicios correspondientes, valida que el `organizer` sea propietario del evento antes de editarlo y retorna respuestas JSON estandarizadas (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
* **Services (`src/services`):** Contiene las reglas de negocio puras: verificación de correos duplicados, encriptación de contraseñas con `bcrypt.hashSync`, comparación con `bcrypt.compareSync` y firma de tokens con `jwt.sign`.
* **Repositories (`src/repositories`):** Desacopla la lógica de negocio de los detalles específicos del motor de base de datos, comunicando la capa de servicios con los DAOs.
* **DAO & Models (`src/dao`, `src/models`):** Define los esquemas estricto de Mongoose (`User` y `Event`) y ejecuta las consultas directamente contra MongoDB.

---

## Modelos de Datos (Mongoose)

### Colección `users`
* `first_name` (`String`, requerido): Nombre del usuario.
* `last_name` (`String`, requerido): Apellido del usuario.
* `email` (`String`, requerido, único): Correo electrónico usado como identificador de acceso.
* `password` (`String`, requerido): Contraseña encriptada mediante `bcrypt`.
* `role` (`String`, enum: `['user', 'organizer', 'admin']`, default: `'user'`): Rol asignado para el control de acceso RBAC.
* `timestamps`: Genera automáticamente `createdAt` y `updatedAt`.

### Colección `events`
* `title` (`String`, requerido): Título del evento.
* `description` (`String`, requerido): Descripción detallada del evento.
* `date` (`Date`, requerido): Fecha y hora programada en formato ISO 8601.
* `capacity` (`Number`, requerido): Cupo máximo de asistentes.
* `organizer` (`ObjectId`, ref: `'User'`): Referencia al usuario creador del evento para validación de propiedad.
* `timestamps`: Genera automáticamente `createdAt` y `updatedAt`.

---

## Instalación y Puesta en Marcha

### 1. Clonar el repositorio e instalar dependencias
```bash
git clone <URL_DEL_REPOSITORIO>
cd <NOMBRE_DE_LA_CARPETA>
npm install
```

### 2. Configurar variables de entorno
Crear un archivo `.env` en la raíz del proyecto con la siguiente estructura:
```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017
JWT_SECRET=tu_super_clave_secreta_aqui
JWT_EXPIRES_IN=1h
```

### 3. Iniciar el servidor
```bash
npm run dev
```
El servidor quedará escuchando en `http://localhost:3000` conectado a la instancia local de MongoDB (`test`).

---

## Documentación de Endpoints (API REST)

### Resumen General de Rutas

| Recurso | Método | Endpoint | Autenticación | Roles Permitidos | Códigos de Respuesta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Sesiones** | `POST` | `/api/sessions/register` | No (Público) | Todos (crea `user`) | `201`, `400`, `409` |
| **Sesiones** | `POST` | `/api/sessions/login` | No (Público) | Todos | `200`, `401` |
| **Eventos** | `GET` | `/api/events` | No (Público) | Todos | `200` |
| **Eventos** | `POST` | `/api/events` | Sí (Cookie JWT) | `organizer`, `admin` | `201`, `401`, `403` |
| **Eventos** | `PUT` | `/api/events/:id` | Sí (Cookie JWT) | `organizer` (dueño), `admin` | `200`, `401`, `403`, `404` |

### Ejemplos de Peticiones y Respuestas

#### 1. Registro de Usuario (`POST /api/sessions/register`)
* **Request Body:**
```json
{
  "first_name": "Organizador",
  "last_name": "A",
  "email": "orga2@test.com",
  "password": "123"
}
```
* **Response (`201 Created`):** Crea el usuario con `role: "user"` por defecto y contraseña hasheada. Si el correo ya existe, devuelve `409 Conflict` (`"El email ya está registrado"`).

#### 2. Inicio de Sesión (`POST /api/sessions/login`)
* **Request Body:**
```json
{
  "email": "orga2@test.com",
  "password": "123"
}
```
* **Response (`200 OK`):** Autentica las credenciales y adjunta la cookie HTTP `currentUser` con el JWT firmado. Si las credenciales no coinciden, responde `401 Unauthorized` (`"Credenciales inválidas"`).

#### 3. Creación de Evento (`POST /api/events`)
* **Headers requeridos:** Cookie `currentUser=<TOKEN_JWT>` (rol `organizer` o `admin`).
* **Request Body:**
```json
{
  "title": "Taller de Node.js",
  "description": "Evento creado por Organizador A",
  "date": "2026-12-15T18:00:00.000Z",
  "capacity": 50
}
```
* **Response (`201 Created`):** Retorna el documento del evento creado junto con su `_id` generado en MongoDB.

#### 4. Modificación de Evento (`PUT /api/events/:id`)
* **Headers requeridos:** Cookie `currentUser=<TOKEN_JWT>`.
* **Request Body:**
```json
{
  "title": "Taller de Node.js Avanzado",
  "capacity": 80
}
```
* **Response:**
  * `200 OK`: Si quien edita es el `organizer` creador del evento o un usuario con rol `admin`.
  * `403 Forbidden`: Si quien intenta editar es un `user` común o un `organizer` distinto al creador del evento.

---

## Matriz de Control de Acceso (RBAC) y Propiedad

| Acción / Endpoint | Sin Sesión | Rol `user` | Rol `organizer` (Evento Propio) | Rol `organizer` (Evento Ajeno) | Rol `admin` (Cualquier Evento) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`GET /api/events`** (Listar) | `200 OK` | `200 OK` | `200 OK` | `200 OK` | `200 OK` |
| **`POST /api/events`** (Crear) | `401 Unauthorized` | `403 Forbidden` | `201 Created` | `201 Created` | `201 Created` |
| **`PUT /api/events/:id`** (Editar) | `401 Unauthorized` | `403 Forbidden` | `200 OK` | `403 Forbidden` | `200 OK` |

---

## Evidencias

### 1. Registro y autenticación de usuarios (`201 Created` / `200 OK`)
Validación del registro de usuarios en MongoDB con encriptación de contraseña mediante `bcrypt` y generación de sesión mediante token JWT.
![Evidencia 1](./evidencias/1.png)

### 2. Creación de evento con rol `organizer` (`201 Created`)
El usuario autenticado con rol `organizer` (Organizador A) crea exitosamente un nuevo evento a través de `POST /api/events`, obteniendo código `201 Created` y el `_id` del recurso.
![Evidencia 2](./evidencias/2.png)

### 3. Bloqueo a otro `organizer` sobre un evento ajeno (`403 Forbidden`)
Un segundo usuario con rol `organizer` (Organizador B) intenta modificar el evento perteneciente a Organizador A mediante `PUT /api/events/:id` y es rechazado por la validación de propiedad con `403 Forbidden`.
![Evidencia 3](./evidencias/3.png)

### 4. Edición de evento propio por su creador (`200 OK`)
Organizador A inicia sesión nuevamente y actualiza los datos de su propio evento en `PUT /api/events/:id`, confirmando la autorización por propiedad con estado `200 OK`.
![Evidencia 4](./evidencias/4.png)

### 5. Bloqueo a rol `user` al intentar crear un evento (`403 Forbidden`)
Un usuario estándar registrado con rol `user` intenta ejecutar `POST /api/events` y es bloqueado por el middleware `authorize` con `403 Forbidden` (`"No tenés permisos para realizar esta acción"`).
![Evidencia 5](./evidencias/5.png)

### 6. Consulta de eventos permitida para rol `user` (`200 OK`)
El mismo usuario con rol `user` consulta el listado público de eventos mediante `GET /api/events`, obteniendo correctamente la respuesta `200 OK`.
![Evidencia 6](./evidencias/6.png)

### 7. Edición de evento ajeno por rol `admin` (`200 OK`)
Un usuario con rol `admin` autenticado ejecuta `PUT /api/events/:id` sobre el evento creado por Organizador A y logra modificarlo exitosamente con estado `200 OK`, verificando los privilegios administrativos globales.
![Evidencia 7](./evidencias/7.png)