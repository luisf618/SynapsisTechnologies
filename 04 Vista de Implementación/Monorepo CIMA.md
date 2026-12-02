# Monorepo de CIMA

La distribución sigue las siete capas de la [Vista de Implementación](./SAD%20CIMA%20%C2%B7%20Vista%20de%20implementacio%CC%81n.md). El manual de food-delivery sirve como referencia para ubicar la automatización y las pruebas en el repositorio. Los nombres de los componentes y la pila tecnológica provienen de CIMA.

| Ruta desde la raíz | Contenido |
| --- | --- |
| `clients/` | Tres clientes React y Vite, y una aplicación móvil React Native con Expo. |
| `services/` | Backend NestJS organizado por módulos de negocio y contrato OpenAPI para WSO2 API Manager. |
| `platform/` | Configuración común de TypeScript y estándares de código. |
| `infrastructure/` | Docker Compose, NGINX, WSO2, RabbitMQ, integraciones externas y orquestación. |
| `data/` | Migraciones PostgreSQL, almacenamiento documental, auditoría e ingesta e índice RAG. |
| `shared/` | Paquetes TypeScript para contratos y validaciones. |
| `ci-cd/` | Scripts de verificación, construcción y publicación, y configuración de observabilidad. |
| `.github/workflows/` | Flujos de GitHub Actions. |
| `tests/` | Pruebas de contrato, de integración y de extremo a extremo. |
| `_httpclients/` | Solicitudes HTTP reproducibles con datos ficticios. |

Los clientes, el backend y los dos paquetes compartidos están registrados como npm workspaces privados. Sus directorios documentan dónde incorporar el código. Los módulos de negocio pertenecen al mismo backend NestJS.

## Verificación local y GitHub Actions

Con Node.js 24, desde la raíz del repositorio:

```sh
npm ci
npm run verificar
```

`verificar.yml` ejecuta estos comandos en los pull requests y en los pushes a `main`. La verificación actual comprueba la distribución de componentes y que los workspaces coincidan con el archivo de bloqueo.

| Flujo | Estado y alcance |
| --- | --- |
| `verificar.yml` | Configurado para la estructura inicial. Al incorporar código y el contrato, se agregarán ESLint, pruebas y validación de OpenAPI. |
| `construir.yml` | Previsto para compilar los clientes Vite y construir la imagen del backend. La compilación móvil usará perfiles Expo EAS cuando exista la aplicación. |
| `desplegar.yml` | Previsto para publicar artefactos, aplicar migraciones y desplegar una revisión de la API en WSO2 cuando se defina el entorno. |

Docker Compose se incorporará como entorno local de integración. Kubernetes y Terraform quedan como opción de orquestación por evaluar.
