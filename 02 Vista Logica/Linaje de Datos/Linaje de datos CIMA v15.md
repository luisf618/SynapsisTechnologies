# Linaje de datos CIMA v15

Dec 1, 2026 · @brian

*Sistema de gestión clínica y terapéutica de CIMA · Versión 15.0.0 · Reporte de linaje*

## 1. Resumen y alcance

Este reporte responde, para cada dato del Modelo de datos CIMA v15, cuatro preguntas: **de dónde nace** (actor y canal), **qué lo transforma** (control del caso de uso), **dónde queda** (tabla del modelo físico) y **quién lo usa después** (otra tabla, una consulta o una salida del sistema).

Resultados principales:

- Las **42 tablas** del modelo tienen un origen trazable. 41 se escriben desde un caso de uso; `area_terapeutica` es un catálogo de carga inicial, sin caso de uso propio.
- Los diagramas de secuencia v15 registran **87 escrituras o generaciones** y **19 consultas** sobre las tablas. Todas pasan por un borde y un control; ningún actor escribe directamente en una tabla.
- Hay **cuatro salidas** de datos: el portal del representante, el reporte mensual de pagos, el mensaje de WhatsApp y la propuesta de la IA. Cada una expone solo un subconjunto filtrado.
- Los datos clínicos (33 columnas cifradas según el Diccionario de datos v15) nunca salen por WhatsApp. Al LLM llegan seudonimizados y solo vuelven al plan después de la revisión de un profesional.

Alcance: los 16 casos de uso (CU-01 a CU-16), el caso compartido §8.1 Enviar recordatorio de cita, el ingreso al portal y la generación de propuestas con IA. No cubre la bitácora de auditoría (RNF-06) ni el cifrado, que se diseñan en el Documento de Arquitectura (DAS).

## 2. Fuentes, convenciones y capas

| Fuente | Qué aporta al linaje |
| --- | --- |
| Especificación de casos de uso CIMA v15 | Pasos, flujos alternativos, formulario de pago (§7.5), reporte mensual (§7.6), portal (§8.2) y RNF |
| Diagramas de secuencia CIMA v15 (19 páginas) | Cada mensaje actor → borde → control → entidad, con los datos que viajan y lo que vuelve en las consultas |
| Diagramas de robustez CIMA v15 | Borde, control y entidades de cada caso de uso; infraestructura externa (LLM, RAG, Temporizador, WhatsApp) |
| Diagrama y Diccionario de clases CIMA v15 | Operación de la entidad que escribe o lee cada dato |
| Modelo y Diccionario de datos CIMA v15 | Tabla física, llaves foráneas y protección de cada columna |

Convenciones:

- **W (escritura):** el actor lleva datos a una tabla (registrar, programar, crear, abrir, cerrar…).
- **G (generación):** una tabla produce filas en otra sin que el actor las escriba una por una (`horario_terapeutico` genera `sesion`; `cita`, `sesion` y `estudio_caso` generan `recordatorio`; el LLM genera `propuesta`).
- **R (lectura):** una consulta devuelve datos al actor por el mismo borde.
- **Tabla ← datos** indica lo que entra; **tabla → datos**, lo que sale en una consulta.
- Los nombres de operación son los de los diagramas de secuencia y de clases v15; los de tabla, los del modelo físico.

&#91;embedded content: capas del linaje · de origen a salida\]

La escritura baja por las cinco capas y la consulta vuelve por la misma ruta: ningún actor ni sistema externo toca una tabla sin pasar por un borde y un control. El reparto de autoría sigue la especificación: la Coordinadora origina lo clínico del paciente y del plan; el Terapeuta, lo de su Área de Intervención; la Secretaria, lo administrativo (citas, expediente, cuenta, horario, recursos y pagos); el Representante solo origina la solicitud web y consulta el portal.

## 3. Orígenes de los datos

Siete orígenes escriben o generan datos en el sistema. La Secretaria es la mayor fuente (22 tablas), porque registra todo lo administrativo y también lo que otros deciden fuera del sistema.

| Origen | Canal | Tablas que origina | Casos de uso |
| --- | --- | --- | --- |
| Secretaria | Aplicación interna | 22: `solicitud_atencion`, `cita`, `representante`, `representante_paciente`, `consentimiento`, `expediente_clinico`, `cuenta_acceso`, `horario_terapeutico`, `sesion` (reprogramación), `estudio_caso`, `estudio_caso_participante`, `profesional`, `espacio`, `material_didactico`, `disponibilidad`, `ausencia`, `prestamo`, `pagador`, `pago`, `pago_area`, `comprobante_pago` y, por generación, `recordatorio` | CU-01, 03, 04, 06–15 |
| Coordinadora | Aplicación interna | 12: `paciente`, `evaluacion_externa`, `institucion_educativa`, `docente`, `documento_previo`, `plan_intervencion`, `area_intervencion`, `adaptacion_curricular` (aprobación), `informe`, `estudio_caso` (acuerdos), `alta`, `alta_area` | CU-02, 05, 06, 10, 11, 12 |
| Terapeuta | Aplicación interna | 11: `area_intervencion` (diseño), `objetivo_especifico`, `actividad_terapeutica`, `plan_intervencion` (capacitación), `sesion`, `desempeno_sesion`, `incidente`, `tarea`, `recomendacion`, `adaptacion_curricular` (sugerencia), `nota` | CU-05, 08, 09, 10, 11 |
| Representante | Formulario web, sin cuenta | 1: `solicitud_atencion` con canal web y estado pendiente de revisión | CU-01 FA1 |
| LLM | Interfaz LLM | 1: `propuesta` (contenido propuesto) | CU-05 FA1 y FA2 |
| Coordinadora o Terapeuta | Aplicación interna | `propuesta.estado_revision` | CU-05 FA1 y FA2 |
| Servicio de notificaciones | Interfaz de WhatsApp | `recordatorio.estado` (enviado o fallido) | §8.1 |

Datos que nacen fuera del sistema y entran por la Secretaria o la Coordinadora:

| Hecho externo | Quién lo produce | Quién lo registra | Dónde queda |
| --- | --- | --- | --- |
| Firma de los consentimientos | Representante, en la clínica | Secretaria (CU-03) | `consentimiento.fecha_firma`, `archivo` |
| Aprobación del plan | Representante, en la presentación | Coordinadora (CU-06) | `plan_intervencion.fecha_aprobacion`, `vigencia` |
| Elección del horario | Representante, con la disponibilidad que muestra la Coordinadora | Secretaria (CU-07) | `horario_terapeutico` |
| Evaluación diagnóstica externa y documentos previos | Profesional externo; los entrega el Representante | Coordinadora (CU-02) | `evaluacion_externa`, `documento_previo` |
| Observaciones sobre las tareas en casa | Representante, de palabra | Terapeuta (CU-09) | `tarea.observaciones` |
| Ausencias del profesional | Terapeuta, fuera del sistema | Secretaria (CU-14) | `ausencia` |
| Dinero recibido y comprobante | Pagador | Secretaria (CU-15) | `pago`, `comprobante_pago` |
| Catálogo de áreas terapéuticas | Clínica | Carga inicial, sin caso de uso | `area_terapeutica` |

