# sesiones-service

Módulo F3 · CU-08 a CU-10. Gestiona las sesiones, la asistencia y el desempeño.

- Esquema de PostgreSQL `sesiones`.
- Publica: SesionProgramada, SesionReprogramada.
- Escucha: HorarioRegistrado, AusenciaRegistrada.
- Contrato `services/api-gateway/openapi/sesiones.yaml`.
- Imagen Docker `cima-sesiones`.

Ningún otro servicio lee sus tablas: los demás le piden datos por REST o reaccionan a sus eventos.
