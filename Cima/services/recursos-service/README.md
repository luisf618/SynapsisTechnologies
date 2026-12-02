# recursos-service

Módulo S1 · CU-13 y CU-14. Gestiona profesionales, espacios, disponibilidad y préstamos.

- Esquema de PostgreSQL `recursos`.
- Publica: AusenciaRegistrada.
- Escucha: ningún evento.
- Contrato `services/api-gateway/openapi/recursos.yaml`.
- Imagen Docker `cima-recursos`.

Ningún otro servicio lee sus tablas: los demás le piden datos por REST o reaccionan a sus eventos.
