# planes-service

Módulo F2 · CU-05 a CU-07. Diseña, aprueba y programa planes terapéuticos.

- Esquema de PostgreSQL `planes`.
- Publica: HorarioRegistrado.
- Escucha: ObjetivoEvaluado, AjustePlanSolicitado, AltaRegistrada.
- Contrato `services/api-gateway/openapi/planes.yaml`.
- Imagen Docker `cima-planes`.

Ningún otro servicio lee sus tablas: los demás le piden datos por REST o reaccionan a sus eventos.