El Temporizador no origina datos: activa el envío del Recordatorio a la hora programada y lee lo que ya está guardado.

## 4. Linaje por módulo

Cada fila es un mensaje de los diagramas de secuencia v15, en el orden en que ocurre. Para W y G, **Uso posterior** dice quién lee esa tabla después y qué tablas la referencian por FK; se muestra la primera vez que aparece la tabla en el módulo. Las filas R son consultas: la flecha → indica lo que vuelve al actor.

### 4.1 F1 Gestión de admisiones (CU-01 a CU-04)

| Tabla y datos | Origen · canal | Control → operación de la entidad | CU · flujo | Tipo | Uso posterior |
| --- | --- | --- | --- | --- | --- |
| `solicitud_atencion` ← datos del niño y del contacto, motivo, derivación, canal: presencial | Secretaria · aplicación interna | registrarSolicitud → Solicitud de Atención.registrar() | CU-01 | W | referenciada por `cita` |
| `solicitud_atencion` ← datos del niño y del contacto, motivo, derivación, canal: web | Representante · formulario web | registrarSolicitud → Solicitud de Atención.registrar() | CU-01 · FA1 | W | igual que arriba |
| `solicitud_atencion` ← estado: confirmada | Secretaria · aplicación interna | confirmarSolicitud → Solicitud de Atención.confirmar() | CU-01 · FA1 | W | igual que arriba |
| `cita` ← tipo: entrevista inicial, fecha, hora | Secretaria · aplicación interna | programarEntrevistaInicial → Cita.programar() | CU-01 | W | referenciada por `recordatorio` |
| `cita` ← Coordinadora | Secretaria · aplicación interna | programarEntrevistaInicial → Cita.asignarEntrevista() | CU-01 | W | igual que arriba |
| `recordatorio` ← un recordatorio por destinatario | Secretaria · aplicación interna | programarEntrevistaInicial → Cita.generarRecordatorios() | CU-01 | G | Secretaria · consultar() (§8.1); mensaje de WhatsApp (§8.1) |
| `paciente` ← nombres, apellidos, cédula, fecha de nacimiento | Coordinadora · aplicación interna | registrarInformacionClinica → Paciente.registrarIdentificacion() | CU-02 | W | referenciada por 11 tablas (ver §11 del Diccionario de datos) |
| `paciente` ← antecedentes | Coordinadora · aplicación interna | registrarInformacionClinica → Paciente.registrarAntecedentes() | CU-02 | W | igual que arriba |
| `evaluacion_externa` ← fecha, evaluador, institución, diagnóstico, archivo | Coordinadora · aplicación interna | registrarInformacionClinica → Evaluación Externa.registrar() | CU-02 | W | Coordinadora · consultar() (CU-05); RAG para la propuesta de plan |
| `paciente` ← grado escolar | Coordinadora · aplicación interna | registrarDatosEscolares → Paciente.registrarDatosEscolares() | CU-02 · FA2 | W | igual que arriba |
| `institucion_educativa` ← nombre, teléfono, dirección | Coordinadora · aplicación interna | registrarDatosEscolares → Institución Educativa.registrar() | CU-02 · FA2 | W | referenciada por `paciente`, `docente`, `adaptacion_curricular` |
| `docente` ← nombres, teléfono, correo | Coordinadora · aplicación interna | registrarDatosEscolares → Docente.registrar() | CU-02 · FA2 | W | referenciada por `cita`, `recomendacion` |
| `documento_previo` ← tipo, origen, fecha, archivo | Coordinadora · aplicación interna | registrarDocumentosPrevios → Documento Previo.registrar() | CU-02 · FA3 | W | — |
| `representante` ← nombres, apellidos, cédula, teléfono, correo | Secretaria · aplicación interna | registrarRepresentante → Representante.registrar() | CU-03 | W | referenciada por 5 tablas (ver §11 del Diccionario de datos) |
| `representante_paciente` ← parentesco, custodia | Secretaria · aplicación interna | registrarRepresentante → Representante.registrarVinculoLegal() | CU-03 | W | filtra lo que ve cada Representante en el portal (RNF-03) |
| `consentimiento` ← tipo: atención, fecha de firma, archivo | Secretaria · aplicación interna | registrarConsentimientos → Consentimiento.registrarFirma() | CU-03 | W | Representante · consultar() (CU-04); Coordinadora · consultar() (CU-10) |
| `consentimiento` ← tipo: uso de información, fecha de firma, archivo | Secretaria · aplicación interna | registrarConsentimientos → Consentimiento.registrarFirma() | CU-03 | W | igual que arriba |
| `expediente_clinico` ← fecha de apertura | Secretaria · aplicación interna | abrirExpediente → Expediente Clínico.abrir() | CU-04 | W | referenciada por `nota` |
| `cuenta_acceso` ← usuario, contraseña | Secretaria · aplicación interna | crearCuentaAcceso → Cuenta de Acceso.crear() | CU-04 | W | Representante · iniciarSesion() (Ingresar al portal) |
| `consentimiento` → consentimientos firmados | Representante · portal | consultarConsentimientos → Consentimiento.consultar() | CU-04 · FA4 | R | — |
| `expediente_clinico` ← según el Consentimiento de uso de información | Secretaria · aplicación interna | registrarInformacionCompartible → Expediente Clínico.registrarInformacionCompartible() | CU-04 | W | igual que arriba |

### 4.2 F2 Gestión de planes de intervención (CU-05 a CU-07 y propuesta con IA)

