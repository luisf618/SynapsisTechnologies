# 8. Vista de implementación

Dec 2, 2026 · @brian

## 8.1. Visión general

La Vista de Implementación describe cómo se organizan y construyen los componentes del sistema de gestión clínica y terapéutica de CIMA. El diseño propone un monorepo con siete capas. Los clientes web y móvil consumen la API REST mediante WSO2 API Manager. NestJS ejecuta los casos de uso y aplica los permisos sobre los datos que persiste en PostgreSQL.

### Capas de software y tecnologías

- **Presentación.** React, Vite y TypeScript para la aplicación interna, el formulario público y el portal del Representante. React Native, Expo y TypeScript para la aplicación móvil. El alcance móvil inicial propuesto comprende las consultas del Representante descritas en la sección 8.2 de la especificación de casos de uso.
- **Negocio.** Node.js, NestJS y TypeScript para organizar los módulos y ejecutar los casos de uso. WSO2 API Manager publica la API, aplica políticas por recurso y enruta al backend mediante el contrato OpenAPI.
- **Plataforma.** npm workspaces, ESLint y Prettier para gestionar dependencias y comprobaciones de calidad en el monorepo.
- **Infraestructura.** Docker y Docker Compose para el entorno de desarrollo. Adaptadores para LLM, RAG y WhatsApp, y un proceso de temporización para recordatorios.
- **Datos.** PostgreSQL, migraciones SQL, almacenamiento documental y pgvector para búsqueda por similitud de los fragmentos autorizados que utiliza el RAG.
- **Compartidos.** Paquetes TypeScript con contratos y validaciones reutilizables entre los clientes y el backend.
- **DevOps.** GitHub Actions para comprobar, construir y publicar artefactos. Expo EAS Build para generar los binarios móviles.

React Native y WSO2 API Manager son requisitos del proyecto. PostgreSQL procede del modelo de datos. La selección de herramientas de integración, sus artefactos y el alcance móvil inicial son propuestas de implementación para CIMA.

### Integración de aplicaciones

