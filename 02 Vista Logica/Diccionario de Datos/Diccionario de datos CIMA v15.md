# Diccionario de datos CIMA v15

Dec 1, 2026 · @brian

*Sistema de gestión clínica y terapéutica de CIMA · Versión 15.0.0*

## 1. Alcance, fuentes y cómo leer el diccionario

El diccionario describe las **42 tablas** y **267 columnas** del Modelo de datos CIMA v15, pensado para PostgreSQL. De esas tablas, 37 vienen de una clase del diagrama de clases y 5 son tablas de diseño: cuatro tablas intermedias de relaciones muchos a muchos y la lista de ausencias.

| Fuente | Qué aporta |
| --- | --- |
| Modelo de datos CIMA v15 | Tablas, columnas, tipos, claves y restricciones |
| Diagrama y Diccionario de clases CIMA v15 | Atributo de clase del que sale cada columna |
| Especificación de casos de uso CIMA v15 | Descripción de cada dato, valores permitidos, formulario de pago (§7.5), portal (§8.2) y requisitos no funcionales |
| Diagramas de secuencia CIMA v15 | Qué actor y qué operación escriben o leen cada tabla |

Cada tabla tiene una ficha con su descripción, la clase de la que viene y una tabla de columnas:

- **Columna:** nombre en la base de datos.
- **Atributo de clase:** nombre en el diccionario de clases. «—» indica una columna técnica (la clave `id` o una FK).
- **Tipo** y **Long.:** tipo de PostgreSQL y su longitud. «—» indica que el tipo no lleva longitud.
- **Nulo:** «Sí» si la columna admite vacío.
- **Clave:** PK (clave primaria), FK (clave foránea) o UQ (valor único).
- **Valores o regla:** valores permitidos, formato o regla de negocio.
- **Protección:** «Personal» para datos que identifican a una persona y «Clínico · cifrado» para datos de salud, que se cifran según RNF-07.

Debajo de cada tabla, **Escriben** y **Leen** indican qué actor y qué operación de la clase la modifican o la consultan, con el caso de uso entre paréntesis, según los diagramas de secuencia.

## 2. Criterios de nombres, tipos y longitudes

**Nombres.** Tablas y columnas en snake\_case, la convención de PostgreSQL: la clase Plan de Intervención es la tabla `plan_intervencion` y el atributo `fechaNacimiento` es la columna `fecha_nacimiento`. Cada tabla tiene su clave primaria `id` y cada FK se llama `<tabla>_id`.

**Tipos y longitudes.** Las fuentes no fijan tipos; son decisiones de diseño basadas en estos criterios:

| Dato | Tipo | Base |
| --- | --- | --- |
| Clave primaria y FK | BIGINT (IDENTITY) | Entero generado por la base; no se reutiliza |
| Cédula de identidad | VARCHAR(10) | La cédula ecuatoriana tiene 10 dígitos; texto para conservar el cero inicial |
| Cédula o RUC | VARCHAR(13) | El RUC del SRI tiene 13 dígitos |
| Teléfono | VARCHAR(15) | Máximo de la norma E.164 de la UIT, la que usa WhatsApp |
| Correo | VARCHAR(254) | Longitud máxima práctica según RFC 5321 |
| Nombres y apellidos | VARCHAR(150) | Cubre nombres compuestos |
| Nombre o razón social | VARCHAR(300) | Las razones sociales pueden ser largas |
| Dirección | VARCHAR(300) | Calle, intersección, número y referencia |
| Archivo adjunto | VARCHAR(500) | Se guarda la ruta; el archivo va en un almacenamiento de archivos, no en la base |
| Texto clínico libre | TEXT | Antecedentes, observaciones, informes: sin límite fijo |
| Fecha y hora | DATE y TIME | Tipos nativos; permiten ordenar y comparar |
| Montos | NUMERIC(10,2) | Decimal exacto; nunca de punto flotante para dinero |
| Mes pagado | CHAR(7) | Formato AAAA-MM |
| Estados y tipos | VARCHAR + CHECK | Lista cerrada de valores (sección 10) |
| Propuestas de la IA | JSONB | Contenido semiestructurado que genera el LLM; se guarda tal cual para la revisión |
| Contraseña | VARCHAR(255) | Solo el hash; el algoritmo se define en el DAS |

**Integridad.** Las FK se borran con RESTRICT: no se puede borrar un Paciente con planes, pagos o sesiones. Solo las tablas que dependen por completo de otra (las intermedias, `desempeno_sesion` y `ausencia`) se borran en CASCADE con su tabla padre (sección 11).

## 3. F1 Gestión de admisiones

12 tablas.

### 3.1 paciente

Niño o niña que recibe la atención. Nunca usa el sistema. Viene de la clase **Paciente**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `nombres` | nombres | Nombres | VARCHAR | 150 | No | — | — | Personal |
| `apellidos` | apellidos | Apellidos | VARCHAR | 150 | No | — | — | Personal |
| `cedula` | cedula | Cédula de identidad | VARCHAR | 10 | No | UQ | 10 dígitos | Personal |
| `fecha_nacimiento` | fechaNacimiento | Fecha de nacimiento | DATE | — | No | — | — | Personal |
| `antecedentes` | antecedentes | Antecedentes clínicos y de desarrollo | TEXT | — | Sí | — | — | Clínico · cifrado |
| `grado_escolar` | gradoEscolar | Grado escolar que cursa | VARCHAR | 50 | Sí | — | — | — |
| `institucion_educativa_id` | — | Referencia a `institucion_educativa` | BIGINT | — | Sí | FK | FK → institucion\_educativa.id | — |

**Escriben:** Coordinadora · registrarIdentificacion() (CU-02); Coordinadora · registrarAntecedentes() (CU-02); Coordinadora · registrarDatosEscolares() (CU-02).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 3.2 representante

Persona responsable del Paciente. Usa el formulario web y el portal. Viene de la clase **Representante**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `nombres` | nombres | Nombres | VARCHAR | 150 | No | — | — | Personal |
| `apellidos` | apellidos | Apellidos | VARCHAR | 150 | No | — | — | Personal |
| `cedula` | cedula | Cédula de identidad | VARCHAR | 10 | No | UQ | — | Personal |
| `telefono` | telefono | Teléfono | VARCHAR | 15 | No | — | E.164; destino de recordatorios | Personal |
| `correo` | correo | Correo electrónico | VARCHAR | 254 | Sí | — | — | Personal |

**Escriben:** Secretaria · registrar() (CU-03); Secretaria · registrarVinculoLegal() (CU-03).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 3.3 representante\_paciente

Vínculo entre un Representante y un Paciente. Guarda los datos que dependen del par. Es una tabla de diseño (Vínculo Representante–Paciente).

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `representante_id` | — | Referencia a `representante` | BIGINT | — | No | FK | FK → representante.id | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | No | FK | FK → paciente.id | — |
| `parentesco` | parentesco | Parentesco con el Paciente | VARCHAR | 30 | No | — | — | — |
| `custodia` | custodia | Si tiene la custodia legal del Paciente | BOOLEAN | — | No | — | TRUE si tiene la custodia legal | — |

Restricciones: UNIQUE (representante\_id, paciente\_id).