| Tabla y datos | Origen · canal | Control → operación de la entidad | CU · flujo | Tipo | Uso posterior |
| --- | --- | --- | --- | --- | --- |
| `plan_intervencion` ← estado: borrador | Coordinadora · aplicación interna | crearPlan → Plan de Intervención.crear() | CU-05 | W | Coordinadora · consultar() (CU-05); Representante · consultar() (CU-06); referenciada por `cita`, `area_intervencion`, `propuesta` |
| `evaluacion_externa` → evaluación externa del paciente | Coordinadora · aplicación interna | crearPlan → Evaluación Externa.consultar() | CU-05 | R | — |
| `propuesta` ← tipo, áreas, objetivos, metodología, intensidad o actividades propuestas | LLM · interfaz LLM | solicitarPropuesta → Propuesta.registrar() | IA · CU-05 FA1 y FA2 | G | la revisa la Coordinadora o el Terapeuta (RNF-08) |
| `propuesta` ← estado de revisión | Coordinadora o Terapeuta · aplicación interna | revisarPropuesta → Propuesta.registrarRevision() | IA · CU-05 FA1 y FA2 | W | igual que arriba |
| `area_intervencion` ← área terapéutica | Coordinadora · aplicación interna | registrarAreas → Área de Intervención.registrar() | CU-05 | W | RAG para la propuesta de actividades; referenciada por 7 tablas (ver §11 del Diccionario de datos) |
| `area_intervencion` ← terapeuta | Coordinadora · aplicación interna | registrarAreas → Área de Intervención.asignarTerapeuta() | CU-05 | W | igual que arriba |
| `area_intervencion` ← línea base, objetivo general, metodología, intensidad semanal | Terapeuta · aplicación interna | registrarDisenoDelArea → Área de Intervención.registrarDiseno() | CU-05 | W | igual que arriba |
| `objetivo_especifico` ← descripción, fecha de inicio, plazo | Terapeuta · aplicación interna | registrarObjetivosYActividades → Objetivo Específico.registrar() | CU-05 | W | Terapeuta · consultarDesempenos() (CU-11); RAG para la propuesta de actividades; referenciada por `actividad_terapeutica`, `desempeno_sesion`, `tarea` |
| `actividad_terapeutica` ← nombre, descripción, materiales | Terapeuta · aplicación interna | registrarObjetivosYActividades → Actividad Terapéutica.registrar() | CU-05 | W | — |
| `plan_intervencion` ← tema, frecuencia | Terapeuta · aplicación interna | registrarCapacitacion → Plan de Intervención.registrarCapacitacion() | CU-05 · FA3 | W | igual que arriba |
| `plan_intervencion` → plan con áreas, objetivos y actividades | Coordinadora · aplicación interna | revisarPlan → Plan de Intervención.consultar() | CU-05 | R | — |
| `plan_intervencion` ← estado: listo | Coordinadora · aplicación interna | confirmarPlanListo → Plan de Intervención.confirmarListo() | CU-05 | W | igual que arriba |
| `cita` ← tipo: presentación del plan, fecha, hora, lugar | Secretaria · aplicación interna | programarPresentacionPlan → Cita.programar() | CU-06 | W | referenciada por `recordatorio` |
| `recordatorio` ← un recordatorio por destinatario | Secretaria · aplicación interna | programarPresentacionPlan → Cita.generarRecordatorios() | CU-06 | G | Secretaria · consultar() (§8.1); mensaje de WhatsApp (§8.1) |
| `plan_intervencion` ← fecha, vigencia | Coordinadora · aplicación interna | registrarAprobacion → Plan de Intervención.registrarAprobacion() | CU-06 | W | igual que arriba |
| `plan_intervencion` → plan aprobado | Representante · portal | consultarPlan → Plan de Intervención.consultar() | CU-06 · FA4 | R | — |
| `disponibilidad` → días y horas disponibles | Coordinadora · aplicación interna | consultarDisponibilidad → Disponibilidad.consultar() | CU-07 | R | — |
| `horario_terapeutico` ← día, hora, espacio | Secretaria · aplicación interna | registrarHorario → Horario Terapéutico.registrar() | CU-07 | W | Representante · consultar() (CU-07); referenciada por `sesion` |
| `sesion` ← sesiones del período (fecha, hora, espacio) | Secretaria · aplicación interna | registrarHorario → Horario Terapéutico.generarSesiones() | CU-07 | G | Terapeuta · consultarAnteriores() (CU-08); referenciada por `desempeno_sesion`, `incidente`, `recordatorio` |
| `recordatorio` ← recordatorio de la sesión | Secretaria · aplicación interna | registrarHorario → Sesión.generarRecordatorio() | CU-07 | G | igual que arriba |
| `horario_terapeutico` → horario semanal | Representante · portal | consultarHorario → Horario Terapéutico.consultar() | CU-07 · FA5 | R | — |

### 4.3 F3 Gestión de sesiones (CU-08 a CU-10)

| Tabla y datos | Origen · canal | Control → operación de la entidad | CU · flujo | Tipo | Uso posterior |
| --- | --- | --- | --- | --- | --- |
| `sesion` ← asistió | Terapeuta · aplicación interna | registrarAsistencia → Sesión.registrarAsistencia() | CU-08 | W | Terapeuta · consultarAnteriores() (CU-08); referenciada por `desempeno_sesion`, `incidente`, `recordatorio` |
| `sesion` → observaciones y avances de todas las áreas | Terapeuta · aplicación interna | consultarSesionesAnteriores → Sesión.consultarAnteriores() | CU-08 | R | — |
| `desempeno_sesion` ← objetivo específico, desempeño, observación | Terapeuta · aplicación interna | registrarResultados → Desempeño en Sesión.registrar() | CU-08 | W | base del cumplimiento del objetivo (CU-11) |
| `sesion` ← observaciones, recomendaciones | Terapeuta · aplicación interna | registrarResultados → Sesión.registrarResultados() | CU-08 | W | igual que arriba |
| `incidente` ← tipo, descripción, acciones tomadas, fecha, hora | Terapeuta · aplicación interna | registrarIncidente → Incidente.registrar() | CU-08 · FA2 | W | aviso a la Coordinadora |
| `incidente` ← Coordinadora | Terapeuta · aplicación interna | registrarIncidente → Incidente.notificar() | CU-08 · FA2 | W | igual que arriba |
| `sesion` ← no asistió · estado: pendiente de reprogramación | Terapeuta · aplicación interna | registrarAsistencia → Sesión.registrarAsistencia() | CU-08 · FA1 | W | igual que arriba |
| `disponibilidad` → horas libres | Secretaria · aplicación interna | reprogramarSesion → Disponibilidad.consultar() | CU-08 · FA1 | R | — |
| `sesion` ← fecha, hora, espacio, motivo | Secretaria · aplicación interna | reprogramarSesion → Sesión.reprogramar() | CU-08 · FA1 | W | igual que arriba |
| `recordatorio` ← recordatorio de la sesión | Secretaria · aplicación interna | reprogramarSesion → Sesión.generarRecordatorio() | CU-08 · FA1 | G | Secretaria · consultar() (§8.1); mensaje de WhatsApp (§8.1) |
| `tarea` ← descripción, frecuencia, objetivo específico, representante | Terapeuta · aplicación interna | asignarTarea → Tarea.asignar() | CU-09 | W | Representante · consultar() (CU-09) |
| `cita` ← tipo: capacitación, fecha, hora, lugar | Secretaria · aplicación interna | programarCapacitacion → Cita.programar() | CU-09 · FA3 | W | referenciada por `recordatorio` |
| `recordatorio` ← un recordatorio por destinatario | Secretaria · aplicación interna | programarCapacitacion → Cita.generarRecordatorios() | CU-09 · FA3 | G | igual que arriba |
| `tarea` ← observaciones en texto libre | Terapeuta · aplicación interna | registrarObservacionesTarea → Tarea.registrarObservaciones() | CU-09 · FA4 | W | igual que arriba |
| `tarea` → tareas en casa | Representante · portal | consultarTareas → Tarea.consultar() | CU-09 · FA5 | R | — |
| `recomendacion` ← área de intervención, descripción, fecha, docente | Terapeuta · aplicación interna | registrarRecomendacion → Recomendación.registrar() | CU-10 | W | el Docente la recibe fuera del sistema |
| `cita` ← tipo: reunión o visita al aula, fecha, hora, lugar, docente | Secretaria · aplicación interna | programarReunionDocente → Cita.programar() | CU-10 · FA6 | W | igual que arriba |
| `recordatorio` ← un recordatorio por destinatario | Secretaria · aplicación interna | programarReunionDocente → Cita.generarRecordatorios() | CU-10 · FA6 | G | igual que arriba |
| `adaptacion_curricular` ← área de intervención, descripción, fecha, institución · estado: sugerida | Terapeuta · aplicación interna | sugerirAdaptacion → Adaptación Curricular.registrar() | CU-10 · FA7 | W | la aprueba la Coordinadora |
| `adaptacion_curricular` ← estado: aprobada | Coordinadora · aplicación interna | aprobarAdaptacion → Adaptación Curricular.aprobar() | CU-10 · FA7 | W | igual que arriba |
| `consentimiento` → autorización vigente | Coordinadora · aplicación interna | registrarEntregaInforme → Consentimiento.consultar() | CU-10 · FA8 | R | — |
| `informe` ← institución educativa, fecha | Coordinadora · aplicación interna | registrarEntregaInforme → Informe.registrarEntrega() | CU-10 · FA8 | W | Representante · consultar() (CU-11, CU-12); referenciada por `cita` |

