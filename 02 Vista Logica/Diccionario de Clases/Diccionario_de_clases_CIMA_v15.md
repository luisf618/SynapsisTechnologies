# Diccionario de clases de CIMA v15

# Diccionario de clases de CIMA v15

Sistema de gestión clínica y terapéutica de CIMA

Fuente: Especificación de casos de uso CIMA v15 (versión 15.0.0) y diagrama de clases CIMA v15. El diccionario tiene 37 clases: las 36 entidades de la sección 9.2 de la especificación y la clase de asociación Desempeño en Sesión.

## 1 Criterios de derivación

Una entidad es clase cuando tiene identidad propia, datos que la describen y relaciones o comportamiento en los casos de uso. Un dato que solo describe a otra entidad se modela como atributo de esa entidad.

Un atributo no repite una relación. Si un dato apunta a otra clase (por ejemplo, el Paciente de un Pago), se modela como asociación y no como atributo.

Cada atributo tiene respaldo en una línea de la especificación. La columna Entidad indica el caso de uso y el paso donde aparece.

Cada operación se ubica en la clase que tiene los datos sobre los que actúa (Experto en Información). Los actores de la sección 1.1 se documentan en los casos de uso; Representante figura aquí porque también es entidad de dominio.

Los nombres de atributos y operaciones se escriben en camelCase.

## 2 Tipos de relación y multiplicidad

Asociación: vínculo que el sistema registra entre dos clases. Dependencia: una clase consulta o usa a otra sin guardar el vínculo. Clase de asociación: guarda datos que pertenecen al vínculo entre dos clases. {xor}: de varias asociaciones, cada instancia tiene exactamente una.

Cada relación se lista una vez, en la fila de la clase de origen. La multiplicidad se escribe «A — B»: el primer valor es cuántas instancias de la clase de la fila corresponden a una de la clase relacionada, y el segundo, cuántas de la clase relacionada corresponden a una de la fila. Ejemplo: en la fila Paciente, «Plan de Intervención 1 — 0..*» significa que cada Plan es de un Paciente y que un Paciente tiene cero o más Planes.

Las cantidades mínimas que solo se exigen al terminar una etapa (por ejemplo, al menos un Área para que el Plan esté listo) se escriben como restricciones en la sección 4.

## 3 Diccionario de clases

### 3.1 F1 Gestión de admisiones