**Escriben:** Secretaria · Representante.registrarVinculoLegal() (CU-03).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 3.4 solicitud\_atencion

Pedido de atención registrado en la clínica o recibido desde el formulario web. Viene de la clase **Solicitud de Atención**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `nombre_nino` | nombreNino | Nombre del niño o niña | VARCHAR | 150 | No | — | — | Personal |
| `edad_nino` | edadNino | Edad en años | SMALLINT | — | No | — | 0–17 | — |
| `nombre_contacto` | nombreContacto | Nombre de quien solicita | VARCHAR | 150 | No | — | — | Personal |
| `telefono_contacto` | telefonoContacto | Teléfono de quien solicita | VARCHAR | 15 | No | — | — | Personal |
| `motivo_consulta` | motivoConsulta | Motivo de consulta | TEXT | — | No | — | — | Clínico · cifrado |
| `derivacion` | derivacion | Quién lo deriva | VARCHAR | 200 | Sí | — | — | — |
| `canal` | canal | Canal por el que llegó | VARCHAR | 10 | No | — | presencial \| web | — |
| `estado` | estado | Estado de revisión | VARCHAR | 20 | No | — | pendiente\_revision \| confirmada | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | Sí | FK | FK → paciente.id. Se llena cuando la solicitud origina al Paciente | — |

**Escriben:** Secretaria · registrar() (CU-01); Representante · registrar() (CU-01); Secretaria · confirmar() (CU-01).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 3.5 cita

Encuentro programado. Una sola tabla con columna tipo para todos los encuentros. Viene de la clase **Cita**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `tipo` | tipo | Tipo | VARCHAR | 30 | No | — | entrevista\_inicial \| presentacion\_plan \| capacitacion \| reunion\_docente \| visita\_aula \| entrega\_informe | — |
| `fecha` | fecha | Fecha | DATE | — | No | — | — | — |
| `hora` | hora | Hora | TIME | — | No | — | — | — |
| `lugar` | lugar | Lugar del encuentro | VARCHAR | 200 | No | — | — | — |
| `estado` | estado | Estado de la cita | VARCHAR | 15 | No | — | programada \| realizada \| cancelada | — |
| `solicitud_atencion_id` | — | Referencia a `solicitud_atencion` | BIGINT | — | Sí | FK | FK → solicitud\_atencion.id | — |
| `representante_id` | — | Referencia a `representante` | BIGINT | — | Sí | FK | FK → representante.id | — |
| `docente_id` | — | Referencia a `docente` | BIGINT | — | Sí | FK | FK → docente.id | — |
| `profesional_id` | — | Referencia a `profesional` | BIGINT | — | Sí | FK | FK → profesional.id | — |
| `plan_intervencion_id` | — | Referencia a `plan_intervencion` | BIGINT | — | Sí | FK | FK → plan\_intervencion.id | — |
| `informe_id` | — | Referencia a `informe` | BIGINT | — | Sí | FK | FK → informe.id | — |

Restricciones: CHECK: tipo = 'entrevista\_inicial' exige solicitud\_atencion\_id; CHECK: tipo = 'entrega\_informe' exige informe\_id.

**Escriben:** Secretaria · programar() (CU-01, CU-06, CU-09, CU-10, CU-11); Secretaria · asignarEntrevista() (CU-01); Secretaria · generarRecordatorios() (CU-01, CU-06, CU-09, CU-10, CU-11).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 3.6 evaluacion\_externa

Evaluación diagnóstica que el Paciente trae de un profesional externo. Viene de la clase **Evaluación Externa**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | No | FK | FK → paciente.id | — |
| `fecha` | fecha | Fecha | DATE | — | No | — | — | — |
| `evaluador` | evaluador | Profesional que evaluó | VARCHAR | 150 | No | — | — | — |
| `institucion` | institucion | Institución del evaluador | VARCHAR | 200 | No | — | — | — |
| `diagnostico` | diagnostico | Diagnóstico | TEXT | — | No | — | — | Clínico · cifrado |
| `archivo` | archivo | Archivo adjunto | VARCHAR | 500 | Sí | — | Ruta del archivo | Clínico · cifrado |

**Escriben:** Coordinadora · registrar() (CU-02).

**Leen:** Coordinadora · consultar() (CU-05).

### 3.7 documento\_previo

Examen o informe previo que entrega el Representante. Viene de la clase **Documento Previo**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | No | FK | FK → paciente.id | — |
| `tipo` | tipo | Tipo | VARCHAR | 50 | No | — | — | — |
| `origen` | origen | Quién emitió el documento | VARCHAR | 150 | No | — | — | — |
| `fecha` | fecha | Fecha | DATE | — | No | — | — | — |
| `archivo` | archivo | Archivo adjunto | VARCHAR | 500 | No | — | — | Clínico · cifrado |

**Escriben:** Coordinadora · registrar() (CU-02).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 3.8 institucion\_educativa

Escuela o colegio al que asiste el Paciente. Viene de la clase **Institución Educativa**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `nombre` | nombre | Nombre | VARCHAR | 200 | No | — | — | — |
| `telefono` | telefono | Teléfono | VARCHAR | 15 | Sí | — | — | Personal |
| `direccion` | direccion | Dirección | VARCHAR | 300 | Sí | — | — | Personal |

**Escriben:** Coordinadora · registrar() (CU-02).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 3.9 docente

Docente de la Institución Educativa. Viene de la clase **Docente**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `institucion_educativa_id` | — | Referencia a `institucion_educativa` | BIGINT | — | No | FK | FK → institucion\_educativa.id | — |
| `nombres` | nombres | Nombres | VARCHAR | 150 | No | — | — | Personal |
| `telefono` | telefono | Teléfono | VARCHAR | 15 | No | — | Destino de recordatorios | Personal |
| `correo` | correo | Correo electrónico | VARCHAR | 254 | Sí | — | — | Personal |

**Escriben:** Coordinadora · registrar() (CU-02).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 3.10 consentimiento

Consentimiento firmado por el Representante para un Paciente. Viene de la clase **Consentimiento**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | No | FK | FK → paciente.id | — |
| `representante_id` | — | Referencia a `representante` | BIGINT | — | No | FK | FK → representante.id. Quien firma | — |
| `tipo` | tipo | Tipo de consentimiento | VARCHAR | 20 | No | — | atencion \| uso\_informacion | — |
| `fecha_firma` | fechaFirma | Fecha de firma | DATE | — | No | — | — | — |
| `archivo` | archivo | Archivo adjunto | VARCHAR | 500 | No | — | — | — |

**Escriben:** Secretaria · registrarFirma() (CU-03).

**Leen:** Representante · consultar() (CU-04); Coordinadora · consultar() (CU-10).

### 3.11 expediente\_clinico

Expediente clínico del Paciente: apertura, cierre y qué se comparte con terceros. Viene de la clase **Expediente Clínico**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | No | FK,UQ | FK → paciente.id | — |
| `fecha_apertura` | fechaApertura | Fecha de apertura | DATE | — | No | — | — | — |
| `estado` | estado | Estado del expediente | VARCHAR | 10 | No | — | abierto \| cerrado | — |
| `informacion_compartible` | informacionCompartibleConTerceros | Información que puede compartirse con terceros, según el Consentimiento de uso | TEXT | — | Sí | — | — | Clínico · cifrado |
| `fecha_cierre` | fechaCierre | Fecha de cierre | DATE | — | Sí | — | — | — |
| `plazo_conservacion` | plazoConservacion | Años que se conserva tras el cierre | SMALLINT | — | Sí | — | Años | — |