La propuesta de ELEKS orienta la gestión centralizada de APIs e identidad, la comunicación asíncrona, la transformación de datos y el despliegue de contenedores. CIMA aplica estas responsabilidades al portal, la app móvil, los recordatorios y el RAG. Los módulos de negocio se agrupan en un backend NestJS con contratos REST versionados.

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
| **acceso-y-permisos/** | Módulo NestJS · configuración de roles y permisos | Comprueba el rol y el acceso a cada recurso clínico. Vincula la identidad emitida por WSO2 Identity Server con el usuario y sus relaciones dentro de CIMA. |
| **admisiones/** | Módulo admisiones en cima-backend | Registra solicitudes y entrevistas iniciales, datos clínicos y escolares, representantes, consentimientos y apertura del expediente (CU-01 a CU-04). |
| **planes-intervencion/** | Módulo planes-intervencion en cima-backend | Gestiona áreas, objetivos, actividades, aprobación y horario terapéutico. Coordina las propuestas opcionales del LLM y el RAG y registra su revisión profesional (CU-05 a CU-07). |
| **sesiones/** | Módulo sesiones en cima-backend | Registra asistencia, desempeño, incidentes y reprogramaciones. Gestiona tareas en casa, citas de capacitación y trabajo con la institución educativa (CU-08 a CU-10). |
| **seguimiento/** | Módulo seguimiento en cima-backend | Gestiona estudios de caso, acuerdos, cumplimiento de objetivos, informes, reajustes del plan y cierre del expediente por alta general (CU-11 y CU-12). |
| **recursos/** | Módulo recursos en cima-backend | Gestiona profesionales, espacios, material didáctico, disponibilidad y préstamos (CU-13 y CU-14). |
| **pagos/** | Módulo pagos en cima-backend · reporte mensual .xlsx y .csv | Registra pagadores, pagos, abonos y comprobantes. Consulta saldos pendientes y genera el reporte de ingresos. El flujo registra pagos realizados fuera de CIMA (CU-15 y CU-16). |
| **recordatorios/** | Módulo recordatorios en cima-backend | Genera, anula o reemplaza recordatorios. Coordina su envío programado y registra el resultado. Los mensajes por WhatsApp contienen fecha, hora y lugar, sin datos clínicos (§8.1). |
| **api-gateway/** | openapi.yaml · paquete de API exportado | WSO2 API Manager publica y versiona las APIs REST sobre HTTPS/JSON, valida el acceso a recursos protegidos y enruta a NestJS. Registra metadatos operativos sin contenido clínico. |

### 3. Capa de Plataforma (platform/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **entorno-desarrollo/** | package.json · package-lock.json · tsconfig.base.json | Node.js y npm workspaces para instalar dependencias y desarrollar clientes, backend y paquetes compartidos en el monorepo. |
| **estandares-codigo/** | eslint.config.js · .prettierrc · .editorconfig | ESLint y Prettier para comprobaciones de código y formato coherentes entre módulos. |

### 4. Capa de Infraestructura (infrastructure/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **ejecucion/** | Dockerfile · compose.yaml · imagen cima-backend | Docker y Docker Compose ejecutan NestJS, WSO2 API Manager y PostgreSQL con pgvector en desarrollo. El destino productivo se define en la vista de despliegue. |
| **configuracion-entornos/** | .env.example · parametros-entorno.md | Documenta los parámetros de conexión a PostgreSQL, almacenamiento documental y servicios externos. La plantilla contiene nombres de variables y valores de ejemplo. |
| **integraciones-externas/** | Adaptadores LLM, RAG y WhatsApp en la imagen cima-backend | Contiene los puntos de integración usados por planes y recordatorios. Los proveedores de LLM y RAG quedan por definir. WhatsApp es el canal de notificación especificado. |
| **temporizacion/** | Configuración del proceso o tarea programada de recordatorios | Activa el envío a la hora registrada. La implementación concreta del temporizador queda por definir (§8.1). |
| **gateway-wso2/** | Imagen de WSO2 API Manager · deployment.toml | Ejecuta el gateway de API. Sus parámetros por entorno apuntan a NestJS y configuran el acceso según el recurso. |
| **proxy-inverso/** | nginx.conf · imagen NGINX | Punto de entrada HTTPS para los clientes web y WSO2 API Manager. Enruta tráfico y puede balancear réplicas del gateway cuando se desplieguen. |
| **identidad/** | Imagen WSO2 Identity Server · configuración de clientes OIDC y roles | Autentica a los usuarios de las aplicaciones web y móvil y emite tokens. CIMA conserva los permisos sobre expedientes, pacientes y áreas en NestJS. |
| **mensajeria/** | Imagen RabbitMQ · configuración de colas y reintentos | Desacopla el temporizador del envío por WhatsApp. El consumidor registra el resultado y usa el identificador del recordatorio para evitar reenvíos al reprocesar un mensaje. |
| **orquestacion/** | Manifiestos Kubernetes · archivos Terraform .tf | Opción de despliegue a validar. Los manifiestos describen cargas en contenedores y Terraform versiona el aprovisionamiento. Docker Compose se conserva para desarrollo local. |

### 5. Capa de Datos (data/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **postgresql/** | schema.sql · migrations/\*.sql | Implementa el modelo de datos de CIMA en PostgreSQL. Las migraciones versionan tablas, claves, restricciones e índices. |
| **almacenamiento-documental/** | politica-almacenamiento.md · estructura-archivos.md | Define la organización de documentos previos y comprobantes adjuntos, con referencias desde sus registros. Incluye acceso por permisos, cifrado y conservación (CU-02, CU-15 y RNF-07). |
| **auditoria/** | Migraciones de tablas de auditoría · reglas-auditoria.md | Define el registro de accesos y modificaciones y las restricciones necesarias para impedir cambios por los roles ordinarios del sistema (RNF-06). |
| **indice-rag/** | Migración SQL para pgvector · esquema rag · tabla de fragmentos y embeddings | Almacena fragmentos autorizados y sus vectores para recuperar contexto por similitud. Los planes de otros pacientes se incorporan solo con autorización y seudonimización (RNF-09). |
| **flujo-datos-rag/** | Tarea de ingesta · configuración de extracción y transformación | Extrae contenido autorizado, prepara fragmentos, genera embeddings y actualiza el esquema rag de PostgreSQL con pgvector. Aplica autorización y seudonimización a los planes de otros pacientes (RNF-09). |

### 6. Capa de Compartidos (shared/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **contratos/** | Paquete cima-contratos · contratos de solicitudes y respuestas | Comparte las estructuras de intercambio entre clientes y backend para mantener compatibilidad en formularios, consultas y respuestas. |
| **validaciones/** | Paquete cima-validaciones · reglas reutilizables | Centraliza validaciones comunes para cédula, RUC y formatos de comprobantes. Las reglas de autorización y de cada proceso permanecen en el backend. |

### 7. Capa de DevOps (ci-cd/)

| Componente | Artefacto(s) físico(s) | Descripción del artefacto |
| --- | --- | --- |
| **integracion-continua/** | .github/workflows/verificar.yml | GitHub Actions ejecuta ESLint, pruebas y validación del contrato OpenAPI al integrar cambios. |
| **construccion/** | .github/workflows/construir.yml · eas.json | Genera los archivos web de Vite y la imagen Docker del backend. Los perfiles de Expo EAS Build generan los binarios móviles. |
| **despliegue/** | .github/workflows/desplegar.yml · paquete de API WSO2 | Publica los clientes y el backend, ejecuta migraciones y despliega la revisión de la API en WSO2. La distribución móvil usa el canal que defina el proyecto. |
| **observabilidad/** | Configuración de métricas y registros · pruebas de integración | Comprueba contratos y flujos entre gateway, identidad, backend y servicios externos. Mide latencia, errores y reintentos. Los registros operativos excluyen datos clínicos. |

### Publicación de la API y uso del RAG

NGINX recibe las conexiones HTTPS y dirige las llamadas a WSO2 API Manager. WSO2 Identity Server autentica mediante OpenID Connect y el gateway valida los tokens en las rutas protegidas. El formulario público conserva su recurso sin cuenta. NestJS aplica los permisos sobre cada recurso solicitado y mantiene la auditoría de accesos y cambios exigida por CIMA.

El RAG genera el embedding de la consulta y recupera fragmentos permitidos mediante pgvector. El LLM utiliza esos fragmentos para elaborar una propuesta que revisa un profesional (RNF-08). Los planes de otros pacientes se incluyen únicamente con autorización y seudonimización (RNF-09). El modelo de embeddings y los proveedores de IA y almacenamiento documental quedan por definir.

Para recordatorios, el temporizador publica trabajos en RabbitMQ y un consumidor los procesa mediante el adaptador de WhatsApp. El estado del recordatorio se registra en PostgreSQL. En el RAG, la tarea de ingesta prepara los fragmentos y la búsqueda se limita a los datos permitidos. Las propuestas del LLM requieren revisión profesional.

La integración se implementa por etapas: primero el contrato OpenAPI, la identidad y los recursos básicos. Después se incorporan los recordatorios y el RAG, con pruebas de contrato, permisos, reintentos y manejo de fallos. GitHub Actions automatiza la verificación. Compose permite probar los contenedores localmente antes de evaluar Kubernetes y Terraform.

## 8.3. Estructura detallada del repositorio

El árbol muestra la estructura propuesta del monorepo. Los clientes y el backend se construyen a partir de los paquetes del repositorio. Los contratos de API y las migraciones se versionan con el código.

```text
cima/
├── clients/
│   ├── aplicacion-interna/        # React, Vite
│   ├── formulario-solicitud/      # React, Vite
│   ├── portal-representante/      # React, Vite
│   └── app-movil/                 # React Native, Expo
│       ├── src/
│       └── eas.json
├── services/
│   ├── cima-backend/              # Node.js, NestJS
│   │   └── src/
│   │       ├── acceso-y-permisos/
│   │       ├── admisiones/
│   │       ├── planes-intervencion/
│   │       ├── sesiones/
│   │       ├── seguimiento/
│   │       ├── recursos/
│   │       ├── pagos/
│   │       └── recordatorios/
│   └── api-gateway/
│       └── openapi.yaml
├── platform/
│   ├── entorno-desarrollo/        # tsconfig.base.json
│   └── estandares-codigo/         # ESLint y Prettier
├── infrastructure/
│   ├── ejecucion/                 # Dockerfile y compose.yaml
│   ├── configuracion-entornos/    # .env.example
│   ├── proxy-inverso/             # nginx.conf
│   ├── identidad/                 # Configuración OIDC
│   ├── mensajeria/                # RabbitMQ
│   ├── orquestacion/              # Manifiestos y Terraform
│   ├── gateway-wso2/              # deployment.toml
│   ├── integraciones-externas/    # Adaptadores LLM, RAG y WhatsApp
│   └── temporizacion/
├── data/
│   ├── postgresql/                # schema.sql y migrations/
│   ├── indice-rag/                # Migraciones de pgvector
│   ├── flujo-datos-rag/           # Tarea de ingesta
│   ├── almacenamiento-documental/
│   └── auditoria/
├── shared/
│   ├── contratos/
│   └── validaciones/
├── ci-cd/                         # Scripts de construcción y publicación
│   └── observabilidad/            # Métricas y registros
├── .github/workflows/             # verificar, construir y desplegar
├── package.json                   # npm workspaces
└── package-lock.json
```

## 8.4. Diagrama de componentes de desarrollo

El diagrama muestra el recorrido de las solicitudes desde los clientes hasta NestJS y los flujos de identidad, recordatorios e indexación del RAG. La orquestación de contenedores se plantea como opción de despliegue.

**Figura 15**

*Diagrama de componentes de desarrollo de CIMA*

&#91;embedded content: Figura 15 · Diagrama de componentes de desarrollo de CIMA\]

Fuente: elaboración para CIMA a partir de su documentación y del modelo de integración de ELEKS.

Referencia: Dmytro Lukyanov, *The Executive's Guide to Enterprise Application Integration*, ELEKS. https://eleks.com/research/enterprise-application-integration/