| Entidad | Atributos | Operaciones / Métodos | Tipo de relación | Entidad relacionada | Multiplicidad |
| --- | --- | --- | --- | --- | --- |
| Paciente<br>CU-02 (F1 paso 3, FA2) | nombres, apellidos, cedula, fechaNacimiento, antecedentes, gradoEscolar | registrarIdentificacion(), registrarAntecedentes(), registrarDatosEscolares() | Asociación: corresponde a | Consentimiento | 1 — 0..* |
| Paciente<br>CU-02 (F1 paso 3, FA2) | nombres, apellidos, cedula, fechaNacimiento, antecedentes, gradoEscolar | registrarIdentificacion(), registrarAntecedentes(), registrarDatosEscolares() | Asociación: tiene | Expediente Clínico | 1 — 0..1 |
| Paciente<br>CU-02 (F1 paso 3, FA2) | nombres, apellidos, cedula, fechaNacimiento, antecedentes, gradoEscolar | registrarIdentificacion(), registrarAntecedentes(), registrarDatosEscolares() | Asociación: tiene | Evaluación Externa | 1 — 0..* |
| Paciente<br>CU-02 (F1 paso 3, FA2) | nombres, apellidos, cedula, fechaNacimiento, antecedentes, gradoEscolar | registrarIdentificacion(), registrarAntecedentes(), registrarDatosEscolares() | Asociación: entrega | Documento Previo | 1 — 0..* |
| Paciente<br>CU-02 (F1 paso 3, FA2) | nombres, apellidos, cedula, fechaNacimiento, antecedentes, gradoEscolar | registrarIdentificacion(), registrarAntecedentes(), registrarDatosEscolares() | Asociación: asiste a | Institución Educativa | 0..* — 0..1 |
| Paciente<br>CU-02 (F1 paso 3, FA2) | nombres, apellidos, cedula, fechaNacimiento, antecedentes, gradoEscolar | registrarIdentificacion(), registrarAntecedentes(), registrarDatosEscolares() | Asociación: tiene | Plan de Intervención | 1 — 0..* |
| Representante<br>CU-03 (F1 pasos 4–5) | nombres, apellidos, cedula, telefono, correo, parentesco, custodia | registrar(), registrarVinculoLegal() | Asociación: representa | Paciente | 0..* — 1..* |
| Representante<br>CU-03 (F1 pasos 4–5) | nombres, apellidos, cedula, telefono, correo, parentesco, custodia | registrar(), registrarVinculoLegal() | Asociación: tiene | Cuenta de Acceso | 1 — 0..1 |
| Representante<br>CU-03 (F1 pasos 4–5) | nombres, apellidos, cedula, telefono, correo, parentesco, custodia | registrar(), registrarVinculoLegal() | Asociación: firma | Consentimiento | 1 — 0..* |
| Solicitud de Atención<br>CU-01 (F1 paso 1, FA1) | nombreNino, edadNino, nombreContacto, telefonoContacto, motivoConsulta, derivacion, canal, estado | registrar(), confirmar() | Asociación: origina | Paciente | 0..* — 0..1 |
| Solicitud de Atención<br>CU-01 (F1 paso 1, FA1) | nombreNino, edadNino, nombreContacto, telefonoContacto, motivoConsulta, derivacion, canal, estado | registrar(), confirmar() | Asociación: entrevista inicial | Cita | 0..1 — 0..1 |
| Cita<br>CU-01, CU-06, CU-09, CU-10, CU-11; §8.1 | tipo, fecha, hora, lugar, estado | programar(), asignarEntrevista(), cancelar(), generarRecordatorios() | Asociación: con | Representante | 0..* — 0..1 |
| Cita<br>CU-01, CU-06, CU-09, CU-10, CU-11; §8.1 | tipo, fecha, hora, lugar, estado | programar(), asignarEntrevista(), cancelar(), generarRecordatorios() | Asociación: con | Docente | 0..* — 0..1 |
| Cita<br>CU-01, CU-06, CU-09, CU-10, CU-11; §8.1 | tipo, fecha, hora, lugar, estado | programar(), asignarEntrevista(), cancelar(), generarRecordatorios() | Asociación: a cargo de | Profesional | 0..* — 0..1 |
| Cita<br>CU-01, CU-06, CU-09, CU-10, CU-11; §8.1 | tipo, fecha, hora, lugar, estado | programar(), asignarEntrevista(), cancelar(), generarRecordatorios() | Asociación: presentación o capacitación | Plan de Intervención | 0..* — 0..1 |
| Cita<br>CU-01, CU-06, CU-09, CU-10, CU-11; §8.1 | tipo, fecha, hora, lugar, estado | programar(), asignarEntrevista(), cancelar(), generarRecordatorios() | Asociación: entrega | Informe | 0..1 — 0..1 |
| Cita<br>CU-01, CU-06, CU-09, CU-10, CU-11; §8.1 | tipo, fecha, hora, lugar, estado | programar(), asignarEntrevista(), cancelar(), generarRecordatorios() | Asociación {xor}: genera | Recordatorio | 0..1 — 0..* |
| Evaluación Externa<br>CU-02 (F1 paso 3); CU-05 (F2 paso 1, FA1) | fecha, evaluador, institucion, diagnostico, archivo | registrar(), consultar() | — | — | — |
| Documento Previo<br>CU-02 (F1 FA3) | tipo, origen, fecha, archivo | registrar() | — | — | — |
| Institución Educativa<br>CU-02 (F1 FA2); CU-10 | nombre, telefono, direccion | registrar() | Asociación: tiene | Docente | 1 — 0..* |
| Docente<br>CU-02 (F1 FA2); CU-10 (F3 paso 5, FA6) | nombres, telefono, correo | registrar() | — | — | — |
| Consentimiento<br>CU-03 (F1 paso 5); CU-04 (FA4); CU-10 (FA8) | tipo, fechaFirma, archivo | registrarFirma(), consultar() | — | — | — |
| Expediente Clínico<br>CU-04 (F1 pasos 6 y 8); CU-12 (F4 FA5) | fechaApertura, estado, informacionCompartibleConTerceros, fechaCierre, plazoConservacion | abrir(), registrarInformacionCompartible(), cerrar() | Asociación: contiene | Nota | 1 — 0..* |
| Cuenta de Acceso<br>CU-04 (F1 paso 7); §8.2 | usuario, contrasena | crear(), iniciarSesion() | — | — | — |