**Escriben:** Secretaria · abrir() (CU-04); Secretaria · registrarInformacionCompartible() (CU-04); Secretaria · cerrar() (CU-12).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 3.12 cuenta\_acceso

Credenciales del Representante para el portal. Viene de la clase **Cuenta de Acceso**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `representante_id` | — | Referencia a `representante` | BIGINT | — | No | FK,UQ | FK → representante.id | — |
| `usuario` | usuario | Nombre de usuario | VARCHAR | 50 | No | UQ | — | Personal |
| `contrasena_hash` | contrasena | Contraseña cifrada (hash) | VARCHAR | 255 | No | — | Solo el hash; el algoritmo se define en el DAS | Hash; nunca visible |

**Escriben:** Secretaria · crear() (CU-04).

**Leen:** Representante · iniciarSesion() (Ingresar al portal).

## 4. F2 Gestión de planes de intervención

6 tablas.

### 4.1 plan\_intervencion

Plan de intervención del Paciente. Cada ajuste crea una nueva versión. Viene de la clase **Plan de Intervención**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | No | FK | FK → paciente.id | — |
| `version_anterior_id` | — | Referencia a `plan_intervencion` | BIGINT | — | Sí | FK | FK → plan\_intervencion.id. Versión que reemplaza (ajuste) | — |
| `version` | version | Número de versión | SMALLINT | — | No | — | 1, 2, 3… | — |
| `estado` | estado | Estado del plan | VARCHAR | 15 | No | — | borrador \| listo \| aprobado \| reemplazado | — |
| `fecha_aprobacion` | fechaAprobacion | Fecha de aprobación | DATE | — | Sí | — | — | — |
| `vigencia` | vigencia | Fecha hasta la que rige | DATE | — | Sí | — | — | — |
| `tema_capacitacion` | temaCapacitacion | Tema de la capacitación a representantes | VARCHAR | 200 | Sí | — | — | — |
| `frecuencia_capacitacion` | frecuenciaCapacitacion | Frecuencia de la capacitación | VARCHAR | 100 | Sí | — | — | — |

**Escriben:** Coordinadora · crear() (CU-05); Terapeuta · registrarCapacitacion() (CU-05); Coordinadora · confirmarListo() (CU-05); Coordinadora · registrarAprobacion() (CU-06); Coordinadora · crearVersionAjustada() (CU-11).

**Leen:** Coordinadora · consultar() (CU-05); Representante · consultar() (CU-06).

### 4.2 area\_intervencion

Área del plan, con su Terapeuta y su diseño. Viene de la clase **Área de Intervención**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `plan_intervencion_id` | — | Referencia a `plan_intervencion` | BIGINT | — | No | FK | FK → plan\_intervencion.id | — |
| `area_terapeutica_id` | — | Referencia a `area_terapeutica` | BIGINT | — | No | FK | FK → area\_terapeutica.id | — |
| `profesional_id` | — | Referencia a `profesional` | BIGINT | — | No | FK | FK → profesional.id. Terapeuta asignado | — |
| `linea_base` | lineaBase | Situación inicial del área | TEXT | — | Sí | — | — | Clínico · cifrado |
| `objetivo_general` | objetivoGeneral | Objetivo general del área | TEXT | — | Sí | — | — | Clínico · cifrado |
| `metodologia` | metodologia | Metodología | TEXT | — | Sí | — | — | Clínico · cifrado |
| `intensidad_semanal` | intensidadSemanal | Intensidad semanal | NUMERIC | 4,1 | Sí | — | Horas por semana | — |
| `estado` | estado | Estado del área | VARCHAR | 10 | No | — | activa \| cerrada | — |

**Escriben:** Coordinadora · registrar() (CU-05); Coordinadora · asignarTerapeuta() (CU-05); Terapeuta · registrarDiseno() (CU-05); Coordinadora · cerrar() (CU-12).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 4.3 objetivo\_especifico

Objetivo de tres semanas dentro de un Área de Intervención. Viene de la clase **Objetivo Específico**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `area_intervencion_id` | — | Referencia a `area_intervencion` | BIGINT | — | No | FK | FK → area\_intervencion.id | — |
| `estudio_caso_id` | — | Referencia a `estudio_caso` | BIGINT | — | Sí | FK | FK → estudio\_caso.id. Estudio de Caso que lo evaluó | — |
| `descripcion` | descripcion | Descripción | TEXT | — | No | — | — | Clínico · cifrado |
| `fecha_inicio` | fechaInicio | Fecha de inicio | DATE | — | No | — | — | — |
| `plazo_semanas` | plazoSemanas | Plazo en semanas | SMALLINT | — | No | — | Por defecto 3 | — |
| `cumplimiento` | cumplimiento | Resultado de la evaluación | VARCHAR | 20 | Sí | — | logrado \| logrado\_en\_parte \| no\_logrado | Clínico · cifrado |
| `fecha_evaluacion` | fechaEvaluacion | Fecha de evaluación en el Estudio de Caso | DATE | — | Sí | — | — | — |

**Escriben:** Terapeuta · registrar() (CU-05); Terapeuta · registrarCumplimiento() (CU-11).

**Leen:** Terapeuta · consultarDesempenos() (CU-11).

### 4.4 actividad\_terapeutica

Actividad con la que se trabaja un Objetivo Específico. Viene de la clase **Actividad Terapéutica**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `objetivo_especifico_id` | — | Referencia a `objetivo_especifico` | BIGINT | — | No | FK | FK → objetivo\_especifico.id | — |
| `nombre` | nombre | Nombre | VARCHAR | 150 | No | — | — | — |
| `descripcion` | descripcion | Descripción | TEXT | — | Sí | — | — | Clínico · cifrado |
| `materiales` | materiales | Materiales que usa | VARCHAR | 300 | Sí | — | — | — |

**Escriben:** Terapeuta · registrar() (CU-05).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 4.5 propuesta

Propuesta generada por la IA y su revisión por el profesional (RNF-08). Viene de la clase **Propuesta**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `plan_intervencion_id` | — | Referencia a `plan_intervencion` | BIGINT | — | No | FK | FK → plan\_intervencion.id | — |
| `area_intervencion_id` | — | Referencia a `area_intervencion` | BIGINT | — | Sí | FK | FK → area\_intervencion.id. Solo en propuestas de actividades | — |
| `tipo` | tipo | Tipo de propuesta | VARCHAR | 12 | No | — | plan \| actividades | — |
| `areas_propuestas` | areasPropuestas | Áreas propuestas por la IA | JSONB | — | Sí | — | — | Clínico · cifrado |
| `objetivos_propuestos` | objetivosPropuestos | Objetivos propuestos | JSONB | — | Sí | — | — | Clínico · cifrado |
| `metodologia_propuesta` | metodologiaPropuesta | Metodología propuesta | TEXT | — | Sí | — | — | Clínico · cifrado |
| `intensidad_propuesta` | intensidadPropuesta | Intensidad propuesta | VARCHAR | 100 | Sí | — | — | — |
| `actividades_propuestas` | actividadesPropuestas | Actividades propuestas | JSONB | — | Sí | — | — | Clínico · cifrado |
| `estado_revision` | estadoRevision | Resultado de la revisión del profesional | VARCHAR | 12 | No | — | pendiente \| aceptada \| modificada \| rechazada | — |