### 4.4 F4 Gestión de seguimiento (CU-11 y CU-12)

| Tabla y datos | Origen · canal | Control → operación de la entidad | CU · flujo | Tipo | Uso posterior |
| --- | --- | --- | --- | --- | --- |
| `estudio_caso` ← fecha, hora, terapeutas participantes | Secretaria · aplicación interna | programarEstudioCaso → Estudio de Caso.programar() | CU-11 | W | referenciada por `objetivo_especifico`, `informe`, `estudio_caso_participante`, `recordatorio` |
| `estudio_caso_participante` ← profesionales participantes | Secretaria · aplicación interna | programarEstudioCaso → Estudio de Caso.programar() | CU-11 | W | destinatarios del recordatorio |
| `recordatorio` ← un recordatorio por participante | Secretaria · aplicación interna | programarEstudioCaso → Estudio de Caso.generarRecordatorios() | CU-11 | G | Secretaria · consultar() (§8.1); mensaje de WhatsApp (§8.1) |
| `estudio_caso` ← acuerdos | Coordinadora · aplicación interna | registrarAcuerdos → Estudio de Caso.registrarAcuerdos() | CU-11 | W | igual que arriba |
| `nota` ← área de intervención, contenido, fecha | Terapeuta · aplicación interna | registrarNota → Nota.registrar() | CU-11 · FA1 | W | equipo clínico; no sale al portal |
| `objetivo_especifico` → desempeño en las sesiones | Terapeuta · aplicación interna | registrarCumplimiento → Objetivo Específico.consultarDesempenos() | CU-11 | R | — |
| `objetivo_especifico` ← logrado, logrado en parte o no logrado; fecha de evaluación | Terapeuta · aplicación interna | registrarCumplimiento → Objetivo Específico.registrarCumplimiento() | CU-11 | W | ajustes del plan e informe de avance |
| `plan_intervencion` ← ajustes · enlazada a la versión anterior | Coordinadora · aplicación interna | registrarAjustes → Plan de Intervención.crearVersionAjustada() | CU-11 · FA2 | W | vuelve a CU-06 para su aprobación |
| `informe` ← tipo: avance, contenido, fecha de elaboración | Coordinadora · aplicación interna | elaborarInformeAvance → Informe.elaborar() | CU-11 | W | Representante · consultar() (CU-11, CU-12); referenciada por `cita` |
| `cita` ← tipo: entrega de informe, fecha, hora, lugar | Secretaria · aplicación interna | programarEntregaInforme → Cita.programar() | CU-11 | W | referenciada por `recordatorio` |
| `recordatorio` ← un recordatorio por destinatario | Secretaria · aplicación interna | programarEntregaInforme → Cita.generarRecordatorios() | CU-11 | G | igual que arriba |
| `informe` ← representante, fecha | Coordinadora · aplicación interna | registrarEntregaInforme → Informe.registrarEntrega() | CU-11 | W | igual que arriba |
| `informe` → informes de avance entregados | Representante · portal | consultarInformesAvance → Informe.consultar() | CU-11 · FA3 | R | — |
| `alta` ← alcance, tipo, fecha | Coordinadora · aplicación interna | registrarAlta → Alta.registrar() | CU-12 | W | referenciada por `informe`, `alta_area` |
| `alta_area` ← áreas que cierra | Coordinadora · aplicación interna | registrarAlta → Alta.registrar() | CU-12 | W | decide qué áreas se cierran |
| `area_intervencion` ← estado: cerrada | Coordinadora · aplicación interna | registrarAlta → Área de Intervención.cerrar() | CU-12 | W | el área deja de generar sesiones |
| `alta` ← alcance, tipo: por motivos externos, motivo, fecha | Coordinadora · aplicación interna | registrarAlta → Alta.registrar() | CU-12 · FA4 | W | igual que arriba |
| `alta_area` ← áreas que cierra | Coordinadora · aplicación interna | registrarAlta → Alta.registrar() | CU-12 · FA4 | W | igual que arriba |
| `area_intervencion` ← estado: cerrada | Coordinadora · aplicación interna | registrarAlta → Área de Intervención.cerrar() | CU-12 · FA4 | W | igual que arriba |
| `expediente_clinico` ← fecha de cierre, plazo de conservación | Secretaria · aplicación interna | cerrarExpediente → Expediente Clínico.cerrar() | CU-12 · FA5 | W | conservación del expediente; solo con alta general |
| `informe` ← tipo: alta, historia, logros, recomendaciones, motivo del Alta | Coordinadora · aplicación interna | elaborarInformeAlta → Informe.elaborar() | CU-12 | W | igual que arriba |
| `informe` ← representante, fecha | Coordinadora · aplicación interna | registrarEntregaInforme → Informe.registrarEntrega() | CU-12 | W | igual que arriba |
| `informe` → informe de alta | Representante · portal | consultarInformeAlta → Informe.consultar() | CU-12 · FA6 | R | — |