### 3.2 F2 Gestión de planes de intervención

| Entidad | Atributos | Operaciones / Métodos | Tipo de relación | Entidad relacionada | Multiplicidad |
| --- | --- | --- | --- | --- | --- |
| Plan de Intervención<br>CU-05, CU-06 (F2 pasos 1–6, FA3); CU-11 (F4 FA2) | version, estado, fechaAprobacion, vigencia, temaCapacitacion, frecuenciaCapacitacion | crear(), registrarCapacitacion(), confirmarListo(), registrarAprobacion(), crearVersionAjustada(), consultar() | Asociación reflexiva: versión anterior | Plan de Intervención | 0..1 — 0..1 |
| Plan de Intervención<br>CU-05, CU-06 (F2 pasos 1–6, FA3); CU-11 (F4 FA2) | version, estado, fechaAprobacion, vigencia, temaCapacitacion, frecuenciaCapacitacion | crear(), registrarCapacitacion(), confirmarListo(), registrarAprobacion(), crearVersionAjustada(), consultar() | Asociación: contiene | Área de Intervención | 1 — 0..* |
| Plan de Intervención<br>CU-05, CU-06 (F2 pasos 1–6, FA3); CU-11 (F4 FA2) | version, estado, fechaAprobacion, vigencia, temaCapacitacion, frecuenciaCapacitacion | crear(), registrarCapacitacion(), confirmarListo(), registrarAprobacion(), crearVersionAjustada(), consultar() | Asociación: recibe | Propuesta | 1 — 0..* |
| Área de Intervención<br>CU-05 (F2 pasos 1–2); CU-12 (F4 paso 10) | lineaBase, objetivoGeneral, metodologia, intensidadSemanal, estado | registrar(), asignarTerapeuta(), registrarDiseno(), cerrar() | Asociación: corresponde a | Área Terapéutica | 0..* — 1 |
| Área de Intervención<br>CU-05 (F2 pasos 1–2); CU-12 (F4 paso 10) | lineaBase, objetivoGeneral, metodologia, intensidadSemanal, estado | registrar(), asignarTerapeuta(), registrarDiseno(), cerrar() | Asociación: terapeuta asignado | Profesional | 0..* — 1 |
| Área de Intervención<br>CU-05 (F2 pasos 1–2); CU-12 (F4 paso 10) | lineaBase, objetivoGeneral, metodologia, intensidadSemanal, estado | registrar(), asignarTerapeuta(), registrarDiseno(), cerrar() | Asociación: contiene | Objetivo Específico | 1 — 0..* |
| Área de Intervención<br>CU-05 (F2 pasos 1–2); CU-12 (F4 paso 10) | lineaBase, objetivoGeneral, metodologia, intensidadSemanal, estado | registrar(), asignarTerapeuta(), registrarDiseno(), cerrar() | Asociación: recibe (actividades) | Propuesta | 0..1 — 0..* |
| Área de Intervención<br>CU-05 (F2 pasos 1–2); CU-12 (F4 paso 10) | lineaBase, objetivoGeneral, metodologia, intensidadSemanal, estado | registrar(), asignarTerapeuta(), registrarDiseno(), cerrar() | Asociación: se programa en | Horario Terapéutico | 1 — 0..* |
| Objetivo Específico<br>CU-05 (F2 paso 2); CU-08 (F3 paso 3); CU-09; CU-11 (F4 paso 5) | descripcion, fechaInicio, plazoSemanas, cumplimiento, fechaEvaluacion | registrar(), registrarCumplimiento(), consultarDesempenos() | Asociación: se trabaja con | Actividad Terapéutica | 1 — 0..* |
| Actividad Terapéutica<br>CU-05 (F2 paso 2, FA2) | nombre, descripcion, materiales | registrar() | — | — | — |
| Propuesta<br>CU-05 (F2 FA1–FA2); RNF-08 | tipo, areasPropuestas, objetivosPropuestos, metodologiaPropuesta, intensidadPropuesta, actividadesPropuestas, estadoRevision | registrar(), registrarRevision() | — | — | — |
| Horario Terapéutico<br>CU-07 (F2 pasos 7–9); §8.2 | dia, hora | registrar(), generarSesiones(), consultar() | Asociación: usa | Espacio | 0..* — 1 |
| Horario Terapéutico<br>CU-07 (F2 pasos 7–9); §8.2 | dia, hora | registrar(), generarSesiones(), consultar() | Asociación: genera | Sesión | 1 — 0..* |
| Horario Terapéutico<br>CU-07 (F2 pasos 7–9); §8.2 | dia, hora | registrar(), generarSesiones(), consultar() | Dependencia: consulta | Disponibilidad | — |