**Escriben:** LLM · registrar() (Generar propuesta con IA); Coordinadora o Terapeuta · registrarRevision() (Generar propuesta con IA).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 4.6 horario\_terapeutico

Franja semanal de un Área de Intervención: día, hora y Espacio. Viene de la clase **Horario Terapéutico**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `area_intervencion_id` | — | Referencia a `area_intervencion` | BIGINT | — | No | FK | FK → area\_intervencion.id | — |
| `espacio_id` | — | Referencia a `espacio` | BIGINT | — | No | FK | FK → espacio.id | — |
| `dia_semana` | dia | Día de la semana | SMALLINT | — | No | — | 1 (lunes) a 7 (domingo) | — |
| `hora` | hora | Hora | TIME | — | No | — | — | — |

**Escriben:** Secretaria · registrar() (CU-07); Secretaria · generarSesiones() (CU-07).

**Leen:** Representante · consultar() (CU-07).

## 5. F3 Gestión de sesiones

7 tablas.

### 5.1 sesion

Sesión concreta generada por el Horario. Viene de la clase **Sesión**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `horario_terapeutico_id` | — | Referencia a `horario_terapeutico` | BIGINT | — | No | FK | FK → horario\_terapeutico.id | — |
| `espacio_id` | — | Referencia a `espacio` | BIGINT | — | No | FK | FK → espacio.id. Espacio efectivo (cambia si se reprograma) | — |
| `fecha` | fecha | Fecha | DATE | — | No | — | — | — |
| `hora` | hora | Hora | TIME | — | No | — | — | — |
| `asistencia` | asistencia | Si el Paciente asistió | BOOLEAN | — | Sí | — | — | — |
| `estado` | estado | Estado de la sesión | VARCHAR | 25 | No | — | programada \| realizada \| pendiente\_reprogramacion \| reprogramada | — |
| `observaciones` | observaciones | Observaciones | TEXT | — | Sí | — | — | Clínico · cifrado |
| `recomendaciones` | recomendaciones | Recomendaciones | TEXT | — | Sí | — | — | Clínico · cifrado |
| `motivo_reprogramacion` | motivoReprogramacion | Motivo de la reprogramación | VARCHAR | 255 | Sí | — | — | — |

**Escriben:** Secretaria · HorarioTerapeutico.generarSesiones() (CU-07); Secretaria · generarRecordatorio() (CU-07, CU-08); Terapeuta · registrarAsistencia() (CU-08); Terapeuta · registrarResultados() (CU-08); Secretaria · reprogramar() (CU-08).

**Leen:** Terapeuta · consultarAnteriores() (CU-08).

### 5.2 desempeno\_sesion

Desempeño del Paciente en un Objetivo Específico durante una Sesión. Viene de la clase **Desempeño en Sesión**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `sesion_id` | — | Referencia a `sesion` | BIGINT | — | No | FK | FK → sesion.id | — |
| `objetivo_especifico_id` | — | Referencia a `objetivo_especifico` | BIGINT | — | No | FK | FK → objetivo\_especifico.id | — |
| `desempeno` | desempeno | Nivel de desempeño en el objetivo | VARCHAR | 50 | No | — | Escala por confirmar con la clínica | Clínico · cifrado |
| `observacion` | observacion | Observación sobre ese objetivo | VARCHAR | 500 | Sí | — | — | Clínico · cifrado |

Restricciones: UNIQUE (sesion\_id, objetivo\_especifico\_id).

**Escriben:** Terapeuta · registrar() (CU-08).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 5.3 incidente

Crisis, autolesión o agresión ocurrida en una Sesión. Viene de la clase **Incidente**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `sesion_id` | — | Referencia a `sesion` | BIGINT | — | No | FK | FK → sesion.id | — |
| `tipo` | tipo | Tipo de incidente | VARCHAR | 15 | No | — | crisis \| autolesion \| agresion | — |
| `descripcion` | descripcion | Descripción | TEXT | — | No | — | — | Clínico · cifrado |
| `acciones_tomadas` | accionesTomadas | Acciones tomadas | TEXT | — | No | — | — | Clínico · cifrado |
| `fecha` | fecha | Fecha | DATE | — | No | — | — | — |
| `hora` | hora | Hora | TIME | — | No | — | — | — |

**Escriben:** Terapeuta · registrar() (CU-08); Terapeuta · notificar() (CU-08).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 5.4 tarea

Tarea para la casa asignada al Representante. Viene de la clase **Tarea**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `objetivo_especifico_id` | — | Referencia a `objetivo_especifico` | BIGINT | — | No | FK | FK → objetivo\_especifico.id | — |
| `representante_id` | — | Referencia a `representante` | BIGINT | — | No | FK | FK → representante.id | — |
| `descripcion` | descripcion | Descripción | VARCHAR | 500 | No | — | — | Clínico · cifrado |
| `frecuencia` | frecuencia | Frecuencia con que se hace | VARCHAR | 100 | No | — | — | — |
| `observaciones` | observaciones | Observaciones | TEXT | — | Sí | — | — | Clínico · cifrado |

**Escriben:** Terapeuta · asignar() (CU-09); Terapeuta · registrarObservaciones() (CU-09).

**Leen:** Representante · consultar() (CU-09).

### 5.5 recomendacion

Recomendación del Terapeuta para un Docente. Viene de la clase **Recomendación**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `area_intervencion_id` | — | Referencia a `area_intervencion` | BIGINT | — | No | FK | FK → area\_intervencion.id | — |
| `docente_id` | — | Referencia a `docente` | BIGINT | — | No | FK | FK → docente.id | — |
| `descripcion` | descripcion | Descripción | TEXT | — | No | — | — | Clínico · cifrado |
| `fecha` | fecha | Fecha | DATE | — | No | — | — | — |

**Escriben:** Terapeuta · registrar() (CU-10).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 5.6 adaptacion\_curricular

Adaptación curricular sugerida por el Terapeuta y aprobada por la Coordinadora. Viene de la clase **Adaptación Curricular**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `area_intervencion_id` | — | Referencia a `area_intervencion` | BIGINT | — | No | FK | FK → area\_intervencion.id | — |
| `institucion_educativa_id` | — | Referencia a `institucion_educativa` | BIGINT | — | No | FK | FK → institucion\_educativa.id | — |
| `descripcion` | descripcion | Descripción | TEXT | — | No | — | — | Clínico · cifrado |
| `fecha` | fecha | Fecha | DATE | — | No | — | — | — |
| `estado` | estado | Estado de la adaptación | VARCHAR | 10 | No | — | sugerida \| aprobada | — |