### 4.5 S1 Gestión de recursos del centro (CU-13 y CU-14)

| Tabla y datos | Origen · canal | Control → operación de la entidad | CU · flujo | Tipo | Uso posterior |
| --- | --- | --- | --- | --- | --- |
| `area_terapeutica` ← nombre | Clínica · carga inicial | sin caso de uso | — | W | referenciada por `profesional`, `area_intervencion`, `material_didactico`, `pago_area` |
| `profesional` ← nombres, apellidos, cédula, teléfono, área terapéutica, habilitación, rol | Secretaria · aplicación interna | registrarProfesional → Profesional.registrar() | CU-13 | W | referenciada por 5 tablas (ver §11 del Diccionario de datos) |
| `espacio` ← nombre, tipo, capacidad | Secretaria · aplicación interna | registrarEspacio → Espacio.registrar() | CU-13 · FA1 | W | referenciada por `horario_terapeutico`, `sesion`, `disponibilidad` |
| `material_didactico` ← nombre, área terapéutica, cantidad, estado | Secretaria · aplicación interna | registrarMaterial → Material Didáctico.registrar() | CU-13 · FA2 | W | referenciada por `prestamo` |
| `disponibilidad` ← profesional, días, hora de inicio, hora de fin | Secretaria · aplicación interna | registrarDisponibilidadProfesional → Disponibilidad.registrar() | CU-14 | W | Coordinadora · consultar() (CU-07); Secretaria · consultar() (CU-08); referenciada por `ausencia` |
| `ausencia` ← inicio, fin, motivo | Secretaria · aplicación interna | registrarDisponibilidadProfesional → Disponibilidad.registrarAusencia() | CU-14 | W | descuenta horas de la disponibilidad |
| `disponibilidad` ← espacio, días, hora de inicio, hora de fin | Secretaria · aplicación interna | registrarDisponibilidadEspacio → Disponibilidad.registrar() | CU-14 · FA3 | W | igual que arriba |
| `prestamo` ← profesional, material didáctico, fecha de entrega, fecha prevista de devolución | Secretaria · aplicación interna | registrarPrestamo → Préstamo.registrar() | CU-14 · FA4 | W | control del material |
| `prestamo` ← fecha de devolución efectiva | Secretaria · aplicación interna | cerrarPrestamo → Préstamo.cerrar() | CU-14 · FA4 | W | igual que arriba |

### 4.6 S2 Gestión de pagos (CU-15 y CU-16)

| Tabla y datos | Origen · canal | Control → operación de la entidad | CU · flujo | Tipo | Uso posterior |
| --- | --- | --- | --- | --- | --- |
| `pagador` ← nombre o razón social, cédula o RUC, correo, teléfono | Secretaria · aplicación interna | registrarPagador → Pagador.registrar() | CU-15 | W | reporte mensual (§7.6); referenciada por `pago` |
| `pago` ← paciente, pagador, fecha, mes pagado, áreas terapéuticas, monto, tipo, método, observaciones | Secretaria · aplicación interna | registrarPago → Pago.registrar() | CU-15 | W | Representante · consultar() (CU-15); Secretaria · generarReporteMensual() y consultarSaldosPendientes() (CU-16); referenciada por `pago_area`, `comprobante_pago` |
| `pago_area` ← áreas terapéuticas incluidas | Secretaria · aplicación interna | registrarPago → Pago.registrar() | CU-15 | W | reporte mensual (§7.6) |
| `comprobante_pago` ← banco receptor, número de comprobante, archivo adjunto | Secretaria · aplicación interna | registrarComprobante → Comprobante de Pago.registrar() | CU-15 · FA1 | W | reporte mensual (§7.6) |
| `pago` → pagos del representado | Representante · portal | consultarPagos → Pago.consultar() | CU-15 · FA2 | R | — |
| `pago` → pagos del mes | Secretaria · aplicación interna | generarReporteMensual → Pago.generarReporteMensual() | CU-16 | R | — |
| `pago` → pagos con abono parcial o saldo pendiente | Secretaria · aplicación interna | consultarSaldosPendientes → Pago.consultarSaldosPendientes() | CU-16 · FA3 | R | — |

### 4.7 Recordatorio (§8.1 Enviar recordatorio de cita)

Es la única tabla compartida por F1, F2, F3 y F4. Nace de una `cita`, una `sesion` o un `estudio_caso` ya programados y termina como un mensaje de WhatsApp sin datos clínicos.

| Paso | Qué pasa con el dato | Quién | Tabla y columnas |
| --- | --- | --- | --- |
| 1. Generación | Al programar, la Cita, la Sesión o el Estudio de Caso crean un recordatorio por destinatario | Control del caso de uso que programa | `recordatorio` ← `cita_id`, `sesion_id` o `estudio_caso_id`; `nombre_destinatario`, `telefono_destino`, `fecha_envio`, `hora_envio`; `estado` = pendiente |
| 2. Anulación | Si el evento se cancela o se reprograma antes del envío, el recordatorio se anula; al reprogramar se genera uno nuevo | Caso de uso que cancela o reprograma | `recordatorio.estado` = anulado |
| 3. Activación | A la hora de envío, el Temporizador activa el recordatorio y el control lee nombre, teléfono, fecha, hora y lugar | Temporizador · interfaz del temporizador | lectura de `recordatorio` y del evento que lo generó |
| 4. Envío | Se envían fecha, hora y lugar, sin datos clínicos (RNF-05) | Servicio de notificaciones · interfaz de WhatsApp | salida: mensaje de WhatsApp |
| 5. Resultado | El servicio devuelve enviado o fallido | Servicio de notificaciones | `recordatorio.estado` = enviado o fallido |
| 6. Seguimiento | La Secretaria consulta los fallidos y contacta al destinatario | Secretaria · aplicación interna | `recordatorio` → destinatarios con estado fallido |

## 5. Cadenas de linaje de punta a punta

Las precondiciones de la especificación fijan el orden F1 → F2 → F3 → F4. S1 alimenta la agenda de F2 a F4 y S2 depende del Paciente que crea F1.

&#91;embedded content: dependencias entre módulos · 6 módulos y las salidas\]

Siete cadenas explican cómo un dato capturado en un módulo alimenta a los siguientes. Cada flecha es una FK o una operación de los diagramas de secuencia.