### 3.3 F3 Gestión de sesiones

| Entidad | Atributos | Operaciones / Métodos | Tipo de relación | Entidad relacionada | Multiplicidad |
| --- | --- | --- | --- | --- | --- |
| Sesión<br>CU-08 (F3 pasos 1–3, FA1–FA2); §8.1 | fecha, hora, asistencia, estado, observaciones, recomendaciones, motivoReprogramacion | registrarAsistencia(), consultarAnteriores(), registrarResultados(), reprogramar(), generarRecordatorio() | Asociación: se realiza en | Espacio | 0..* — 1 |
| Sesión<br>CU-08 (F3 pasos 1–3, FA1–FA2); §8.1 | fecha, hora, asistencia, estado, observaciones, recomendaciones, motivoReprogramacion | registrarAsistencia(), consultarAnteriores(), registrarResultados(), reprogramar(), generarRecordatorio() | Asociación: trabaja (Desempeño en Sesión) | Objetivo Específico | 0..* — 0..* |
| Sesión<br>CU-08 (F3 pasos 1–3, FA1–FA2); §8.1 | fecha, hora, asistencia, estado, observaciones, recomendaciones, motivoReprogramacion | registrarAsistencia(), consultarAnteriores(), registrarResultados(), reprogramar(), generarRecordatorio() | Asociación: registra | Incidente | 1 — 0..* |
| Sesión<br>CU-08 (F3 pasos 1–3, FA1–FA2); §8.1 | fecha, hora, asistencia, estado, observaciones, recomendaciones, motivoReprogramacion | registrarAsistencia(), consultarAnteriores(), registrarResultados(), reprogramar(), generarRecordatorio() | Asociación {xor}: genera | Recordatorio | 0..1 — 0..* |
| Sesión<br>CU-08 (F3 pasos 1–3, FA1–FA2); §8.1 | fecha, hora, asistencia, estado, observaciones, recomendaciones, motivoReprogramacion | registrarAsistencia(), consultarAnteriores(), registrarResultados(), reprogramar(), generarRecordatorio() | Dependencia: consulta al reprogramar | Disponibilidad | — |
| Desempeño en Sesión<br>Clase de asociación · CU-08 (F3 paso 3) | desempeno, observacion | registrar() | Clase de asociación | Sesión — Objetivo Específico | 0..* — 0..* |
| Incidente<br>CU-08 (F3 FA2) | tipo, descripcion, accionesTomadas, fecha, hora | registrar(), notificar() | — | — | — |
| Tarea<br>CU-09 (F3 paso 4, FA4–FA5) | descripcion, frecuencia, observaciones | asignar(), registrarObservaciones(), consultar() | Asociación: trabaja | Objetivo Específico | 0..* — 1 |
| Tarea<br>CU-09 (F3 paso 4, FA4–FA5) | descripcion, frecuencia, observaciones | asignar(), registrarObservaciones(), consultar() | Asociación: se asigna a | Representante | 0..* — 1 |
| Recomendación<br>CU-10 (F3 paso 5) | descripcion, fecha | registrar() | Asociación: pertenece a | Área de Intervención | 0..* — 1 |
| Recomendación<br>CU-10 (F3 paso 5) | descripcion, fecha | registrar() | Asociación: dirigida a | Docente | 0..* — 1 |
| Adaptación Curricular<br>CU-10 (F3 FA7) | descripcion, fecha, estado | registrar(), aprobar() | Asociación: pertenece a | Área de Intervención | 0..* — 1 |
| Adaptación Curricular<br>CU-10 (F3 FA7) | descripcion, fecha, estado | registrar(), aprobar() | Asociación: dirigida a | Institución Educativa | 0..* — 1 |
| Informe<br>CU-10 (F3 FA8); CU-11 (F4 pasos 6–9); CU-12 (F4 pasos 11–12) | tipo, contenido, fechaElaboracion, historiaProceso, logros, recomendaciones, fechaEntregaRepresentante, fechaEntregaInstitucion | elaborar(), registrarEntrega(), consultar() | Asociación: sobre | Paciente | 0..* — 1 |

