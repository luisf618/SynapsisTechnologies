# recordatorios-service

Módulo §8.1 · Sin CU asignado. Programa, cancela y registra el envío de recordatorios.

- Esquema de PostgreSQL `recordatorios`.
- Publica: ningún evento.
- Escucha: CitaProgramada, CitaCancelada, SesionProgramada, SesionReprogramada, EstudioCasoProgramado.
- Contrato `services/api-gateway/openapi/recordatorios.yaml`.
- Imagen Docker `cima-recordatorios`.

Ningún otro servicio lee sus tablas: los demás le piden datos por REST o reaccionan a sus eventos.
