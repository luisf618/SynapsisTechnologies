# 8. Vista de implementación

Dec 2, 2026 · @brian

## 8.1. Visión general

La Vista de Implementación describe cómo se organizan y construyen los componentes del sistema de gestión clínica y terapéutica de CIMA. El diseño propone un monorepo con siete capas. Los clientes web y móvil consumen la API REST mediante WSO2 API Manager, que enruta cada petición al microservicio responsable. Cada microservicio NestJS ejecuta los casos de uso de un módulo funcional, aplica los permisos y persiste sus datos en su propio esquema de PostgreSQL.

### Capas de software y tecnologías

- **Presentación.** React, Vite y TypeScript para la aplicación interna, el formulario público y el portal del Representante. React Native, Expo y TypeScript para la aplicación móvil. El alcance móvil inicial propuesto comprende las consultas del Representante descritas en la sección 8.2 de la especificación de casos de uso.
- **Negocio.** Node.js, NestJS y TypeScript para implementar siete microservicios, uno por módulo funcional y uno para recordatorios. Se comunican de forma síncrona por REST y de forma asíncrona mediante eventos en RabbitMQ. WSO2 API Manager publica la API, aplica políticas por recurso y enruta al backend mediante el contrato OpenAPI.
- **Plataforma.** npm workspaces, ESLint y Prettier para gestionar dependencias y comprobaciones de calidad en el monorepo.
- **Infraestructura.** Docker y Docker Compose para el entorno de desarrollo. Adaptadores para LLM, RAG y WhatsApp, y un proceso de temporización para recordatorios.
- **Datos.** PostgreSQL, migraciones SQL, almacenamiento documental y pgvector para búsqueda por similitud de los fragmentos autorizados que utiliza el RAG.
- **Compartidos.** Paquetes TypeScript con contratos y validaciones reutilizables entre los clientes y el backend.
- **DevOps.** GitHub Actions para comprobar, construir y publicar artefactos. Expo EAS Build para generar los binarios móviles.

React Native y WSO2 API Manager son requisitos del proyecto. PostgreSQL procede del modelo de datos. La selección de herramientas de integración, sus artefactos y el alcance móvil inicial son propuestas de implementación para CIMA.

### Integración de aplicaciones

La propuesta de ELEKS orienta la gestión centralizada de APIs e identidad, la comunicación asíncrona, la transformación de datos y el despliegue de contenedores. CIMA aplica estas responsabilidades al portal, la app móvil, los recordatorios y el RAG. La capa de negocio se organiza en microservicios NestJS, uno por módulo funcional de la especificación (F1–F4, S1, S2) más el servicio de recordatorios (§8.1). Cada servicio se construye como una imagen Docker propia, se despliega de forma independiente, expone un contrato REST versionado y es dueño de un esquema de PostgreSQL. Los cambios que afectan a varios módulos se propagan mediante eventos publicados en RabbitMQ.

## 8.2. Estructura de componentes de desarrollo

Los componentes de cada capa se vinculan a los artefactos físicos que se propone versionar o generar durante la construcción.