### 3.4 F4 Gestión de seguimiento

| Entidad | Atributos | Operaciones / Métodos | Tipo de relación | Entidad relacionada | Multiplicidad |
| --- | --- | --- | --- | --- | --- |
| Estudio de Caso<br>CU-11 (F4 pasos 1–5); §8.1 | fecha, hora, acuerdos | programar(), registrarAcuerdos(), generarRecordatorios() | Asociación: analiza | Paciente | 0..* — 1 |
| Estudio de Caso<br>CU-11 (F4 pasos 1–5); §8.1 | fecha, hora, acuerdos | programar(), registrarAcuerdos(), generarRecordatorios() | Asociación: participantes | Profesional | 0..* — 1..* |
| Estudio de Caso<br>CU-11 (F4 pasos 1–5); §8.1 | fecha, hora, acuerdos | programar(), registrarAcuerdos(), generarRecordatorios() | Asociación: evalúa | Objetivo Específico | 0..1 — 0..* |
| Estudio de Caso<br>CU-11 (F4 pasos 1–5); §8.1 | fecha, hora, acuerdos | programar(), registrarAcuerdos(), generarRecordatorios() | Asociación: origina (avance) | Informe | 0..1 — 0..1 |
| Estudio de Caso<br>CU-11 (F4 pasos 1–5); §8.1 | fecha, hora, acuerdos | programar(), registrarAcuerdos(), generarRecordatorios() | Asociación {xor}: genera | Recordatorio | 0..1 — 0..* |
| Nota<br>CU-11 (F4 FA1) | contenido, fecha | registrar() | Asociación: pertenece a | Área de Intervención | 0..* — 1 |
| Alta<br>CU-12 (F4 paso 10, FA4) | alcance, tipo, fecha, motivo | registrar() | Asociación: de | Paciente | 0..* — 1 |
| Alta<br>CU-12 (F4 paso 10, FA4) | alcance, tipo, fecha, motivo | registrar() | Asociación: cierra | Área de Intervención | 0..* — 1..* |
| Alta<br>CU-12 (F4 paso 10, FA4) | alcance, tipo, fecha, motivo | registrar() | Asociación: origina (alta) | Informe | 0..1 — 0..1 |
| Alta<br>CU-12 (F4 paso 10, FA4) | alcance, tipo, fecha, motivo | registrar() | Dependencia: cierra si es general | Expediente Clínico | — |

### 3.5 S1 Gestión de recursos del centro