1. **Admisión → expediente → portal.** `solicitud_atencion` (presencial o web) → `cita` de entrevista inicial (`solicitud_atencion_id`) → `paciente` y `evaluacion_externa` (Coordinadora) → `representante`, `representante_paciente` y dos filas de `consentimiento` (Secretaria) → `expediente_clinico` → `cuenta_acceso` → `expediente_clinico.informacion_compartible`. La `solicitud_atencion.paciente_id` se llena cuando la solicitud origina al Paciente. `cuenta_acceso` más `representante_paciente` son la llave de todas las consultas del portal.
2. **Evaluación → plan → agenda.** `evaluacion_externa` → (opcional: RAG → LLM → `propuesta` con `estado_revision`) → `plan_intervencion` (borrador) → `area_intervencion` con `area_terapeutica_id` y `profesional_id` → diseño del área → `objetivo_especifico` → `actividad_terapeutica` → plan listo → `fecha_aprobacion` y `vigencia` → `horario_terapeutico` → `sesion` generadas → `recordatorio` de cada sesión.
3. **Objetivo específico.** `objetivo_especifico` → `desempeno_sesion` en cada sesión → `tarea` para la casa → `consultarDesempenos()` en el Estudio de Caso → `objetivo_especifico.cumplimiento` y `estudio_caso_id` → si hay ajustes, nuevo `plan_intervencion` con `version_anterior_id` y nueva aprobación en CU-06.
4. **Proceso → egreso.** Plan aprobado y sesiones registradas → `estudio_caso` (acuerdos, participantes) → `informe` de avance (`estudio_caso_id`) → `cita` de entrega → `alta` con `alta_area` → `area_intervencion.estado` = cerrada → `informe` de alta (`alta_id`) → si el alta es general, `expediente_clinico.fecha_cierre` y `plazo_conservacion`.
5. **Consentimiento → terceros.** `consentimiento` de uso de información → `expediente_clinico.informacion_compartible` → la Coordinadora verifica el consentimiento (CU-10 FA8) → `informe.fecha_entrega_institucion`. Fuera de esta ruta, el RAG usa planes de otros pacientes solo autorizados y seudonimizados (RNF-09).
6. **Recursos → agenda.** `profesional` y `espacio` → `disponibilidad` (menos `ausencia`) → consulta en CU-07 → `horario_terapeutico` → `sesion`; y `disponibilidad` → reprogramación de la `sesion` en CU-08 FA1. `profesional` también alimenta `area_intervencion`, `estudio_caso_participante`, `cita` y `prestamo`.
7. **Pago → contabilidad.** `paciente` + `pagador` + `pago_area` (con `area_terapeutica`) → `pago` → `comprobante_pago` si no es efectivo → reporte mensual para la contadora; los pagos con abono parcial o saldo pendiente alimentan el control de saldos (CU-16).

## 6. Flujos de datos sensibles

Los 33 datos clínicos del Diccionario de datos v15 nacen en 19 tablas y casi todos los escribe el equipo clínico (Coordinadora y Terapeutas). Las excepciones son `solicitud_atencion.motivo_consulta`, que puede llegar del formulario web, y `propuesta`, que llega del LLM.

| Tabla | Columnas clínicas | Quién las escribe |
| --- | --- | --- |
| `solicitud_atencion` | `motivo_consulta` | Secretaria o Representante (web) |
| `paciente` | `antecedentes` | Coordinadora |
| `evaluacion_externa` | `diagnostico`, `archivo` | Coordinadora |
| `documento_previo` | `archivo` | Coordinadora |
| `expediente_clinico` | `informacion_compartible` | Secretaria, según el consentimiento |
| `area_intervencion` | `linea_base`, `objetivo_general`, `metodologia` | Terapeuta del área |
| `objetivo_especifico` | `descripcion`, `cumplimiento` | Terapeuta del área |
| `actividad_terapeutica` | `descripcion` | Terapeuta del área |
| `propuesta` | `areas_propuestas`, `objetivos_propuestos`, `metodologia_propuesta`, `actividades_propuestas` | LLM |
| `sesion` | `observaciones`, `recomendaciones` | Terapeuta del área |
| `desempeno_sesion` | `desempeno`, `observacion` | Terapeuta del área |
| `incidente` | `descripcion`, `acciones_tomadas` | Terapeuta del área |
| `tarea` | `descripcion`, `observaciones` | Terapeuta del área |
| `recomendacion` | `descripcion` | Terapeuta del área |
| `adaptacion_curricular` | `descripcion` | Terapeuta; la aprueba la Coordinadora |
| `informe` | `contenido`, `historia_proceso`, `logros`, `recomendaciones` | Coordinadora |
| `estudio_caso` | `acuerdos` | Coordinadora |
| `nota` | `contenido` | Terapeuta |
| `alta` | `motivo` | Coordinadora |

Seis rutas pueden sacar esos datos de su tabla. Cada una tiene un control definido:

| Ruta | Lo que viaja | Lo que nunca viaja | Control |
| --- | --- | --- | --- |
| Lectura dentro del equipo clínico | Todo el expediente; cada Terapeuta lee todas las áreas (CU-08) | Escritura fuera de su propia área | RNF-01 por `area_intervencion.profesional_id`; RNF-06 auditoría; RNF-07 cifrado |
| Secretaria | Datos administrativos y de agenda para reprogramar (CU-08 FA1) | Observaciones y resultados de las sesiones | RNF-02 (propuesta; falta confirmar con la clínica) |
| WhatsApp (§8.1) | Nombre, teléfono, fecha, hora y lugar | Cualquier dato clínico | RNF-05 |
| RAG y LLM (CU-05 FA1 y FA2) | Evaluación externa y planes similares; área y objetivos para actividades | Datos personales; planes de otros pacientes sin autorización | RNF-09 seudonimización; RNF-08 la propuesta queda con su revisión y no se aplica sin ella |
| Portal del representante | Plan, horario, tareas, informes, consentimientos y pagos del representado | Observaciones de sesiones, notas, acuerdos del estudio de caso y propuestas de la IA | RNF-03 por `cuenta_acceso` y `representante_paciente` |
| Institución Educativa | Recomendaciones, adaptaciones aprobadas e informe autorizado | Lo que no autoriza el consentimiento de uso de información | Verificación del consentimiento (CU-10 FA8) y `expediente_clinico.informacion_compartible` |

El formulario web es la única entrada sin cuenta: solo recibe los datos básicos de la solicitud (RNF-04) y queda en estado pendiente de revisión hasta que la Secretaria lo confirma.

## 7. Salidas del sistema

Cuatro salidas llevan datos fuera de las tablas. Cada columna mostrada se puede rastrear hasta su tabla y su caso de uso de origen.

### 7.1 Portal del representante (§8.2)

Se entra con `cuenta_acceso` (Ingresar al portal). Es solo lectura y muestra únicamente al Paciente vinculado en `representante_paciente`.

