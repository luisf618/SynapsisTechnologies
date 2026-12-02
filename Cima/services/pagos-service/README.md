# pagos-service

Módulo S2 · CU-15 y CU-16. Registra pagos y saldos y genera reportes.

- Esquema de PostgreSQL `pagos`.
- Publica: ningún evento.
- Escucha: ningún evento.
- Contrato `services/api-gateway/openapi/pagos.yaml`.
- Imagen Docker `cima-pagos`.

Ningún otro servicio lee sus tablas: los demás le piden datos por REST o reaccionan a sus eventos.