### 1. Capa de Presentación (clients/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **aplicacion-interna/** | dist/aplicacion-interna/ · HTML, CSS y JS | Interfaz web React, TypeScript y Vite para Secretaría, Coordinación y Terapeutas, según su rol. Consume la API interna mediante WSO2. |
| **formulario-solicitud/** | dist/formulario-solicitud/ · HTML, CSS y JS | Formulario web React, TypeScript y Vite. Envía la solicitud de atención sin cuenta al recurso público de WSO2 (CU-01). |
| **portal-representante/** | dist/portal-representante/ · HTML, CSS y JS | Portal web React, TypeScript y Vite. Consume a través de WSO2 las consultas habilitadas para el representado (§8.2). |
| **app-movil/** | app-release.aab · app-pruebas.apk · app-release.ipa si se incluye iOS | Aplicación React Native con Expo y TypeScript. Alcance inicial propuesto: consultas del Representante ya definidas en §8.2. Consume la misma API del portal mediante WSO2. |

### 2. Capa de Negocio (services/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **admisiones-service/** | Imagen Docker cima-admisiones · esquema admisiones | Registra solicitudes y entrevistas iniciales, datos clínicos y escolares, representantes, consentimientos y apertura del expediente. Programa las citas de todos los módulos (CU-01 a CU-04). |
| **planes-service/** | Imagen Docker cima-planes · esquema planes · esquema rag | Gestiona áreas, objetivos, actividades, aprobación y horario terapéutico. Coordina las propuestas opcionales del LLM y el RAG y registra su revisión profesional (CU-05 a CU-07). |
| **sesiones-service/** | Imagen Docker cima-sesiones · esquema sesiones | Genera las sesiones a partir del horario, registra asistencia, desempeño, incidentes y reprogramaciones. Gestiona tareas en casa y el trabajo con la institución educativa (CU-08 a CU-10). |
| **seguimiento-service/** | Imagen Docker cima-seguimiento · esquema seguimiento | Gestiona estudios de caso, acuerdos, informes y altas. Publica los eventos que cierran áreas, ajustan el plan y cierran el expediente (CU-11 y CU-12). |
| **recursos-service/** | Imagen Docker cima-recursos · esquema recursos | Gestiona profesionales, espacios, material didáctico, disponibilidad, ausencias y préstamos (CU-13 y CU-14). |
| **pagos-service/** | Imagen Docker cima-pagos · esquema pagos · reporte mensual .xlsx y .csv | Registra pagadores, pagos, abonos y comprobantes. Consulta saldos pendientes y genera el reporte de ingresos. El flujo registra pagos realizados fuera de CIMA (CU-15 y CU-16). |
| **recordatorios-service/** | Imagen Docker cima-recordatorios · esquema recordatorios | Escucha los eventos de programación, genera, anula o reemplaza recordatorios, incluye el temporizador y el consumidor que envía por WhatsApp y registra el resultado. Los mensajes contienen fecha, hora y lugar, sin datos clínicos (§8.1). |
| **api-gateway/** | openapi/\*.yaml (un contrato por servicio) · paquete de API exportado | WSO2 API Manager publica y versiona las APIs REST sobre HTTPS/JSON, valida el acceso a recursos protegidos y enruta cada ruta al microservicio responsable. Registra metadatos operativos sin contenido clínico. |

**Comunicación entre microservicios.** Cada servicio es dueño de sus datos y ningún servicio lee las tablas de otro. Cuando un servicio necesita un dato de otro en el momento, lo pide por REST dentro de la red interna (por ejemplo, sesiones-service consulta el horario a planes-service). Cuando algo ocurre y otros servicios deben reaccionar, se publica un evento en RabbitMQ:

| Evento | Publica | Escuchan | Efecto |
| --- | --- | --- | --- |
| CitaProgramada, CitaCancelada | admisiones-service | recordatorios-service | Genera o anula recordatorios |
| HorarioRegistrado | planes-service | sesiones-service | Genera las sesiones del período |
| SesionProgramada, SesionReprogramada | sesiones-service | recordatorios-service | Genera o reemplaza el recordatorio |
| EstudioCasoProgramado | seguimiento-service | recordatorios-service | Recordatorio a los participantes |
| ObjetivoEvaluado, AjustePlanSolicitado | seguimiento-service | planes-service | Registra el cumplimiento y crea la versión ajustada del plan |
| AltaRegistrada | seguimiento-service | planes-service, admisiones-service | Cierra las áreas; con alta general, cierra el expediente |
| AusenciaRegistrada | recursos-service | sesiones-service | Marca las sesiones afectadas como pendientes de reprogramación |

### 3. Capa de Plataforma (platform/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **entorno-desarrollo/** | package.json · package-lock.json · tsconfig.base.json | Node.js y npm workspaces para instalar dependencias y desarrollar clientes, backend y paquetes compartidos en el monorepo. |
| **estandares-codigo/** | eslint.config.js · .prettierrc · .editorconfig | ESLint y Prettier para comprobaciones de código y formato coherentes entre módulos. |

### 4. Capa de Infraestructura (infrastructure/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **ejecucion/** | Dockerfile base · compose.yaml | Docker y Docker Compose ejecutan los siete microservicios, WSO2 API Manager, RabbitMQ y PostgreSQL con pgvector en desarrollo. El destino productivo se define en la vista de despliegue. |
| **configuracion-entornos/** | .env.example · parametros-entorno.md | Documenta los parámetros de conexión de cada servicio a su esquema de PostgreSQL, al almacenamiento documental, a RabbitMQ y a los servicios externos. La plantilla contiene nombres de variables y valores de ejemplo. |
| **integraciones-externas/** | Adaptadores LLM, RAG y WhatsApp | Puntos de integración usados por planes-service (LLM y RAG) y recordatorios-service (WhatsApp). Los proveedores de LLM y RAG quedan por definir. WhatsApp es el canal de notificación especificado. |
| **temporizacion/** | Configuración de la tarea programada de recordatorios-service | Activa el envío a la hora registrada. La implementación concreta del temporizador queda por definir (§8.1). |
| **gateway-wso2/** | Imagen de WSO2 API Manager · deployment.toml | Ejecuta el gateway de API. Sus parámetros por entorno apuntan a cada microservicio y configuran el acceso según el recurso. |
| **proxy-inverso/** | nginx.conf · imagen NGINX | Punto de entrada HTTPS para los clientes web y WSO2 API Manager. Enruta tráfico y puede balancear réplicas del gateway cuando se desplieguen. |
| **identidad/** | Imagen WSO2 Identity Server · configuración de clientes OIDC y roles | Autentica a los usuarios de las aplicaciones web y móvil y emite tokens. Los permisos sobre expedientes, pacientes y áreas se aplican en cada microservicio con la librería compartida acceso-y-permisos. |
| **mensajeria/** | Imagen RabbitMQ · intercambio cima.eventos · colas de eventos y de recordatorios | Transporta los eventos entre microservicios y los trabajos de recordatorio. Cada consumidor usa el identificador del mensaje para no procesarlo dos veces y los mensajes fallidos se reintentan. |
| **orquestacion/** | Manifiestos Kubernetes por servicio · archivos Terraform .tf | Opción de despliegue a validar. Los manifiestos describen cada microservicio como una carga independiente y Terraform versiona el aprovisionamiento. Docker Compose se conserva para desarrollo local. |

### 5. Capa de Datos (data/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **postgresql/** | migrations/\<servicio>/\*.sql | Implementa el modelo de datos de CIMA en PostgreSQL con un esquema por microservicio (admisiones, planes, sesiones, seguimiento, recursos, pagos, recordatorios). Las llaves foráneas se mantienen dentro de cada esquema; las referencias a otro servicio se guardan como identificador. Las migraciones de cada servicio se versionan en su carpeta. |
| **almacenamiento-documental/** | politica-almacenamiento.md · estructura-archivos.md | Define la organización de documentos previos y comprobantes adjuntos, con referencias desde sus registros. Incluye acceso por permisos, cifrado y conservación (CU-02, CU-15 y RNF-07). |
| **auditoria/** | Migraciones del esquema auditoria · reglas-auditoria.md | Define el registro de accesos y modificaciones que escriben todos los servicios mediante la librería acceso-y-permisos, y las restricciones que impiden cambios por los roles ordinarios (RNF-06). |
| **indice-rag/** | Migración SQL para pgvector · esquema rag · tabla de fragmentos y embeddings | Almacena fragmentos autorizados y sus vectores para recuperar contexto por similitud. Lo usa planes-service. Los planes de otros pacientes se incorporan solo con autorización y seudonimización (RNF-09). |
| **flujo-datos-rag/** | Tarea de ingesta · configuración de extracción y transformación | Extrae contenido autorizado, prepara fragmentos, genera embeddings y actualiza el esquema rag de PostgreSQL con pgvector. Aplica autorización y seudonimización a los planes de otros pacientes (RNF-09). |

### 6. Capa de Compartidos (shared/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **contratos/** | Paquete cima-contratos · contratos de solicitudes y respuestas | Comparte las estructuras de intercambio entre clientes y microservicios para mantener compatibilidad en formularios, consultas y respuestas. |
| **validaciones/** | Paquete cima-validaciones · reglas reutilizables | Centraliza validaciones comunes para cédula, RUC y formatos de comprobantes. Las reglas de cada proceso permanecen en su microservicio. |
| **acceso-y-permisos/** | Paquete cima-acceso (módulo NestJS) | Librería que importan todos los microservicios. Lee el token emitido por WSO2 Identity Server, comprueba el rol y el acceso a cada recurso clínico y registra la auditoría. Así la regla de permisos se escribe una sola vez. |
| **eventos/** | Paquete cima-eventos · esquema de cada evento | Define el nombre y los datos de cada evento (CitaProgramada, AltaRegistrada…) para que el servicio que publica y los que escuchan usen el mismo formato. |

### 7. Capa de DevOps (ci-cd/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **integracion-continua/** | .github/workflows/verificar.yml | GitHub Actions ejecuta ESLint, pruebas y validación de los contratos OpenAPI y de eventos al integrar cambios. |
| **construccion/** | .github/workflows/construir.yml · eas.json | Genera los archivos web de Vite y una imagen Docker por microservicio; solo reconstruye los servicios cuyos archivos cambiaron. Los perfiles de Expo EAS Build generan los binarios móviles. |
| **despliegue/** | .github/workflows/desplegar.yml · paquete de API WSO2 | Publica los clientes y cada microservicio de forma independiente, ejecuta las migraciones de su esquema y despliega la revisión de la API en WSO2. La distribución móvil usa el canal que defina el proyecto. |
| **observabilidad/** | Configuración de métricas y registros · pruebas de integración | Comprueba contratos y flujos entre gateway, identidad, microservicios, RabbitMQ y servicios externos. Mide latencia, errores y reintentos por servicio. Los registros operativos excluyen datos clínicos. |

### Publicación de la API y uso del RAG

NGINX recibe las conexiones HTTPS y dirige las llamadas a WSO2 API Manager. WSO2 Identity Server autentica mediante OpenID Connect y el gateway valida los tokens en las rutas protegidas. El formulario público conserva su recurso sin cuenta. Cada microservicio aplica los permisos sobre el recurso solicitado y registra la auditoría de accesos y cambios mediante la librería compartida acceso-y-permisos.

El RAG genera el embedding de la consulta y recupera fragmentos permitidos mediante pgvector. El LLM utiliza esos fragmentos para elaborar una propuesta que revisa un profesional (RNF-08). Los planes de otros pacientes se incluyen únicamente con autorización y seudonimización (RNF-09). El modelo de embeddings y los proveedores de IA y almacenamiento documental quedan por definir.

Para recordatorios, recordatorios-service escucha los eventos de programación de los demás servicios; a la hora indicada su temporizador publica un trabajo en RabbitMQ y su consumidor lo envía mediante el adaptador de WhatsApp. El estado del recordatorio se registra en el esquema recordatorios de PostgreSQL. En el RAG, la tarea de ingesta prepara los fragmentos y la búsqueda se limita a los datos permitidos. Las propuestas del LLM requieren revisión profesional.

La integración se implementa por etapas: primero los contratos OpenAPI, la identidad, la librería de permisos y admisiones-service, del que dependen los demás; luego se incorporan los otros microservicios y sus eventos. Después se incorporan los recordatorios y el RAG, con pruebas de contrato, permisos, reintentos y manejo de fallos. GitHub Actions automatiza la verificación. Compose permite probar los contenedores localmente antes de evaluar Kubernetes y Terraform.

## 8.3. Estructura detallada del repositorio

El árbol muestra la estructura propuesta del monorepo. Los clientes y el backend se construyen a partir de los paquetes del repositorio. Los contratos de API y las migraciones se versionan con el código.

```text
cima/
├── clients/                       # [CAPA 1: PRESENTACIÓN]
│   ├── aplicacion-interna/        # React, Vite
│   ├── formulario-solicitud/      # React, Vite
│   ├── portal-representante/      # React, Vite
│   └── app-movil/                 # React Native, Expo
│       ├── src/
│       └── eas.json
├── services/                      # [CAPA 2: NEGOCIO] microservicios NestJS
│   ├── admisiones-service/        # F1 · CU-01 a CU-04
│   │   ├── src/
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── planes-service/            # F2 · CU-05 a CU-07, propuestas IA
│   ├── sesiones-service/          # F3 · CU-08 a CU-10
│   ├── seguimiento-service/       # F4 · CU-11 y CU-12
│   ├── recursos-service/          # S1 · CU-13 y CU-14
│   ├── pagos-service/             # S2 · CU-15 y CU-16
│   ├── recordatorios-service/     # §8.1 · temporizador y envío
│   └── api-gateway/               # WSO2 API Manager
│       └── openapi/               # un contrato .yaml por servicio
├── platform/                      # [CAPA 3: PLATAFORMA]
│   ├── entorno-desarrollo/        # tsconfig.base.json
│   └── estandares-codigo/         # ESLint y Prettier
├── infrastructure/                # [CAPA 4: INFRAESTRUCTURA]
│   ├── ejecucion/                 # Dockerfile base y compose.yaml
│   ├── configuracion-entornos/    # .env.example
│   ├── proxy-inverso/             # nginx.conf
│   ├── identidad/                 # WSO2 Identity Server, OIDC
│   ├── mensajeria/                # RabbitMQ: eventos y recordatorios
│   ├── orquestacion/              # Manifiestos por servicio y Terraform
│   ├── gateway-wso2/              # deployment.toml
│   ├── integraciones-externas/    # Adaptadores LLM, RAG y WhatsApp
│   └── temporizacion/
├── data/                          # [CAPA 5: DATOS]
│   ├── postgresql/
│   │   └── migrations/            # una carpeta por esquema de servicio
│   ├── indice-rag/                # Migraciones de pgvector
│   ├── flujo-datos-rag/           # Tarea de ingesta
│   ├── almacenamiento-documental/
│   └── auditoria/
├── shared/                        # [CAPA 6: COMPARTIDOS]
│   ├── contratos/
│   ├── validaciones/
│   ├── acceso-y-permisos/         # librería de permisos y auditoría
│   └── eventos/                   # formato de cada evento
├── ci-cd/                         # [CAPA 7: DEVOPS]
│   └── observabilidad/            # Métricas y registros
├── .github/workflows/             # verificar, construir y desplegar por servicio
├── package.json                   # npm workspaces
└── package-lock.json
```

## 8.4. Diagrama de componentes de desarrollo

El diagrama muestra el recorrido de las solicitudes desde los clientes hasta los microservicios NestJS, la comunicación por eventos entre ellos y los flujos de identidad, recordatorios e indexación del RAG. La orquestación de contenedores se plantea como opción de despliegue.

**Figura 15**

*Diagrama de componentes de desarrollo de CIMA*

&#91;embedded content: Figura 15 · Diagrama de componentes de desarrollo de CIMA\]

Fuente: elaboración para CIMA a partir de su documentación y del modelo de integración de ELEKS.

Referencia: Dmytro Lukyanov, *The Executive's Guide to Enterprise Application Integration*, ELEKS. https://eleks.com/research/enterprise-application-integration/