**Escriben:** Terapeuta · registrar() (CU-10); Coordinadora · aprobar() (CU-10).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 5.7 informe

Informe de avance o de alta, con sus fechas de entrega. Viene de la clase **Informe**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | No | FK | FK → paciente.id | — |
| `estudio_caso_id` | — | Referencia a `estudio_caso` | BIGINT | — | Sí | FK,UQ | FK → estudio\_caso.id. Obligatorio si tipo = avance | — |
| `alta_id` | — | Referencia a `alta` | BIGINT | — | Sí | FK,UQ | FK → alta.id. Obligatorio si tipo = alta | — |
| `tipo` | tipo | Tipo de informe | VARCHAR | 10 | No | — | avance \| alta | — |
| `contenido` | contenido | Contenido | TEXT | — | Sí | — | — | Clínico · cifrado |
| `fecha_elaboracion` | fechaElaboracion | Fecha de elaboración | DATE | — | No | — | — | — |
| `historia_proceso` | historiaProceso | Historia del proceso | TEXT | — | Sí | — | — | Clínico · cifrado |
| `logros` | logros | Logros | TEXT | — | Sí | — | — | Clínico · cifrado |
| `recomendaciones` | recomendaciones | Recomendaciones | TEXT | — | Sí | — | — | Clínico · cifrado |
| `fecha_entrega_representante` | fechaEntregaRepresentante | Fecha de entrega al Representante | DATE | — | Sí | — | — | — |
| `fecha_entrega_institucion` | fechaEntregaInstitucion | Fecha de entrega a la Institución Educativa | DATE | — | Sí | — | — | — |

Restricciones: CHECK: tipo = 'avance' exige estudio\_caso\_id; CHECK: tipo = 'alta' exige alta\_id.

**Escriben:** Coordinadora · elaborar() (CU-11, CU-12); Coordinadora · registrarEntrega() (CU-10, CU-11, CU-12).

**Leen:** Representante · consultar() (CU-11, CU-12).

## 6. F4 Gestión de seguimiento

5 tablas.

### 6.1 estudio\_caso

Reunión mensual del equipo sobre un Paciente. Viene de la clase **Estudio de Caso**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | No | FK | FK → paciente.id | — |
| `fecha` | fecha | Fecha | DATE | — | No | — | — | — |
| `hora` | hora | Hora | TIME | — | No | — | — | — |
| `acuerdos` | acuerdos | Acuerdos del equipo | TEXT | — | Sí | — | — | Clínico · cifrado |

**Escriben:** Secretaria · programar() (CU-11); Secretaria · generarRecordatorios() (CU-11); Coordinadora · registrarAcuerdos() (CU-11).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 6.2 estudio\_caso\_participante

Profesionales que participan en un Estudio de Caso. Es una tabla de diseño (Participantes del Estudio de Caso).

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `estudio_caso_id` | — | Referencia a `estudio_caso` | BIGINT | — | No | FK | FK → estudio\_caso.id | — |
| `profesional_id` | — | Referencia a `profesional` | BIGINT | — | No | FK | FK → profesional.id | — |

Restricciones: UNIQUE (estudio\_caso\_id, profesional\_id).

**Escriben:** Secretaria · EstudioCaso.programar() (CU-11).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 6.3 nota

Nota de un Terapeuta para el equipo, dentro del Expediente. Viene de la clase **Nota**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `expediente_clinico_id` | — | Referencia a `expediente_clinico` | BIGINT | — | No | FK | FK → expediente\_clinico.id | — |
| `area_intervencion_id` | — | Referencia a `area_intervencion` | BIGINT | — | No | FK | FK → area\_intervencion.id | — |
| `contenido` | contenido | Contenido | TEXT | — | No | — | — | Clínico · cifrado |
| `fecha` | fecha | Fecha | DATE | — | No | — | — | — |

**Escriben:** Terapeuta · registrar() (CU-11).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 6.4 alta

Alta por área o general del Paciente. Viene de la clase **Alta**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | No | FK | FK → paciente.id | — |
| `alcance` | alcance | Alcance del alta | VARCHAR | 10 | No | — | area \| general | — |
| `tipo` | tipo | Tipo de alta | VARCHAR | 30 | No | — | objetivos\_cumplidos \| motivos\_externos | — |
| `fecha` | fecha | Fecha | DATE | — | No | — | — | — |
| `motivo` | motivo | Motivo | VARCHAR | 500 | Sí | — | — | Clínico · cifrado |

**Escriben:** Coordinadora · registrar() (CU-12).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 6.5 alta\_area

Áreas de Intervención que cierra un Alta. Es una tabla de diseño (Áreas que cierra el Alta).

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `alta_id` | — | Referencia a `alta` | BIGINT | — | No | FK | FK → alta.id | — |
| `area_intervencion_id` | — | Referencia a `area_intervencion` | BIGINT | — | No | FK | FK → area\_intervencion.id | — |

Restricciones: UNIQUE (alta\_id, area\_intervencion\_id).

**Escriben:** Coordinadora · Alta.registrar() y AreaIntervencion.cerrar() (CU-12).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

## 7. S1 Gestión de recursos del centro

7 tablas.

### 7.1 profesional

Terapeuta o Coordinadora del centro. Viene de la clase **Profesional**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `area_terapeutica_id` | — | Referencia a `area_terapeutica` | BIGINT | — | No | FK | FK → area\_terapeutica.id. Especialidad | — |
| `nombres` | nombres | Nombres | VARCHAR | 150 | No | — | — | Personal |
| `apellidos` | apellidos | Apellidos | VARCHAR | 150 | No | — | — | Personal |
| `cedula` | cedula | Cédula de identidad | VARCHAR | 10 | No | UQ | — | Personal |
| `telefono` | telefono | Teléfono | VARCHAR | 15 | No | — | — | Personal |
| `habilitacion` | habilitacion | Registro o habilitación profesional | VARCHAR | 50 | No | — | — | — |
| `rol` | rol | Rol en el centro | VARCHAR | 15 | No | — | terapeuta \| coordinadora | — |

**Escriben:** Secretaria · registrar() (CU-13).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 7.2 area\_terapeutica

Catálogo de especialidades del centro. Viene de la clase **Área Terapéutica**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `nombre` | nombre | Nombre | VARCHAR | 60 | No | UQ | — | — |

**Escriben:** Secretaria (carga inicial del catálogo; no tiene caso de uso propio).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 7.3 espacio

Sala del centro. Viene de la clase **Espacio**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `nombre` | nombre | Nombre | VARCHAR | 100 | No | — | — | — |
| `tipo` | tipo | Tipo de sala | VARCHAR | 10 | No | — | individual \| grupal \| sensorial | — |
| `capacidad` | capacidad | Capacidad de personas | SMALLINT | — | No | — | — | — |

**Escriben:** Secretaria · registrar() (CU-13).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 7.4 disponibilidad

Franja semanal disponible de un Profesional o de un Espacio. Viene de la clase **Disponibilidad**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `profesional_id` | — | Referencia a `profesional` | BIGINT | — | Sí | FK | FK → profesional.id | — |
| `espacio_id` | — | Referencia a `espacio` | BIGINT | — | Sí | FK | FK → espacio.id | — |
| `dia_semana` | dias | Día de la semana | SMALLINT | — | No | — | Una fila por día; 1 a 7 | — |
| `hora_inicio` | horaInicio | Hora de inicio | TIME | — | No | — | — | — |
| `hora_fin` | horaFin | Hora de fin | TIME | — | No | — | — | — |