| Entidad | Atributos | Operaciones / Métodos | Tipo de relación | Entidad relacionada | Multiplicidad |
| --- | --- | --- | --- | --- | --- |
| Profesional<br>CU-13 (S1 paso 1); CU-05; CU-11 | nombres, apellidos, cedula, telefono, habilitacion, rol | registrar() | Asociación: especialidad | Área Terapéutica | 0..* — 1 |
| Profesional<br>CU-13 (S1 paso 1); CU-05; CU-11 | nombres, apellidos, cedula, telefono, habilitacion, rol | registrar() | Asociación {xor}: tiene | Disponibilidad | 0..1 — 0..* |
| Área Terapéutica<br>CU-13; CU-05; CU-15 (§7.5) | nombre | registrar() | — | — | — |
| Espacio<br>CU-13 (S1 FA1); CU-07; CU-08 | nombre, tipo, capacidad | registrar() | Asociación {xor}: tiene | Disponibilidad | 0..1 — 0..* |
| Disponibilidad<br>CU-14 (S1 paso 2, FA3); CU-07; CU-08 | dias, horaInicio, horaFin, ausencias | registrar(), registrarAusencia(), consultar() | — | — | — |
| Material Didáctico<br>CU-13 (S1 FA2) | nombre, cantidad, estado | registrar() | Asociación: pertenece a | Área Terapéutica | 0..* — 1 |
| Préstamo<br>CU-14 (S1 FA4) | fechaEntrega, fechaDevolucionPrevista, fechaDevolucionEfectiva | registrar(), cerrar() | Asociación: a | Profesional | 0..* — 1 |
| Préstamo<br>CU-14 (S1 FA4) | fechaEntrega, fechaDevolucionPrevista, fechaDevolucionEfectiva | registrar(), cerrar() | Asociación: de | Material Didáctico | 0..* — 1 |

### 3.6 S2 Gestión de pagos

| Entidad | Atributos | Operaciones / Métodos | Tipo de relación | Entidad relacionada | Multiplicidad |
| --- | --- | --- | --- | --- | --- |
| Pagador<br>CU-15 (S2 paso 1) | nombreORazonSocial, cedulaORuc, correo, telefono | registrar() | — | — | — |
| Pago<br>CU-15 (S2 paso 2, FA2); CU-16 (S2 paso 3, FA3) | numeroRegistro, fechaPago, mesPagado, montoTotalPagado, tipoPago, metodoPago, observaciones | registrar(), consultar(), generarReporteMensual(), consultarSaldosPendientes() | Asociación: de | Paciente | 0..* — 1 |
| Pago<br>CU-15 (S2 paso 2, FA2); CU-16 (S2 paso 3, FA3) | numeroRegistro, fechaPago, mesPagado, montoTotalPagado, tipoPago, metodoPago, observaciones | registrar(), consultar(), generarReporteMensual(), consultarSaldosPendientes() | Asociación: facturado a | Pagador | 0..* — 1 |
| Pago<br>CU-15 (S2 paso 2, FA2); CU-16 (S2 paso 3, FA3) | numeroRegistro, fechaPago, mesPagado, montoTotalPagado, tipoPago, metodoPago, observaciones | registrar(), consultar(), generarReporteMensual(), consultarSaldosPendientes() | Asociación: incluye | Área Terapéutica | 0..* — 1..* |
| Pago<br>CU-15 (S2 paso 2, FA2); CU-16 (S2 paso 3, FA3) | numeroRegistro, fechaPago, mesPagado, montoTotalPagado, tipoPago, metodoPago, observaciones | registrar(), consultar(), generarReporteMensual(), consultarSaldosPendientes() | Asociación: respalda | Comprobante de Pago | 1 — 0..1 |
| Comprobante de Pago<br>CU-15 (S2 FA1) | bancoReceptor, numeroComprobante, archivoAdjunto | registrar() | — | — | — |

### 3.7 Entidad compartida

| Entidad | Atributos | Operaciones / Métodos | Tipo de relación | Entidad relacionada | Multiplicidad |
| --- | --- | --- | --- | --- | --- |
| Recordatorio<br>§8.1; CU-01, CU-06–CU-11 | nombreDestinatario, telefonoDestino, fechaEnvio, horaEnvio, estado | activar(), registrarEstado(), anular(), consultar() | — | — | — |

## 4 Restricciones

- {xor} Un Recordatorio se origina en exactamente una Cita, una Sesión o un Estudio de Caso.

- {xor} Una Disponibilidad pertenece a exactamente un Profesional o un Espacio.

- Paciente–Representante: al abrir el Expediente Clínico el Paciente debe tener al menos un Representante.

- Plan de Intervención: para quedar «listo» debe tener al menos un Área de Intervención con su Terapeuta y al menos un Objetivo Específico.

- Sesión: una Sesión con asistencia registra al menos un Objetivo Específico trabajado (Desempeño en Sesión).

