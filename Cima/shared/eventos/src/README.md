# Eventos de CIMA

Intercambio de RabbitMQ `cima.eventos`.

| Evento | Publica | Escuchan | Efecto |
| --- | --- | --- | --- |
| CitaProgramada, CitaCancelada | admisiones-service | recordatorios-service | genera o anula recordatorios |
| HorarioRegistrado | planes-service | sesiones-service | genera las sesiones del período |
| SesionProgramada, SesionReprogramada | sesiones-service | recordatorios-service | genera o reemplaza el recordatorio |
| EstudioCasoProgramado | seguimiento-service | recordatorios-service | recordatorio a los participantes |
| ObjetivoEvaluado, AjustePlanSolicitado | seguimiento-service | planes-service | registra cumplimiento y versión ajustada del plan |
| AltaRegistrada | seguimiento-service | planes-service, admisiones-service | cierra áreas; con alta general, cierra el expediente |
| AusenciaRegistrada | recursos-service | sesiones-service | marca sesiones por reprogramar |

Cada evento lleva un identificador único para no procesarse dos veces (idempotencia).