Restricciones: CHECK: exactamente uno de profesional\_id o espacio\_id; CHECK: hora\_fin > hora\_inicio.

**Escriben:** Secretaria · registrar() (CU-14); Secretaria · registrarAusencia() (CU-14).

**Leen:** Coordinadora · consultar() (CU-07); Secretaria · consultar() (CU-08).

### 7.5 ausencia

Ausencia de un Profesional dentro de su Disponibilidad. Es una tabla de diseño: separa el atributo multivaluado `ausencias` de la clase Disponibilidad.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `disponibilidad_id` | — | Referencia a `disponibilidad` | BIGINT | — | No | FK | FK → disponibilidad.id | — |
| `inicio` | ausencias | Primer día de la ausencia | DATE | — | No | — | — | — |
| `fin` | ausencias | Último día de la ausencia | DATE | — | No | — | — | — |
| `motivo` | ausencias | Motivo | VARCHAR | 255 | No | — | — | — |

Restricciones: CHECK: fin >= inicio.

**Escriben:** Secretaria · Disponibilidad.registrarAusencia() (CU-14).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 7.6 material\_didactico

Material didáctico del centro. Viene de la clase **Material Didáctico**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `area_terapeutica_id` | — | Referencia a `area_terapeutica` | BIGINT | — | No | FK | FK → area\_terapeutica.id | — |
| `nombre` | nombre | Nombre | VARCHAR | 150 | No | — | — | — |
| `cantidad` | cantidad | Unidades disponibles | INTEGER | — | No | — | >= 0 | — |
| `estado` | estado | Estado del material | VARCHAR | 30 | No | — | — | — |

**Escriben:** Secretaria · registrar() (CU-13).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 7.7 prestamo

Préstamo de material didáctico a un Profesional. Viene de la clase **Préstamo**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `profesional_id` | — | Referencia a `profesional` | BIGINT | — | No | FK | FK → profesional.id | — |
| `material_didactico_id` | — | Referencia a `material_didactico` | BIGINT | — | No | FK | FK → material\_didactico.id | — |
| `fecha_entrega` | fechaEntrega | Fecha de entrega | DATE | — | No | — | — | — |
| `fecha_devolucion_prevista` | fechaDevolucionPrevista | Fecha prevista de devolución | DATE | — | No | — | — | — |
| `fecha_devolucion_efectiva` | fechaDevolucionEfectiva | Fecha real de devolución | DATE | — | Sí | — | NULL mientras esté abierto | — |

**Escriben:** Secretaria · registrar() (CU-14); Secretaria · cerrar() (CU-14).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

## 8. S2 Gestión de pagos

4 tablas.

### 8.1 pagador

Persona o empresa a cuyo nombre se factura. Viene de la clase **Pagador**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `nombre_razon_social` | nombreORazonSocial | Nombre o razón social para la factura | VARCHAR | 300 | No | — | — | Personal |
| `cedula_ruc` | cedulaORuc | Cédula o RUC | VARCHAR | 13 | No | UQ | 10 (cédula) o 13 (RUC) dígitos | Personal |
| `correo` | correo | Correo electrónico | VARCHAR | 254 | No | — | — | Personal |
| `telefono` | telefono | Teléfono | VARCHAR | 15 | No | — | — | Personal |

**Escriben:** Secretaria · registrar() (CU-15).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 8.2 pago

Ingreso de dinero registrado por la Secretaria (§7.5). Viene de la clase **Pago**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `paciente_id` | — | Referencia a `paciente` | BIGINT | — | No | FK | FK → paciente.id | — |
| `pagador_id` | — | Referencia a `pagador` | BIGINT | — | No | FK | FK → pagador.id | — |
| `numero_registro` | numeroRegistro | Número de registro | VARCHAR | 10 | No | UQ | PAG-001… | — |
| `fecha_pago` | fechaPago | Día en que ingresó el dinero | DATE | — | No | — | — | — |
| `mes_pagado` | mesPagado | Mes que cubre | CHAR | 7 | No | — | AAAA-MM | — |
| `monto_total_pagado` | montoTotalPagado | Monto recibido | NUMERIC | 10,2 | No | — | > 0 | — |
| `tipo_pago` | tipoPago | Tipo de pago | VARCHAR | 25 | No | — | mensualidad\_completa \| abono\_parcial \| saldo\_pendiente | — |
| `metodo_pago` | metodoPago | Método de pago | VARCHAR | 15 | No | — | transferencia \| deposito \| efectivo \| tarjeta | — |
| `observaciones` | observaciones | Observaciones | VARCHAR | 255 | Sí | — | — | — |

**Escriben:** Secretaria · registrar() (CU-15).

**Leen:** Representante · consultar() (CU-15); Secretaria · consultarSaldosPendientes() y generarReporteMensual() (CU-16).

### 8.3 pago\_area

Áreas Terapéuticas que cubre un Pago. Es una tabla de diseño (Áreas incluidas en el Pago).

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `pago_id` | — | Referencia a `pago` | BIGINT | — | No | FK | FK → pago.id | — |
| `area_terapeutica_id` | — | Referencia a `area_terapeutica` | BIGINT | — | No | FK | FK → area\_terapeutica.id | — |

Restricciones: UNIQUE (pago\_id, area\_terapeutica\_id).

**Escriben:** Secretaria · Pago.registrar() (CU-15).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

### 8.4 comprobante\_pago

Respaldo de un Pago que no es en efectivo. Viene de la clase **Comprobante de Pago**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `pago_id` | — | Referencia a `pago` | BIGINT | — | No | FK,UQ | FK → pago.id | — |
| `banco_receptor` | bancoReceptor | Banco que recibió | VARCHAR | 100 | No | — | — | — |
| `numero_comprobante` | numeroComprobante | Número de comprobante | VARCHAR | 30 | No | — | — | — |
| `archivo_adjunto` | archivoAdjunto | Foto o PDF del comprobante | VARCHAR | 500 | No | — | JPG, PNG o PDF | — |

**Escriben:** Secretaria · registrar() (CU-15).

**Leen:** sin consulta propia en los diagramas de secuencia; se usa a través de sus relaciones.

## 9. Tabla compartida

1 tabla, usada por F1, F3 y F4.

### 9.1 recordatorio

Mensaje de WhatsApp programado para un destinatario. Viene de la clase **Recordatorio**.

