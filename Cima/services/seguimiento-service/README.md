# seguimiento-service

Módulo F4 · CU-11 y CU-12. Gestiona estudios de caso, informes, reajustes y altas.

- Esquema de PostgreSQL `seguimiento`.
- Publica: EstudioCasoProgramado, ObjetivoEvaluado, AjustePlanSolicitado, AltaRegistrada.
- Escucha: ningún evento.
- Contrato `services/api-gateway/openapi/seguimiento.yaml`.
- Imagen Docker `cima-seguimiento`.

Ningún otro servicio lee sus tablas: los demás le piden datos por REST o reaccionan a sus eventos.