| Consulta | CU | Columnas de origen | Escritas en |
| --- | --- | --- | --- |
| Documentos firmados | CU-04 FA4 | `consentimiento.tipo`, `fecha_firma`, `archivo` | CU-03 |
| Plan de intervención | CU-06 FA4 | `area_intervencion.objetivo_general`; `objetivo_especifico.descripcion`; `plan_intervencion.vigencia` | CU-05, CU-06 |
| Horario de sesiones | CU-07 FA5 | `horario_terapeutico.dia_semana`, `hora`; área (`area_terapeutica.nombre`) y terapeuta (`profesional.nombres`) | CU-07, CU-05, CU-13 |
| Tareas en casa | CU-09 FA5 | `tarea.descripcion`, `frecuencia`, `observaciones` | CU-09 |
| Informes de avance | CU-11 FA3 | `informe` con `tipo` = avance y `fecha_entrega_representante` | CU-11 |
| Informe de alta | CU-12 FA6 | `informe.historia_proceso`, `logros`, `recomendaciones`; `alta.motivo` | CU-12 |
| Pagos realizados | CU-15 FA2 | `pago.fecha_pago`, `mes_pagado`, `monto_total_pagado`, `tipo_pago`, `metodo_pago` | CU-15 |

No se muestran: observaciones de sesiones, `desempeno_sesion`, `incidente`, `nota`, acuerdos del `estudio_caso` ni `propuesta`.

### 7.2 Reporte mensual para la contadora (§7.6)

Una fila por `pago` del mes, en Excel o CSV (RNF-10). Lo genera la Secretaria en CU-16. En efectivo, Banco y N° Comprobante salen como N/A.

| Columna del reporte | Origen en el modelo v15 |
| --- | --- |
| N° Reg. | `pago.numero_registro` |
| Fecha Pago | `pago.fecha_pago` |
| Mes Corresp. | `pago.mes_pagado` |
| Cédula/RUC | `pagador.cedula_ruc` (por `pago.pagador_id`) |
| Cliente Factura | `pagador.nombre_razon_social` (por `pago.pagador_id`) |
| Paciente | `paciente.nombres`, `apellidos` (por `pago.paciente_id`) |
| Áreas Asignadas | `area_terapeutica.nombre` (por `pago_area`) |
| Tipo Pago | `pago.tipo_pago` |
| Método | `pago.metodo_pago` |
| Banco | `comprobante_pago.banco_receptor` (N/A en efectivo) |
| N° Comprobante | `comprobante_pago.numero_comprobante` (N/A en efectivo) |
| Monto Pagado | `pago.monto_total_pagado` |
| Observaciones | `pago.observaciones` |

### 7.3 Mensaje de WhatsApp (§8.1)

Lleva `recordatorio.nombre_destinatario` y `telefono_destino`, y la fecha, hora y lugar del evento, tomados de `cita`, `sesion` o `estudio_caso`. Nunca lleva datos clínicos (RNF-05). El resultado vuelve a `recordatorio.estado`.

### 7.4 Propuesta de la IA (CU-05 FA1 y FA2)

El RAG entrega al LLM la `evaluacion_externa` y planes similares autorizados y seudonimizados (propuesta de plan), o el `area_intervencion` con sus `objetivo_especifico` (propuesta de actividades). El LLM devuelve la `propuesta`, que el profesional acepta, modifica o rechaza en `estado_revision`. Solo después el profesional registra las áreas o actividades en CU-05 (RNF-08).

### 7.5 Consultas internas

| Consulta | Quién | Tabla leída | CU |
| --- | --- | --- | --- |
| Evaluación externa al crear el plan | Coordinadora | `evaluacion_externa` | CU-05 |
| Revisar el plan antes de marcarlo listo | Coordinadora | `plan_intervencion` y sus áreas, objetivos y actividades | CU-05 |
| Disponibilidad de los terapeutas | Coordinadora | `disponibilidad` | CU-07 |
| Sesiones anteriores de todas las áreas | Terapeuta | `sesion` | CU-08 |
| Horas libres para reprogramar | Secretaria | `disponibilidad` | CU-08 FA1 |
| Autorización vigente antes de entregar el informe | Coordinadora | `consentimiento` | CU-10 FA8 |
| Desempeño en las sesiones por objetivo | Terapeuta | `objetivo_especifico` y `desempeno_sesion` | CU-11 |
| Saldos pendientes | Secretaria | `pago` | CU-16 FA3 |
| Recordatorios fallidos | Secretaria | `recordatorio` | §8.1 |

## 8. Matriz tabla × caso de uso

Resume las secciones 4 y 7. Las columnas 01 a 16 son los casos de uso CU-01 a CU-16; §8.1 es Enviar recordatorio de cita; IA es Generar propuesta con IA; Portal es Ingresar al portal. Las consultas del portal se cuentan en su propio caso de uso (por ejemplo, el plan en CU-06). W = escribe, G = genera, R = lee, · = no la usa.

| Tabla | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | §8.1 | IA | Portal |
| --- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| `paciente` | · | W | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `representante` | · | · | W | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `representante_paciente` | · | · | W | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `solicitud_atencion` | W | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `cita` | W | · | · | · | · | W | · | · | W | W | W | · | · | · | · | · | · | · | · |
| `evaluacion_externa` | · | W | · | · | R | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `documento_previo` | · | W | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `institucion_educativa` | · | W | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `docente` | · | W | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `consentimiento` | · | · | W | R | · | · | · | · | · | R | · | · | · | · | · | · | · | · | · |
| `expediente_clinico` | · | · | · | W | · | · | · | · | · | · | · | W | · | · | · | · | · | · | · |
| `cuenta_acceso` | · | · | · | W | · | · | · | · | · | · | · | · | · | · | · | · | · | · | R |
| `plan_intervencion` | · | · | · | · | WR | WR | · | · | · | · | W | · | · | · | · | · | · | · | · |
| `area_intervencion` | · | · | · | · | W | · | · | · | · | · | · | W | · | · | · | · | · | · | · |
| `objetivo_especifico` | · | · | · | · | W | · | · | · | · | · | WR | · | · | · | · | · | · | · | · |
| `actividad_terapeutica` | · | · | · | · | W | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `propuesta` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | WG | · |
| `horario_terapeutico` | · | · | · | · | · | · | WR | · | · | · | · | · | · | · | · | · | · | · | · |
| `sesion` | · | · | · | · | · | · | G | WR | · | · | · | · | · | · | · | · | · | · | · |
| `desempeno_sesion` | · | · | · | · | · | · | · | W | · | · | · | · | · | · | · | · | · | · | · |
| `incidente` | · | · | · | · | · | · | · | W | · | · | · | · | · | · | · | · | · | · | · |
| `tarea` | · | · | · | · | · | · | · | · | WR | · | · | · | · | · | · | · | · | · | · |
| `recomendacion` | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · | · | · | · | · |
| `adaptacion_curricular` | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · | · | · | · | · |
| `informe` | · | · | · | · | · | · | · | · | · | W | WR | WR | · | · | · | · | · | · | · |
| `estudio_caso` | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · | · | · | · |
| `estudio_caso_participante` | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · | · | · | · |
| `nota` | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · | · | · | · |
| `alta` | · | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · | · | · |
| `alta_area` | · | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · | · | · |
| `profesional` | · | · | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · | · |
| `area_terapeutica` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · | · |
| `espacio` | · | · | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · | · |
| `disponibilidad` | · | · | · | · | · | · | R | R | · | · | · | · | · | W | · | · | · | · | · |
| `ausencia` | · | · | · | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · |
| `material_didactico` | · | · | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · | · |
| `prestamo` | · | · | · | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · | · |
| `pagador` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · |
| `pago` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | WR | R | · | · | · |
| `pago_area` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · |
| `comprobante_pago` | · | · | · | · | · | · | · | · | · | · | · | · | · | · | W | · | · | · | · |
| `recordatorio` | G | · | · | · | · | G | G | G | G | G | G | · | · | · | · | · | WR | · | · |