| Columna | Atributo de clase | Descripción | Tipo | Long. | Nulo | Clave | Valores o regla | Protección |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `id` | — | Identificador de la fila | BIGINT | — | No | PK | Identificador técnico generado (IDENTITY) | — |
| `cita_id` | — | Referencia a `cita` | BIGINT | — | Sí | FK | FK → cita.id | — |
| `sesion_id` | — | Referencia a `sesion` | BIGINT | — | Sí | FK | FK → sesion.id | — |
| `estudio_caso_id` | — | Referencia a `estudio_caso` | BIGINT | — | Sí | FK | FK → estudio\_caso.id | — |
| `nombre_destinatario` | nombreDestinatario | Nombre del destinatario | VARCHAR | 150 | No | — | — | Personal |
| `telefono_destino` | telefonoDestino | Teléfono de WhatsApp del destinatario | VARCHAR | 15 | No | — | — | Personal |
| `fecha_envio` | fechaEnvio | Fecha de envío | DATE | — | No | — | — | — |
| `hora_envio` | horaEnvio | Hora de envío | TIME | — | No | — | — | — |
| `estado` | estado | Estado del envío | VARCHAR | 10 | No | — | pendiente \| enviado \| fallido \| anulado | — |

Restricciones: CHECK: exactamente uno de cita\_id, sesion\_id o estudio\_caso\_id.

**Escriben:** Cita, Sesión o Estudio de Caso · generarRecordatorios() (F1–F4); Temporizador · activar() (§8.1); Servicio de notificaciones · registrarEstado() (§8.1); caso de uso que cancela o reprograma · anular() (§8.1).

**Leen:** Secretaria · consultar() (§8.1 Enviar recordatorio de cita).

El mensaje solo lleva fecha, hora, lugar y nombre; nunca datos clínicos (RNF-05).

## 10. Dominios de valores

Columnas con lista cerrada de valores. Cada una se implementa con un CHECK (o un tipo ENUM).

| Tabla.columna | Valores permitidos |
| --- | --- |
| `solicitud_atencion.canal` | presencial, web |
| `solicitud_atencion.estado` | pendiente\_revision, confirmada |
| `cita.tipo` | entrevista\_inicial, presentacion\_plan, capacitacion, reunion\_docente, visita\_aula, entrega\_informe |
| `cita.estado` | programada, realizada, cancelada |
| `consentimiento.tipo` | atencion, uso\_informacion |
| `expediente_clinico.estado` | abierto, cerrado |
| `plan_intervencion.estado` | borrador, listo, aprobado, reemplazado |
| `area_intervencion.estado` | activa, cerrada |
| `objetivo_especifico.cumplimiento` | logrado, logrado\_en\_parte, no\_logrado |
| `propuesta.tipo` | plan, actividades |
| `propuesta.estado_revision` | pendiente, aceptada, modificada, rechazada |
| `sesion.estado` | programada, realizada, pendiente\_reprogramacion, reprogramada |
| `incidente.tipo` | crisis, autolesion, agresion |
| `adaptacion_curricular.estado` | sugerida, aprobada |
| `informe.tipo` | avance, alta |
| `alta.alcance` | area, general |
| `alta.tipo` | objetivos\_cumplidos, motivos\_externos |
| `profesional.rol` | terapeuta, coordinadora |
| `espacio.tipo` | individual, grupal, sensorial |
| `pago.tipo_pago` | mensualidad\_completa, abono\_parcial, saldo\_pendiente |
| `pago.metodo_pago` | transferencia, deposito, efectivo, tarjeta |
| `recordatorio.estado` | pendiente, enviado, fallido, anulado |

## 11. Llaves foráneas y cardinalidad

Las 66 FK del modelo, con la cardinalidad que implementan. «Hija» es la tabla que guarda la FK; la cardinalidad se lee hija — padre.

| Tabla hija | Columna FK | Tabla padre | Cardinalidad | Al borrar el padre |
| --- | --- | --- | --- | --- |
| `paciente` | `institucion_educativa_id` | `institucion_educativa` | 0..\* — 0..1 | RESTRICT |
| `representante_paciente` | `representante_id` | `representante` | 0..\* — 1 | CASCADE |
| `representante_paciente` | `paciente_id` | `paciente` | 0..\* — 1 | CASCADE |
| `solicitud_atencion` | `paciente_id` | `paciente` | 0..\* — 0..1 | RESTRICT |
| `cita` | `solicitud_atencion_id` | `solicitud_atencion` | 0..\* — 0..1 | RESTRICT |
| `cita` | `representante_id` | `representante` | 0..\* — 0..1 | RESTRICT |
| `cita` | `docente_id` | `docente` | 0..\* — 0..1 | RESTRICT |
| `cita` | `profesional_id` | `profesional` | 0..\* — 0..1 | RESTRICT |
| `cita` | `plan_intervencion_id` | `plan_intervencion` | 0..\* — 0..1 | RESTRICT |
| `cita` | `informe_id` | `informe` | 0..\* — 0..1 | RESTRICT |
| `evaluacion_externa` | `paciente_id` | `paciente` | 0..\* — 1 | RESTRICT |
| `documento_previo` | `paciente_id` | `paciente` | 0..\* — 1 | RESTRICT |
| `docente` | `institucion_educativa_id` | `institucion_educativa` | 0..\* — 1 | RESTRICT |
| `consentimiento` | `paciente_id` | `paciente` | 0..\* — 1 | RESTRICT |
| `consentimiento` | `representante_id` | `representante` | 0..\* — 1 | RESTRICT |
| `expediente_clinico` | `paciente_id` | `paciente` | 0..1 — 1 | RESTRICT |
| `cuenta_acceso` | `representante_id` | `representante` | 0..1 — 1 | RESTRICT |
| `plan_intervencion` | `paciente_id` | `paciente` | 0..\* — 1 | RESTRICT |
| `plan_intervencion` | `version_anterior_id` | `plan_intervencion` | 0..\* — 0..1 | RESTRICT |
| `area_intervencion` | `plan_intervencion_id` | `plan_intervencion` | 0..\* — 1 | RESTRICT |
| `area_intervencion` | `area_terapeutica_id` | `area_terapeutica` | 0..\* — 1 | RESTRICT |
| `area_intervencion` | `profesional_id` | `profesional` | 0..\* — 1 | RESTRICT |
| `objetivo_especifico` | `area_intervencion_id` | `area_intervencion` | 0..\* — 1 | RESTRICT |
| `objetivo_especifico` | `estudio_caso_id` | `estudio_caso` | 0..\* — 0..1 | RESTRICT |
| `actividad_terapeutica` | `objetivo_especifico_id` | `objetivo_especifico` | 0..\* — 1 | RESTRICT |
| `propuesta` | `plan_intervencion_id` | `plan_intervencion` | 0..\* — 1 | RESTRICT |
| `propuesta` | `area_intervencion_id` | `area_intervencion` | 0..\* — 0..1 | RESTRICT |
| `horario_terapeutico` | `area_intervencion_id` | `area_intervencion` | 0..\* — 1 | RESTRICT |
| `horario_terapeutico` | `espacio_id` | `espacio` | 0..\* — 1 | RESTRICT |
| `sesion` | `horario_terapeutico_id` | `horario_terapeutico` | 0..\* — 1 | RESTRICT |
| `sesion` | `espacio_id` | `espacio` | 0..\* — 1 | RESTRICT |
| `desempeno_sesion` | `sesion_id` | `sesion` | 0..\* — 1 | CASCADE |
| `desempeno_sesion` | `objetivo_especifico_id` | `objetivo_especifico` | 0..\* — 1 | CASCADE |
| `incidente` | `sesion_id` | `sesion` | 0..\* — 1 | RESTRICT |
| `tarea` | `objetivo_especifico_id` | `objetivo_especifico` | 0..\* — 1 | RESTRICT |
| `tarea` | `representante_id` | `representante` | 0..\* — 1 | RESTRICT |
| `recomendacion` | `area_intervencion_id` | `area_intervencion` | 0..\* — 1 | RESTRICT |
| `recomendacion` | `docente_id` | `docente` | 0..\* — 1 | RESTRICT |
| `adaptacion_curricular` | `area_intervencion_id` | `area_intervencion` | 0..\* — 1 | RESTRICT |
| `adaptacion_curricular` | `institucion_educativa_id` | `institucion_educativa` | 0..\* — 1 | RESTRICT |
| `informe` | `paciente_id` | `paciente` | 0..\* — 1 | RESTRICT |
| `informe` | `estudio_caso_id` | `estudio_caso` | 0..1 — 0..1 | RESTRICT |
| `informe` | `alta_id` | `alta` | 0..1 — 0..1 | RESTRICT |
| `estudio_caso` | `paciente_id` | `paciente` | 0..\* — 1 | RESTRICT |
| `estudio_caso_participante` | `estudio_caso_id` | `estudio_caso` | 0..\* — 1 | CASCADE |
| `estudio_caso_participante` | `profesional_id` | `profesional` | 0..\* — 1 | CASCADE |
| `nota` | `expediente_clinico_id` | `expediente_clinico` | 0..\* — 1 | RESTRICT |
| `nota` | `area_intervencion_id` | `area_intervencion` | 0..\* — 1 | RESTRICT |
| `alta` | `paciente_id` | `paciente` | 0..\* — 1 | RESTRICT |
| `alta_area` | `alta_id` | `alta` | 0..\* — 1 | CASCADE |
| `alta_area` | `area_intervencion_id` | `area_intervencion` | 0..\* — 1 | CASCADE |
| `profesional` | `area_terapeutica_id` | `area_terapeutica` | 0..\* — 1 | RESTRICT |
| `disponibilidad` | `profesional_id` | `profesional` | 0..\* — 0..1 | RESTRICT |
| `disponibilidad` | `espacio_id` | `espacio` | 0..\* — 0..1 | RESTRICT |
| `ausencia` | `disponibilidad_id` | `disponibilidad` | 0..\* — 1 | CASCADE |
| `material_didactico` | `area_terapeutica_id` | `area_terapeutica` | 0..\* — 1 | RESTRICT |
| `prestamo` | `profesional_id` | `profesional` | 0..\* — 1 | RESTRICT |
| `prestamo` | `material_didactico_id` | `material_didactico` | 0..\* — 1 | RESTRICT |
| `pago` | `paciente_id` | `paciente` | 0..\* — 1 | RESTRICT |
| `pago` | `pagador_id` | `pagador` | 0..\* — 1 | RESTRICT |
| `pago_area` | `pago_id` | `pago` | 0..\* — 1 | CASCADE |
| `pago_area` | `area_terapeutica_id` | `area_terapeutica` | 0..\* — 1 | CASCADE |
| `comprobante_pago` | `pago_id` | `pago` | 0..1 — 1 | RESTRICT |
| `recordatorio` | `cita_id` | `cita` | 0..\* — 0..1 | RESTRICT |
| `recordatorio` | `sesion_id` | `sesion` | 0..\* — 0..1 | RESTRICT |
| `recordatorio` | `estudio_caso_id` | `estudio_caso` | 0..\* — 0..1 | RESTRICT |

