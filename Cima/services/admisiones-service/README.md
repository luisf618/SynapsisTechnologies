# admisiones-service

Módulo F1 · CU-01 a CU-04. Gestiona solicitudes de atención, representantes y expedientes.

- Esquema de PostgreSQL `admisiones`.
- Publica: CitaProgramada, CitaCancelada.
- Escucha: AltaRegistrada.
- Contrato `services/api-gateway/openapi/admisiones.yaml`.
- Imagen Docker `cima-admisiones`.

Ningún otro servicio lee sus tablas: los demás le piden datos por REST o reaccionan a sus eventos.