Lectura de la matriz:

- `area_terapeutica` es la única fila vacía: es un catálogo de carga inicial y se usa a través de sus FK (`profesional`, `area_intervencion`, `material_didactico`, `pago_area`).
- `recordatorio` es la tabla con más casos de uso (8): la generan siete casos de uso y la procesa §8.1.
- `cita` se escribe en cinco casos de uso porque una sola tabla guarda todos los encuentros, diferenciados por `tipo`.
- Muchas tablas solo tienen W: sus datos se leen a través de otras tablas (por FK) o en pantallas internas que los diagramas de secuencia no muestran como mensajes de consulta.

## 9. Ciclo de vida, hallazgos y cambios

### 9.1 Ciclo de vida de los estados

| Tabla.columna | Recorrido | Operaciones que lo cambian (CU) |
| --- | --- | --- |
| `solicitud_atencion.estado` | pendiente\_revision (web) → confirmada | registrar, confirmar (CU-01) |
| `cita.estado` | programada → realizada o cancelada | programar (CU-01, 06, 09, 10, 11) |
| `plan_intervencion.estado` | borrador → listo → aprobado → reemplazado por una nueva versión | crear, confirmarListo (CU-05); registrarAprobacion (CU-06); crearVersionAjustada (CU-11) |
| `propuesta.estado_revision` | pendiente → aceptada, modificada o rechazada | registrar, registrarRevision (IA) |
| `sesion.estado` | programada → realizada; o pendiente\_reprogramacion → reprogramada | generarSesiones (CU-07); registrarAsistencia, reprogramar (CU-08) |
| `adaptacion_curricular.estado` | sugerida → aprobada | registrar, aprobar (CU-10) |
| `objetivo_especifico.cumplimiento` | vacío → logrado, logrado\_en\_parte o no\_logrado | registrarCumplimiento (CU-11) |
| `area_intervencion.estado` | activa → cerrada | registrar (CU-05); cerrar (CU-12) |
| `expediente_clinico.estado` | abierto → cerrado (solo con alta general) | abrir (CU-04); cerrar (CU-12) |
| `recordatorio.estado` | pendiente → enviado o fallido; o pendiente → anulado | generarRecordatorios (F1–F4); anular, registrarEstado (§8.1) |
| `prestamo.fecha_devolucion_efectiva` | vacía mientras está abierto → fecha al devolver | registrar, cerrar (CU-14) |

### 9.2 Hallazgos y riesgos

| # | Hallazgo | Riesgo | Propuesta |
| --- | --- | --- | --- |
| 1 | 30 de las 42 tablas no tienen un mensaje de consulta propio en los diagramas de secuencia; se leen por FK o en pantallas internas | El linaje de lecturas queda incompleto para la auditoría | Que la bitácora del DAS registre también las lecturas de datos clínicos (RNF-06) |
| 2 | `area_terapeutica` no tiene caso de uso que la mantenga | Nadie es responsable de agregar o cambiar áreas | Definir quién la mantiene (propuesta: Secretaria en CU-13) |
| 3 | `solicitud_atencion.motivo_consulta` es clínico y entra por el formulario web sin cuenta | Dato clínico en un canal público | Cifrar desde la captura (RNF-07) y limitar el texto a lo básico (RNF-04) |
| 4 | La Secretaria lee `sesion` y `disponibilidad` para reprogramar (CU-08 FA1) | Podría ver observaciones clínicas | Confirmar RNF-02 y mostrarle solo fecha, hora, espacio y motivo |
| 5 | `recordatorio` copia `nombre_destinatario` y `telefono_destino` al generarse | Si el teléfono cambia, los recordatorios pendientes usan el anterior | Aceptado como foto del momento; al cambiar un teléfono, regenerar los pendientes |
| 6 | El reporte mensual saca nombres de pacientes y pagadores a la contadora | Datos personales fuera del sistema (LOPDP) | Solo datos de facturación; ningún dato clínico en el reporte |
| 7 | `Incidente.notificar()` avisa a la Coordinadora pero el aviso no queda en ninguna tabla | No se puede probar que se avisó | Registrar el aviso en la bitácora del DAS |
| 8 | `desempeno_sesion.desempeno` no tiene escala definida | El cumplimiento del objetivo (CU-11) se calcula con datos no comparables | Definir la escala con la clínica (pendiente del Diccionario de datos) |

### 9.3 Cambios frente al linaje anterior

| Antes | Ahora (v15) |
| --- | --- |
| 35 clases y atributos camelCase | 42 tablas y columnas snake\_case del modelo físico |
| Atributos agrupados (datosIdentificacion, datosBasicos) | Columnas concretas: `nombres`, `apellidos`, `cedula`… |
| `cumplimientoPorObjetivoEspecifico` en Área de Intervención | `objetivo_especifico.cumplimiento` y `fecha_evaluacion`, con `estudio_caso_id` |
| Ajustes del plan como atributos del plan | Nueva fila de `plan_intervencion` con `version_anterior_id` |
| Ausencias y días como listas | Tablas `ausencia` y una fila por `dia_semana` |
| Participantes, áreas del alta y áreas del pago como listas | Tablas `estudio_caso_participante`, `alta_area` y `pago_area` |
| Sin tipos de flujo por tabla | Tipos W, G y R por mensaje y matriz tabla × caso de uso |
| Sin protección por columna | Rutas de datos clínicos y personales con su control RNF (sección 6) |
| Pasos referidos a mensajes numerados | Operaciones con el mismo nombre en secuencia, robustez, clases y Diccionario de datos v15 |