## 12. Protección, pendientes y cambios

### 12.1 Reglas de acceso y protección

El diccionario marca 28 columnas como **Personal** y 33 como **Clínico · cifrado**. Estas reglas, de la Especificación v15, se aplican sobre esas columnas:

| RNF | Regla | Dónde se ve en el diccionario |
| --- | --- | --- |
| RNF-01 | Cada Terapeuta escribe solo en su propia Área de Intervención | `area_intervencion.profesional_id` decide quién escribe en objetivos, actividades, sesiones, tareas, recomendaciones y notas de esa área |
| RNF-02 | La Secretaria no ve contenido clínico (propuesta; por confirmar) | Columnas «Clínico · cifrado» |
| RNF-03 | El portal muestra solo datos del Paciente representado | `representante_paciente` filtra lo que ve cada Representante |
| RNF-05 | Los recordatorios de WhatsApp no llevan datos clínicos | `recordatorio` solo guarda destinatario, teléfono, fecha, hora y estado |
| RNF-06 | Se audita quién crea, modifica o consulta datos clínicos | Se resuelve en el DAS (bitácora); no es una tabla de negocio |
| RNF-07 | Los datos clínicos se guardan cifrados | Columnas «Clínico · cifrado»; `cuenta_acceso.contrasena_hash` guarda solo el hash |
| RNF-08 | Las propuestas de la IA se guardan con su estado de revisión | `propuesta.estado_revision` |
| RNF-09 | El RAG trabaja con datos seudonimizados | Al LLM no se envían columnas «Personal» |

### 12.2 Datos sin definir

| Dato | Situación | Quién lo define |
| --- | --- | --- |
| `desempeno_sesion.desempeno` | La escala (numérica, por niveles o por apoyos) no está fijada; se deja VARCHAR(50) | Coordinadora y Terapeutas |
| `area_terapeutica.nombre` | Faltan los valores del catálogo (lenguaje, ocupacional, conductual…) | Coordinadora |
| RNF-02 | Falta confirmar si la Secretaria puede ver contenido clínico | Coordinadora |
| `material_didactico.estado` | No hay lista cerrada de estados | Secretaria |
| Algoritmo de hash y cifrado | Se decide en el Documento de Arquitectura (DAS) | Equipo de arquitectura |

### 12.3 Cambios frente al diccionario anterior

| Antes | Ahora (v15) | Motivo |
| --- | --- | --- |
| 35 entidades y 147 atributos | 42 tablas y 267 columnas | Se alinea con las 37 clases v15 y se agregan 5 tablas de diseño |
| Listas y detalles en JSONB | Tablas propias (`ausencia`, `pago_area`, `alta_area`, `estudio_caso_participante`) | Primera forma normal; se pueden consultar y validar |
| JSONB en varias tablas | JSONB solo en `propuesta` | Es el único contenido que llega sin estructura fija (salida del LLM) |
| Relaciones sin FK explícita | 66 FK con cardinalidad y regla de borrado | Integridad referencial |
| `parentesco` y `custodia` en Representante | En `representante_paciente` | Dependen del par Representante–Paciente, no solo del Representante |
| `dias` como lista en Disponibilidad | `dia_semana`, una fila por día | Primera forma normal |
| `contrasena` | `contrasena_hash` | Nunca se guarda la contraseña en claro |
| Dos `{xor}` en el diagrama de clases | CHECK en `disponibilidad` y `recordatorio` | La base de datos hace cumplir la regla |
| Sin columna de protección | Columna Protección en cada tabla | Traza a RNF-05, RNF-07 y RNF-09 |
| Sin trazabilidad de uso | Líneas Escriben y Leen por tabla | Traza a casos de uso y diagramas de secuencia v15; base del linaje de datos |