- Consentimiento: en la admisión el Paciente tiene firmado uno de tipo «atención» y uno de tipo «uso de información».

- Informe: el tipo «avance» exige Estudio de Caso; el tipo «alta» exige Alta.

- Alta: si el alcance es «general», cierra todas las Áreas de Intervención activas del Paciente.

- Comprobante de Pago: obligatorio cuando el método de pago no es efectivo.

- Disponibilidad.ausencias es una lista de valores (inicio, fin, motivo).

## 5 Decisiones de modelado

Objetivo Específico es clase: lo usan Sesión, Tarea, Actividad Terapéutica y Estudio de Caso, dura tres semanas y tiene su propio cumplimiento. Objetivo General queda como atributo de Área de Intervención porque hay uno por área.

La capacitación a representantes queda como atributos del Plan de Intervención (temaCapacitacion y frecuenciaCapacitacion) porque hay una por plan. La Cita de tipo capacitación pertenece al Plan.

Desempeño en Sesión es una clase de asociación entre Sesión y Objetivo Específico. Guarda el desempeño de cada objetivo en cada sesión. El cumplimiento final se registra una vez en Objetivo Específico, en el Estudio de Caso.

Cada ajuste crea una nueva versión del Plan de Intervención, enlazada a la anterior (asociación reflexiva). El Plan se crea como borrador al iniciar CU-05, por eso toda Propuesta pertenece a un Plan.

El Horario Terapéutico se registra por Área de Intervención y genera las Sesiones. La Sesión guarda su propia hora y su Espacio porque pueden cambiar al reprogramarse. El Área de la Sesión se obtiene del Horario.

Área Terapéutica es el catálogo de especialidades; Área de Intervención es el área dentro de un Plan.

El Consentimiento se liga al Paciente y al Representante que lo firma, para no mezclar documentos de distintos representados.

El Informe guarda las fechas de entrega al Representante y a la Institución Educativa; los destinatarios se obtienen del Paciente.

Se genera un Recordatorio por cada destinatario. Su envío lo ejecuta el Servicio de notificaciones; la clase guarda el estado.

Cita, Consentimiento e Informe son clases únicas con atributo tipo. El Pagador es distinto del Representante.

## 6 Cambios respecto del diccionario anterior

| Cambio | Motivo |
| --- | --- |
| Se agregan Objetivo Específico y la clase de asociación Desempeño en Sesión; se quitan las fichas de los actores, salvo Representante. | Criterio de clase y trazabilidad con los casos de uso |
| Evaluación Externa, Actividad Terapéutica y Área Terapéutica reciben atributos. | Una clase sin atributos no cumple el criterio de clase |
| Se quitan los atributos que repetían una relación (datosPaciente, espacio, areaIntervencion, profesional, paciente, datosFacturacion, areasIncluidas, entre otros). | El dato quedaba guardado dos veces |
| Plan: se quitan ajustesIntensidad, areasAgregadas, areasRetiradas y nuevosObjetivosEspecificos; se agrega la versión anterior. | Un ajuste crea una nueva versión del Plan |
| Sesión: se quitan nuevaFecha y pendienteReprogramacion; se agregan hora y estado. | La reprogramación es un cambio de estado y de fecha |
| Informe: se quitan destinatario y motivoAlta; se agregan contenido, fechaElaboracion y fechas de entrega. | El motivo está en Alta; el informe de avance no tenía contenido |
| Pago: se quita saldoPendiente. Disponibilidad: se quitan horasLibres y motivoAusencia; ausencias pasa a lista de valores. | No estaban en la especificación o repetían otros datos |
| Se desglosan datosIdentificacion y datosBasicos; Representante y Profesional reciben teléfono. | §8.1 exige teléfono para los recordatorios |
| Se agregan estado a Área de Intervención y Solicitud, fechaFirma y archivo a Consentimiento, fechaApertura a Expediente, lugar a Cita y fecha prevista y efectiva de devolución a Préstamo. | Respaldo en los pasos actualizados de la especificación v15 |
| Las operaciones pasan de los actores a las clases que tienen los datos. | Experto en Información |
| Las cantidades en texto se reemplazan por multiplicidades UML en ambos extremos. | Notación UML |
