# Especificación de casos de uso CIMA v15

> Basado en ISO/IEC/IEEE 29148:2018 · Versión 15.0.0

> Conversión a Markdown. Se conserva el contenido textual y la separación por páginas.


---

## Página 1

Especificación de casos de uso CIMA v15
 ​Nov 17, 2026   ·  ​brian

Basado en ISO/IEC/IEEE 29148:2018 · Versión 15.0.0 · Fuente: diagrama de casos de uso v15

1. Introducción

Esta especificación describe cómo trabajará cada actor con el sistema nuevo de CIMA
(sede Loja). Solo recoge interacciones: usuarios, permisos y auditoría se diseñan después.
El mapa de capacidades describe cómo funciona hoy la clínica, y los casos de uso, cómo se
trabajará con la solución.

  Título          Especificación de casos de uso

 Subtítulo      Sistema de gestión clínica y terapéutica de CIMA

 Versión         15.0.0

 Autor        [Nombres del equipo]

 Revisado por  Armando Cabrera — Docente tutor de la materia
              de Arquitectura de Software

 Estado       En revisión

1.1 Actores

Es actor quien usa el sistema. El Paciente nunca lo usa y siempre aparece como entidad.

 Actor                Tipo           Canal              Qué hace en el sistema

  Secretario/a («la        Principal        Aplicación interna       Solicitudes,
  Secretaria»)                                                  representantes,
                                                              consentimientos,
                                                              expediente, cuenta de
                                                              acceso, citas, horario,
                                                             recursos y pagos

 Coordinador/a («la     Principal        Aplicación interna      Información clínica del
 Coordinadora»)                                                 Paciente, diseño y
                                                           aprobación del plan,
                                                             Estudio de Caso, informes
                                                       y alta

                                                                                                                                 Page 1 of 27


---

## Página 2

Actor                Tipo           Canal              Qué hace en el sistema

 Terapeuta              Principal        Aplicación interna     Su Área de Intervención,
                                                               Sesiones, Tareas en casa,
                                                      Recomendaciones y
                                                           cumplimiento de Objetivos
                                                               Específicos

 Representante       Secundario     Formulario web sin       Solicita atención por la
                                    cuenta y portal con    web y consulta la
                                        usuario y contraseña    información de su
                                                           representado

 LLM                 Secundario   —                  Genera propuestas de plan
                        (sistema)                          y de actividades

 RAG                 Secundario   —                   Recupera la información
                        (sistema)                                   clínica para el LLM

 Temporizador         Secundario   —                     Dispara los recordatorios
                        (sistema)

  Servicio de           Secundario    WhatsApp            Entrega los recordatorios,
  notificaciones         (sistema)                                 sin datos clínicos

1.2 Módulos

 Módulo                    Casos de uso         Secundarios   «include»   «extend»
                                  principales

  F1. Gestión de admisiones      CU-01 a CU-04         18             14        4

  F2. Gestión de planes de      CU-05 a CU-07         19              17        5
 intervención

  F3. Gestión de sesiones       CU-08 a CU-10         15           9         8

  F4. Gestión de seguimiento     CU-11 y CU-12          13           9         5

  S1. Gestión de recursos del     CU-13 y CU-14        6           2        4
 centro

  S2. Gestión de pagos          CU-15 y CU-16        6            3         3

Totales: 16 casos de uso principales, 74 secundarios distintos, 54 «include» y 29 «extend».
«Enviar recordatorio de cita» aparece en las páginas F1 a F4, pero es un solo caso de uso y
se especifica en la sección 8.

                                                                                                                                 Page 2 of 27


---

## Página 3

1.3 Reglas de redacción

  1. Sujeto → verbo → entidad. El sujeto es quien actúa: un actor o, cuando el sistema
    responde, la entidad que lo hace («La Cita genera su Recordatorio»).
  2. Encadenamiento. Cuando la acción pasa a otro participante, la línea termina en él y la
    siguiente empieza con él. Si el mismo actor hace varias acciones seguidas, cada línea
    vuelve a empezar con él, como en el ejemplo del docente.
  3. Solo interacciones con el sistema. No se escriben conversaciones; el canal se indica
   en la ficha del módulo. Lo que el sistema hace solo (números automáticos, envío de
    correos) no es un paso.
  4. Orden del diagrama. El flujo principal recorre los «include» de arriba hacia abajo. Los
    «extend» son flujos alternativos con su condición y el paso que extienden. Un caso de
   uso principal que solo ocurre a veces lleva una precondición (CU-10 y CU-12).
  5. Formato. Las entidades van con mayúscula inicial y artículo («en la Sesión», «en la
    Cita»); los datos, en minúscula y entre paréntesis; nunca «el sistema» como sujeto.

2. F1: Módulo de Gestión de admisiones

 Casos de uso      CU-01 Gestionar solicitudes de atención · CU-02
                    Gestionar información del paciente · CU-03
                    Gestionar representantes · CU-04 Gestionar
                    expediente clínico

 Actor principal      Secretario/a, Coordinador/a

 Actor secundario   Representante, Temporizador, Servicio de
                      notificaciones

 Canal              Aplicación interna · formulario web sin cuenta (FA1)
                                            · portal (FA4)

 Prioridad           Alta (Must)

2.1 Descripción

La Secretaria registra la Solicitud de Atención, en la clínica o recibida desde el formulario
web, y programa la entrevista inicial. La Coordinadora registra la información clínica del
Paciente. La Secretaria registra al Representante y sus Consentimientos, abre el
Expediente Clínico y crea la Cuenta de Acceso al portal.

                                                                                                                                 Page 3 of 27


---

## Página 4

2.2 Precondiciones

    El Paciente no tiene un Expediente Clínico abierto en el centro.

2.3 Flujo principal

 Paso  CU      Descripción

  1      CU-01   La Secretaria registra el nombre y la edad del niño,
                     el nombre y el teléfono de contacto, el motivo de
                 consulta y la derivación en la Solicitud de Atención,
               y programa la fecha y la hora de la entrevista inicial
               en la Cita.

 2     CU-01   La Cita genera su Recordatorio y asigna la
                  entrevista a la Coordinadora.

 3     CU-02   La Coordinadora registra los nombres, los
                    apellidos, la cédula, la fecha de nacimiento, los
                antecedentes y la Evaluación Externa (fecha,
                  evaluador, institución, diagnóstico y archivo) del
                   Paciente, y confirma el registro a la Secretaria.

 4     CU-03   La Secretaria registra los nombres, los apellidos, la
                  cédula, el teléfono, el correo y el vínculo legal
                 (parentesco y custodia) del Representante.

 5     CU-03   El Representante firma el Consentimiento de
                 atención y el Consentimiento de uso de
                 información del Paciente, que registra la Secretaria
               con su fecha de firma y su archivo.

 6     CU-04   La Secretaria abre el Expediente Clínico (fecha de
                  apertura) del Paciente.

 7     CU-04   El Representante recibe la Cuenta de Acceso
                  (usuario y contraseña) que crea la Secretaria.

 8     CU-04   La Secretaria registra en el Expediente Clínico qué
                 información puede compartirse con terceros,
               según el Consentimiento de uso de información.

2.4 Flujos alternativos

FA1. Solicitar atención desde la web (reemplaza el paso 1: el Representante solicita por la
web)

                                                                                                                                 Page 4 of 27


---

## Página 5

1. El Representante registra desde el formulario web, sin cuenta, el nombre y la edad del
    niño, el nombre y el teléfono de contacto, el motivo de consulta y la derivación en la
    Solicitud de Atención.
  2. La Solicitud de Atención queda pendiente de revisión para la Secretaria.
  3. La Secretaria confirma los datos y programa la fecha y la hora de la entrevista inicial en
     la Cita. Continúa en el paso 2.

FA2. Registrar datos escolares del paciente (extiende el paso 3: el Paciente asiste a una
Institución Educativa)

  1. La Coordinadora registra el grado escolar del Paciente y su Institución Educativa
   (nombre, teléfono y dirección).
  2. La Coordinadora registra los Docentes (nombres, teléfono y correo) de la Institución
    Educativa.

FA3. Registrar documentos previos del paciente (extiende el paso 3: el Representante
entrega exámenes o informes previos)

  1. La Coordinadora registra el tipo, el origen, la fecha y el archivo de cada Documento
    Previo del Paciente.

FA4. Consultar documentos firmados (extiende el paso 7: el Representante consulta el
portal)

  1. El Representante ingresa al portal con su Cuenta de Acceso y consulta los
   Consentimientos firmados de su representado.

2.5 Postcondiciones

   La Solicitud de Atención queda registrada, presencial o web.
    El Paciente queda registrado con sus antecedentes y su Evaluación Externa.
    El Representante queda registrado con su vínculo legal, sus Consentimientos y su
   Cuenta de Acceso.
    El Expediente Clínico queda abierto: dentro del equipo toda la información se
   comparte; hacia afuera solo sale lo autorizado.

2.6 Trazabilidad

 Caso de uso secundario                            Relación   Pasos

 CU-01 · Registrar datos básicos de la solicitud         «include»    1

 CU-01 · Registrar motivo de consulta y derivación     «include»    1

 CU-01 · Programar entrevista inicial                   «include»   1–2

                                                                                                                                 Page 5 of 27


---

## Página 6

Caso de uso secundario                            Relación   Pasos

 CU-01 · Solicitar atención desde la web              «extend»   FA1

 CU-02 · Registrar datos de identificación del          «include»   3
 paciente

 CU-02 · Registrar antecedentes del paciente          «include»   3

 CU-02 · Registrar evaluación externa del paciente     «include»   3

 CU-02 · Registrar datos escolares del paciente       «extend»   FA2

 CU-02 · Registrar documentos previos del paciente   «extend»   FA3

 CU-03 · Registrar datos de identificación del          «include»  4
 representante

 CU-03 · Registrar vínculo legal y custodia             «include»  4

 CU-03 · Registrar consentimiento de atención         «include»  5

 CU-03 · Registrar autorización de uso de              «include»  5
 información

 CU-04 · Abrir expediente clínico                      «include»  6

 CU-04 · Crear acceso al portal del representante      «include»   7

 CU-04 · Controlar confidencialidad del expediente    «include»  8
 ante terceros

 CU-04 · Consultar documentos firmados             «extend»   FA4

 Enviar recordatorio de cita                           «include»  2

3. F2: Módulo de Gestión de planes de intervención

 Casos de uso      CU-05 Gestionar diseño del plan · CU-06 Gestionar
                    aprobación del plan · CU-07 Gestionar horario
                     terapéutico

 Actor principal     Coordinador/a, Terapeuta, Secretario/a

 Actor secundario   Representante, LLM, RAG, Temporizador, Servicio
                 de notificaciones

 Canal              Aplicación interna · portal (FA4 y FA5)

                                                                                                                                 Page 6 of 27


---

## Página 7

Prioridad           Alta (Must)

3.1 Descripción

La Coordinadora define las Áreas de Intervención y asigna un Terapeuta a cada una; cada
Terapeuta llena su área. La IA es opcional y siempre la revisa un profesional. El plan se
presenta al Representante, la Coordinadora registra la aprobación y, por último, se arma el
Horario Terapéutico con la disponibilidad de la familia.

3.2 Precondiciones

    El Expediente Clínico está abierto con la Evaluación Externa y el Consentimiento de
    atención (F1).
   Los Terapeutas y los Espacios tienen Disponibilidad registrada (S1).

3.3 Flujo principal

 Paso  CU      Descripción

  1     CU-05   La Coordinadora crea el Plan de Intervención
                  (borrador) del Paciente, revisa su Evaluación
                  Externa, registra las Áreas de Intervención del Plan
               con su Área Terapéutica y asigna a cada una su
                  Terapeuta.

 2     CU-05   El Terapeuta registra la línea base, el objetivo
                  general, la metodología, la intensidad semanal, los
                 Objetivos Específicos (descripción, fecha de inicio
               y plazo) y las Actividades Terapéuticas (nombre,
                 descripción y materiales) de cada Objetivo
                  Específico de su Área de Intervención, que revisa la
                 Coordinadora.

 3     CU-05   La Coordinadora confirma el Plan de Intervención
             como listo para presentar a la Secretaria.

 4     CU-06   La Secretaria programa la fecha y la hora de la
                 presentación del plan con el Representante en la
                    Cita.

 5     CU-06   La Cita genera su Recordatorio para el
                 Representante.

                                                                                                                                 Page 7 of 27


---

## Página 8

Paso  CU      Descripción

 6     CU-06   El Representante aprueba el Plan de Intervención,
                cuya aprobación (fecha y vigencia) registra la
                 Coordinadora.

 7     CU-07   La Coordinadora consulta la Disponibilidad de los
                 Terapeutas para el Representante.

 8     CU-07   El Representante elige el día y la hora de las
                 sesiones de cada Área de Intervención, que la
                  Secretaria registra con su Espacio en el Horario
                  Terapéutico.

 9     CU-07   El Horario Terapéutico genera las Sesiones, y cada
                 Sesión genera su Recordatorio para el
                 Representante.

3.4 Flujos alternativos

FA1. Generar plan de intervención (extiende el paso 1: la Coordinadora solicita una
propuesta a la IA)

  1. La Coordinadora solicita una Propuesta de plan al LLM.
  2. El LLM solicita la información clínica relevante al RAG.
  3. El RAG recupera la Evaluación Externa y los planes de casos similares, y los entrega al
   LLM.
  4. El LLM genera la Propuesta de plan (Áreas, objetivos generales, Objetivos
    Específicos, metodología e intensidad) para la Coordinadora.
  5. La Coordinadora registra su revisión (aceptada, modificada o rechazada) en la
   Propuesta y registra las Áreas de Intervención en el Plan de Intervención.

FA2. Generar actividades terapéuticas (extiende el paso 2: el Terapeuta solicita una
propuesta a la IA)

  1. El Terapeuta solicita una Propuesta de actividades al LLM.
  2. El LLM solicita la información clínica relevante al RAG.
  3. El RAG recupera el Área de Intervención y sus Objetivos Específicos, y los entrega al
   LLM.
  4. El LLM genera la Propuesta de Actividades Terapéuticas para el Terapeuta.
  5. El Terapeuta registra su revisión (aceptada, modificada o rechazada) en la Propuesta y
    registra las Actividades Terapéuticas en el Área de Intervención.

                                                                                                                                 Page 8 of 27


---

## Página 9

FA3. Planificar capacitación a representantes (extiende el paso 2: el plan requiere
capacitar al Representante)

  1. El Terapeuta registra el tema y la frecuencia de la capacitación a representantes en el
    Plan de Intervención.

FA4. Consultar plan de intervención (extiende el paso 6: el Representante consulta el
portal)

  1. El Representante ingresa al portal con su Cuenta de Acceso y consulta el Plan de
    Intervención aprobado.

FA5. Consultar horario de sesiones (extiende el paso 8: el Representante consulta el
portal)

  1. El Representante ingresa al portal con su Cuenta de Acceso y consulta el Horario
    Terapéutico de su representado.

3.5 Postcondiciones

    El Plan de Intervención queda aprobado, con sus Áreas, Terapeutas, Objetivos y
    Actividades, y el Horario Terapéutico queda programado.
   Toda Propuesta de la IA queda revisada por un profesional.

3.6 Trazabilidad

 Caso de uso secundario                            Relación   Pasos

 CU-05 · Identificar y definir áreas de intervención     «include»    1

 CU-05 · Asignar terapeuta por área                   «include»    1

 CU-05 · Registrar línea base por área                  «include»  2

 CU-05 · Registrar objetivo general por área            «include»  2

 CU-05 · Registrar objetivos específicos por área       «include»  2

 CU-05 · Registrar metodología e intensidad por       «include»  2
 área

 CU-05 · Registrar actividades terapéuticas            «include»   2–3

 CU-05 · Generar plan de intervención                «extend»   FA1

 CU-05 · Generar actividades terapéuticas            «extend»   FA2

 CU-05 · Planificar capacitación a representantes      «extend»   FA3

                                                                                                                                 Page 9 of 27


---

## Página 10

Caso de uso secundario                            Relación   Pasos

 Recuperar información clínica relevante (RAG)        «include»   FA1.2–3 y FA2.2–3

 Revisar propuesta de la IA                            «include»   FA1.5 y FA2.5

 Generar propuesta de plan y actividades (LLM)       «include»   FA1.4 y FA2.4

 CU-06 · Programar presentación del plan al            «include»   4–5
 representante

 CU-06 · Registrar aprobación del plan                 «include»  6

 CU-06 · Consultar plan de intervención              «extend»   FA4

 CU-07 · Programar horario terapéutico semanal       «include»   7–9

 CU-07 · Consultar horario de sesiones               «extend»   FA5

 Enviar recordatorio de cita                           «include»  5 y 9

4. F3: Módulo de Gestión de sesiones

 Casos de uso      CU-08 Gestionar sesiones terapéuticas · CU-09
                    Gestionar trabajo con la familia · CU-10 Gestionar
                      trabajo con la institución educativa

 Actor principal     Terapeuta, Secretario/a, Coordinador/a

 Actor secundario   Representante, Temporizador, Servicio de
                      notificaciones

 Canal              Aplicación interna · portal (FA5)

 Prioridad           Alta (Must)

4.1 Descripción

El Terapeuta registra la asistencia y, si el Paciente vino, consulta qué pasó en las Sesiones
anteriores de cualquier área. Luego registra los Objetivos Específicos trabajados con su
desempeño y asigna Tareas en casa. Si el Paciente asiste a una Institución Educativa, el
Terapeuta registra Recomendaciones para sus Docentes.

                                                                                                                                Page 10 of 27


---

## Página 11

4.2 Precondiciones

    El Paciente tiene un Plan de Intervención aprobado y un Horario Terapéutico
   programado (F2).

4.3 Flujo principal

CU-08 y CU-09

 Paso  CU      Descripción

  1     CU-08   El Terapeuta registra la asistencia en la Sesión del
                   día (fecha, hora y Área de Intervención).

 2     CU-08   El Terapeuta consulta las observaciones y los
                avances de las Sesiones anteriores del Paciente, de
                  cualquier área.

 3     CU-08   El Terapeuta registra los Objetivos Específicos
                  trabajados con el desempeño (nivel y observación)
               en cada uno, y las observaciones y las
                recomendaciones generales en la Sesión.

 4     CU-09   El Terapeuta asigna las Tareas en casa (descripción,
                 frecuencia y Objetivo Específico) al
                 Representante.

CU-10 (precondición: el Paciente asiste a una Institución Educativa)

 Paso  CU     Descripción

 5     CU-10   El Terapeuta registra la Recomendación (Área de
                  Intervención, descripción y fecha) para el Docente.

4.4 Flujos alternativos

FA1. Reprogramar sesión (extiende el paso 1: el Paciente o el Terapeuta no asiste)

  1. El Terapeuta registra la inasistencia en la Sesión.
  2. La Sesión queda pendiente de reprogramación para la Secretaria.
  3. La Secretaria registra la nueva fecha, la hora, el Espacio y el motivo en la Sesión, según
     la Disponibilidad del Terapeuta y del Espacio.
  4. La Sesión reprogramada genera su Recordatorio para el Representante.

                                                                                                                                Page 11 of 27


---

## Página 12

FA2. Registrar incidente en sesión (extiende el paso 3: ocurre una crisis, una autolesión o
una agresión)

  1. El Terapeuta registra el Incidente (tipo, descripción, acciones tomadas, fecha y hora)
   en la Sesión.
  2. La Sesión notifica el Incidente a la Coordinadora.

FA3. Programar capacitación a representantes (extiende el paso 4: el plan incluye
capacitación a representantes)

  1. La Secretaria programa la fecha, la hora y el lugar de la capacitación con el
   Representante en la Cita.
  2. La Cita genera su Recordatorio para el Representante.

FA4. Registrar observaciones de tareas en casa (extiende el paso 4: el Representante
informa sobre la tarea)

  1. El Terapeuta registra en texto libre lo que informa el Representante sobre la Tarea en
    casa.

FA5. Consultar tareas en casa (extiende el paso 4: el Representante consulta el portal)

  1. El Representante ingresa al portal con su Cuenta de Acceso y consulta las Tareas en
   casa de su representado.

FA6. Programar reunión con docentes (extiende el paso 5: se acuerda una reunión o una
visita al aula)

  1. El Terapeuta solicita la reunión con el Docente a la Secretaria.
  2. La Secretaria programa la Cita (fecha, hora, lugar y tipo: reunión o visita al aula) con el
    Docente.
  3. La Cita genera su Recordatorio para el Docente.

FA7. Registrar adaptaciones curriculares sugeridas (extiende el paso 5: el Paciente
requiere adaptaciones)

  1. El Terapeuta registra una Adaptación Curricular sugerida para la Coordinadora.
  2. La Coordinadora aprueba la Adaptación Curricular (Área de Intervención, descripción
   y fecha) para la Institución Educativa.

FA8. Registrar informe entregado a la institución educativa (extiende el paso 5: el
Representante autorizó la entrega)

  1. La Coordinadora verifica el Consentimiento de uso de información en el Expediente
    Clínico.
  2. La Coordinadora registra la fecha de entrega del Informe a la Institución Educativa.

                                                                                                                                Page 12 of 27


---

## Página 13

4.5 Postcondiciones

   Cada Sesión queda registrada con su asistencia, sus Objetivos Específicos trabajados
   y su desempeño, y la ve todo el equipo.
   Las Tareas en casa quedan visibles para el Representante en el portal.

4.6 Trazabilidad

 Caso de uso secundario                            Relación   Pasos

 CU-08 · Registrar asistencia a la sesión                «include»    1

 CU-08 · Consultar sesión anterior y avances del       «include»  2
 paciente

 CU-08 · Registrar objetivos trabajados en la sesión    «include»   3

 CU-08 · Registrar desempeño, observaciones y        «include»   3
 recomendaciones

 CU-08 · Reprogramar sesión                        «extend»   FA1

 CU-08 · Registrar incidente en sesión                «extend»   FA2

 CU-09 · Asignar tareas en casa                        «include»  4

 CU-09 · Programar capacitación a representantes     «extend»   FA3

 CU-09 · Registrar observaciones de tareas en casa    «extend»   FA4

 CU-09 · Consultar tareas en casa                    «extend»   FA5

 CU-10 · Registrar recomendaciones a docentes        «include»  5

 CU-10 · Programar reunión con docentes             «extend»   FA6

 CU-10 · Registrar adaptaciones curriculares          «extend»   FA7
 sugeridas

 CU-10 · Registrar informe entregado a la institución   «extend»   FA8
 educativa

 Enviar recordatorio de cita                           «include»   FA1, FA3 y FA6

                                                                                                                                Page 13 of 27


---

## Página 14

5. F4: Módulo de Gestión de seguimiento

 Casos de uso       CU-11 Gestionar progreso y estudio de caso · CU-12
                    Gestionar alta

 Actor principal     Coordinador/a, Terapeuta, Secretario/a

 Actor secundario   Representante, Temporizador, Servicio de
                      notificaciones

 Canal              Aplicación interna · portal (FA3 y FA6)

 Prioridad           Alta (Must)

5.1 Descripción

Cada mes, la Coordinadora y los Terapeutas hacen el Estudio de Caso: registran los
acuerdos y el cumplimiento de los Objetivos Específicos. La Coordinadora elabora el
Informe de avance y se lo entrega al Representante. Si el plan necesita reajustes, se
modifica y vuelve a aprobarse. Cuando se cumplen los objetivos generales, o el
Representante pide el alta, la Coordinadora registra el Alta.

5.2 Precondiciones

    El Paciente tiene un Plan de Intervención aprobado y Sesiones registradas (F2 y F3).

5.3 Flujo principal

CU-11 Gestionar progreso y estudio de caso

 Paso  CU     Descripción

  1      CU-11   La Coordinadora solicita el Estudio de Caso
               mensual del Paciente a la Secretaria.

 2      CU-11   La Secretaria programa la fecha, la hora y los
                Terapeutas participantes en el Estudio de Caso.

 3      CU-11   El Estudio de Caso genera su Recordatorio para los
                Terapeutas y la Coordinadora.

 4      CU-11   La Coordinadora registra los acuerdos en el
                Estudio de Caso.

                                                                                                                                Page 14 of 27


---

## Página 15

Paso  CU     Descripción

 5      CU-11   Los Terapeutas registran en el Estudio de Caso el
                cumplimiento (logrado, logrado en parte o no
                 logrado) y la fecha de evaluación de los Objetivos
                 Específicos de su área, que revisa la Coordinadora.

 6      CU-11   La Coordinadora elabora el Informe de avance
                (contenido y fecha de elaboración) con los
               acuerdos del Estudio de Caso y lo envía a la
                  Secretaria.

 7      CU-11   La Secretaria programa la entrega del Informe de
               avance al Representante en la Cita.

 8      CU-11   La Cita genera su Recordatorio para el
               Representante y la Coordinadora.

 9      CU-11   La Coordinadora entrega el Informe de avance al
               Representante y registra la fecha de entrega.

CU-12 Gestionar alta (precondición: se cumplieron los objetivos generales o el
Representante pide el alta)

 Paso  CU     Descripción

  10     CU-12   La Coordinadora registra el Alta (alcance: por área
               o general; tipo; fecha; Áreas de Intervención que
                   cierra) del Paciente.

  11     CU-12   La Coordinadora elabora el Informe de alta (historia
                  del proceso, logros y recomendaciones) con el
                motivo registrado en el Alta.

  12     CU-12   La Coordinadora entrega el Informe de alta al
                Representante y registra la fecha de entrega.

5.4 Flujos alternativos

FA1. Registrar notas entre terapeutas (extiende el paso 4: un Terapeuta necesita informar
al equipo)

  1. El Terapeuta registra una Nota (Área de Intervención, contenido y fecha) en el
   Expediente Clínico.

FA2. Registrar ajustes del plan (extiende el paso 5: el plan necesita reajustes)

                                                                                                                                Page 15 of 27


---

## Página 16

1. La Coordinadora crea una nueva versión del Plan de Intervención, enlazada a la
    anterior, con los ajustes (cambiar la intensidad, agregar o retirar Áreas de
    Intervención, fijar nuevos Objetivos Específicos).
  2. El Plan de Intervención ajustado vuelve a presentarse y aprobarse con CU-06 (pasos
   4–6 de F2).

FA3. Consultar informe de avance (extiende el paso 9: el Representante consulta el
portal)

  1. El Representante ingresa al portal con su Cuenta de Acceso y consulta los Informes
   de avance entregados.

FA4. Alta por motivos externos (alternativa del paso 10: el Representante pide el alta en la
clínica)

  1. La Coordinadora registra el Alta (tipo: por motivos externos, motivo y fecha) del
    Paciente.
  2. Continúa en el paso 11, y el Informe de alta toma el motivo registrado en el Alta.

FA5. Cerrar expediente clínico (extiende el paso 10: el alta es general)

  1. La Secretaria registra la fecha de cierre y el plazo de conservación en el Expediente
    Clínico.

FA6. Consultar informe de alta (extiende el paso 12: el Representante consulta el portal)

  1. El Representante ingresa al portal con su Cuenta de Acceso y consulta el Informe de
     alta.

5.5 Postcondiciones

    El progreso queda en los acuerdos del Estudio de Caso, el cumplimiento de los
    Objetivos Específicos y el Informe de avance entregado.
    Si hubo reajustes, el Plan de Intervención queda con una nueva versión aprobada.
    Al egresar, el Paciente tiene su Alta y su Informe de alta y, si el alta es general, el
   Expediente Clínico queda cerrado.

5.6 Trazabilidad

 Caso de uso secundario                            Relación   Pasos

 CU-11 · Programar estudio de caso mensual            «include»   1–3

 CU-11 · Registrar acuerdos del estudio de caso        «include»  4

                                                                                                                                Page 16 of 27


---

## Página 17

Caso de uso secundario                            Relación   Pasos

 CU-11 · Registrar cumplimiento de objetivos           «include»  5
 específicos

 CU-11 · Elaborar informe de avance                    «include»  6

 CU-11 · Programar entrega del informe de avance      «include»   7–9

 CU-11 · Registrar notas entre terapeutas             «extend»   FA1

 CU-11 · Registrar ajustes del plan                    «extend»   FA2

 CU-11 · Consultar informe de avance                 «extend»   FA3

 CU-12 · Registrar alta por área o general               «include»   10 y FA4

 CU-12 · Elaborar informe de alta                       «include»   11–12

 CU-12 · Cerrar expediente clínico                    «extend»   FA5

 CU-12 · Consultar informe de alta                    «extend»   FA6

 Enviar recordatorio de cita                           «include»   3 y 8

6. S1: Módulo de Gestión de recursos del centro

 Casos de uso    CU-13 Gestionar incorporación de recursos · CU-14
                  Gestionar disponibilidad de recursos

 Actor principal   Secretario/a

 Canal            Aplicación interna

 Prioridad         Alta (Must)

6.1 Descripción

La Secretaria registra a los Profesionales, los Espacios y el Material Didáctico, y su
Disponibilidad. El Terapeuta avisa sus ausencias fuera del sistema y la Secretaria las
registra.

6.2 Precondiciones

    El Profesional tiene un contrato o un acuerdo de trabajo con el centro.

                                                                                                                                Page 17 of 27


---

## Página 18

6.3 Flujo principal

 Paso  CU     Descripción

  1      CU-13   La Secretaria registra los nombres, los apellidos, la
                  cédula, el teléfono, el Área Terapéutica
                  (especialidad), la habilitación y el rol (Terapeuta o
                Coordinadora) del Profesional.

 2     CU-14   La Secretaria registra los días, las horas de inicio y
                       fin, y las ausencias (inicio, fin y motivo) en la
                  Disponibilidad del Profesional.

6.4 Flujos alternativos

FA1. Registrar espacio (extiende el paso 1: se habilita una sala)

  1. La Secretaria registra el nombre, el tipo (individual, grupal o sensorial) y la capacidad
    del Espacio.

FA2. Registrar material didáctico (extiende el paso 1: ingresa material didáctico)

  1. La Secretaria registra el nombre, el Área Terapéutica, la cantidad y el estado del
    Material Didáctico.

FA3. Registrar disponibilidad del espacio (extiende el paso 2: se registra un Espacio o
cambia su uso)

  1. La Secretaria registra los días y las horas de inicio y fin en la Disponibilidad del
    Espacio.

FA4. Controlar préstamo de material didáctico (extiende el paso 2: un Profesional pide
material didáctico)

  1. La Secretaria registra el Profesional, la fecha de entrega y la fecha prevista de
    devolución en el Préstamo del Material Didáctico.
  2. La Secretaria cierra el Préstamo con la fecha de devolución efectiva cuando el
    Profesional devuelve el Material Didáctico.

6.5 Postcondiciones

   Los Profesionales, Espacios y Materiales Didácticos quedan registrados.
   La Disponibilidad queda lista para consultarse al programar Citas, Horarios
    Terapéuticos y Sesiones (F1 a F4).

                                                                                                                                Page 18 of 27


---

## Página 19

6.6 Trazabilidad

 Caso de uso secundario                          Relación   Pasos

 CU-13 · Registrar profesional                       «include»    1

 CU-13 · Registrar espacio                        «extend»   FA1

 CU-13 · Registrar material didáctico               «extend»   FA2

 CU-14 · Registrar disponibilidad del profesional     «include»  2

 CU-14 · Registrar disponibilidad del espacio        «extend»   FA3

 CU-14 · Controlar préstamo de material didáctico   «extend»   FA4

7. S2: Módulo de Gestión de pagos

 Casos de uso      CU-15 Gestionar registro de pagos · CU-16
                    Gestionar control de pagos

 Actor principal     Secretario/a

 Actor secundario   Representante (solo consulta en el portal)

 Canal              Aplicación interna · portal (FA2)

 Prioridad           Alta (Must)

7.1 Descripción

El Representante paga fuera del sistema y la Secretaria registra cada ingreso en una sola
pantalla. Al cierre de mes, la Secretaria genera el reporte para la contadora y revisa los
saldos pendientes si los hay.

7.2 Precondiciones

    El Paciente está registrado (F1).

                                                                                                                                Page 19 of 27


---

## Página 20

7.3 Flujo principal

 Paso  CU     Descripción

  1      CU-15   La Secretaria registra el nombre o razón social, la
                cédula o RUC, el correo y el teléfono del Pagador.

 2     CU-15   La Secretaria selecciona al Paciente y registra la
                fecha de pago, el mes pagado, las Áreas
                 Terapéuticas incluidas, el monto, el tipo de pago, el
              método de pago y las observaciones en el Pago.

 3     CU-16   La Secretaria genera el reporte mensual de
                 ingresos (Excel o CSV) con los Pagos del mes.

7.4 Flujos alternativos

FA1. Registrar comprobante de pago (extiende el paso 2: el método de pago no es
efectivo)

  1. La Secretaria registra el banco receptor, el número de comprobante y el archivo
    adjunto (foto o PDF) en el Comprobante de Pago.

FA2. Consultar pagos realizados (extiende el paso 2: el Representante consulta el portal)

  1. El Representante ingresa al portal con su Cuenta de Acceso y consulta los Pagos
    (fecha, mes pagado, monto, tipo y método) de su representado.

FA3. Controlar saldos pendientes por mes (extiende el paso 3: hay Pagos con abono
parcial o saldo pendiente)

  1. La Secretaria consulta los Pagos del mes con abono parcial o saldo pendiente de cada
    Paciente.

7.5 Campos del formulario de pago

 Grupo         Campo                   Regla

 Control y       N° de registro            Automático y único (PAG-001)
 fechas

 Control y        Fecha del pago             Día en que el dinero ingresó al banco o a caja
 fechas

 Control y       Mes pagado           Mes y año de la mensualidad
 fechas

                                                                                                                                Page 20 of 27


---

## Página 21

Grupo         Campo                   Regla

  Identificación     Paciente                 Buscador de Pacientes registrados; trae su
                                             cédula

  Identificación     Datos para factura        Nombre o razón social, cédula o RUC, correo
                                         y teléfono del Pagador

  Detalle del       Áreas incluidas             Selección múltiple, solo informativa; no
 cobro                                          calcula sesiones

  Detalle del       Monto total pagado         Valor recibido en esa transacción
 cobro

  Detalle del        Tipo de pago              Mensualidad completa · Abono parcial ·
 cobro                                      Saldo pendiente

  Detalle del       Método de pago            Transferencia · Depósito · Efectivo · Tarjeta
 cobro

  Detalle del       Banco y N° de              Obligatorios si el método no es efectivo
 cobro           comprobante               (FA1)

  Detalle del       Comprobante adjunto      Foto o PDF (FA1)
 cobro

  Detalle del       Observaciones           Nota corta
 cobro

7.6 Reporte mensual para la contadora

Una fila por ingreso de dinero; en efectivo, banco y comprobante van como N/A.

 N° Reg.,Fecha Pago,Mes Corresp.,Cédula/RUC,Cliente Factura,Paciente,Áreas
 Asignadas,Tipo Pago,Método,Banco,N° Comprobante,Monto Pagado,Observaciones
 PAG-01,05/11/2026,Nov 2026,1104567890,María López,Juan Pérez,"Lenguaje,
 Ocupacional",Mensualidad completa,Transferencia,Banco
 Pichincha,984512,$160.00,Pago puntual
 PAG-02,06/11/2026,Nov 2026,1109876543,Carlos Ruiz,Ana Ruiz,Psicología,Abono
 parcial,Efectivo,N/A,N/A,$50.00,Resta $50
 PAG-03,07/11/2026,Nov 2026,1102233445,Rosa Vera,Luis Vera,"Lenguaje, Física,
 Conductual",Mensualidad completa,Depósito,Banco de
 Loja,441209,$240.00,Incluye descuento

                                                                                                                                Page 21 of 27


---

## Página 22

7.7 Trazabilidad

 Caso de uso secundario                            Relación   Pasos

 CU-15 · Registrar datos de facturación del pagador    «include»    1

 CU-15 · Registrar pago o abono de mensualidad       «include»  2

 CU-15 · Registrar comprobante de pago              «extend»   FA1

 CU-15 · Consultar pagos realizados                  «extend»   FA2

 CU-16 · Generar reporte mensual de ingresos para     «include»   3
  contabilidad

 CU-16 · Controlar saldos pendientes por mes         «extend»   FA3

8. Casos de uso compartidos

8.1 Enviar recordatorio de cita

 Actores        Temporizador, Servicio de notificaciones
               (WhatsApp)

 Lo incluyen    Programar entrevista inicial (F1) · Programar
                presentación del plan y Programar horario
                 terapéutico semanal (F2) · Reprogramar sesión,
               Programar capacitación y Programar reunión con
               docentes (F3) · Programar estudio de caso mensual
               y Programar entrega del informe de avance (F4)

 Precondición   La Cita, la Sesión o el Estudio de Caso está
               programado y su destinatario tiene un teléfono
                 registrado

Flujo principal

  1. La Cita programada genera un Recordatorio por cada destinatario (nombre, teléfono,
    fecha y hora de envío, estado) para el Temporizador.
  2. El Temporizador activa el Recordatorio a la hora de envío (por ejemplo, 24 horas antes)
   y lo pasa al Servicio de notificaciones.

                                                                                                                                Page 22 of 27


---

## Página 23

3. El Servicio de notificaciones envía por WhatsApp el mensaje (fecha, hora y lugar, sin
    datos clínicos) al destinatario y registra el estado (enviado o fallido) en el
    Recordatorio.

Flujos alternativos

   La Cita se cancela o se reprograma antes del envío: el Recordatorio se anula y, si se
    reprograma, se genera uno nuevo.
    El envío falla: la Secretaria consulta el Recordatorio fallido y contacta al destinatario.

En el paso 1, «la Cita» vale también para la Sesión y el Estudio de Caso.

8.2 Consultas del Representante en el portal

El Representante ingresa con la Cuenta de Acceso creada en CU-04. Solo ve información
de su representado que pueda entender y necesite, y no modifica nada.

 Consulta                  Caso de    Qué muestra
                            uso

 Consultar documentos       CU-04       Consentimientos de atención y de uso de
 firmados                                   información

 Consultar plan de           CU-06       Plan aprobado: Áreas de Intervención,
 intervención                                 objetivos generales, Objetivos Específicos y
                                             vigencia

 Consultar horario de         CU-07        Día, hora, Área y Terapeuta de cada Sesión
 sesiones

 Consultar tareas en casa      CU-09       Descripción, frecuencia y observaciones de
                                        cada Tarea

 Consultar informe de avance   CU-11        Informes de avance entregados

 Consultar informe de alta      CU-12       Informe de alta

 Consultar pagos realizados    CU-15       Fecha, mes pagado, monto, tipo y método de
                                        cada Pago

No se muestran las observaciones técnicas de las Sesiones, las Notas entre terapeutas,
los acuerdos del Estudio de Caso ni las Propuestas de la IA.

                                                                                                                                Page 23 of 27


---

## Página 24

9. Requisitos no funcionales, entidades y decisiones

9.1 Requisitos no funcionales relacionados

No son interacciones, así que no son casos de uso. Vienen del reto y se diseñan en el
Documento de Arquitectura (DAS).

 ID        Requisito

 RNF-01   Usuarios, perfiles y permisos con mínimo privilegio:
              el equipo clínico lee todo el Expediente Clínico,
           pero cada Terapeuta solo registra y modifica en su
            Área.

 RNF-02   La Secretaria no ve el contenido clínico de las
           Sesiones (propuesto; confirmar con la clínica).

 RNF-03   El portal se accede con usuario y contraseña y solo
          muestra información del representado.

 RNF-04   El formulario web de solicitud no requiere cuenta y
            solo recibe datos básicos.

 RNF-05   Los recordatorios por WhatsApp no incluyen datos
              clínicos.

 RNF-06   Auditoría automática e inalterable de accesos y
            modificaciones.

 RNF-07   Datos clínicos cifrados al almacenarse y al
             transmitirse, conforme a la Ley Orgánica de
           Protección de Datos Personales y la protección
            especial de datos de niños, niñas y adolescentes.

 RNF-08   Toda Propuesta de la IA se guarda con su estado de
            revisión y ninguna se aplica sin la aprobación de un
             profesional.

 RNF-09   El RAG usa planes de otros pacientes solo con
            autorización y con los datos seudonimizados.

 RNF-10    El reporte de ingresos se exporta en Excel y CSV; el
          comprobante acepta foto (JPG o PNG) o PDF.

                                                                                                                                Page 24 of 27


---

## Página 25

9.2 Entidades

Las líneas usan 36 entidades; son la base del diccionario de clases. El diagrama de clases
suma la clase de asociación Desempeño en Sesión, entre Sesión y Objetivo Específico, y
queda con 37 clases.

 Módulo       Entidades

  F1             Paciente · Representante · Solicitud de Atención ·
                 Cita · Evaluación Externa · Documento Previo ·
                  Institución Educativa · Docente · Consentimiento ·
               Expediente Clínico · Cuenta de Acceso

 F2             Plan de Intervención · Área de Intervención ·
                Objetivo Específico · Actividad Terapéutica ·
               Propuesta · Horario Terapéutico

 F3            Sesión · Incidente · Tarea · Recomendación ·
               Adaptación Curricular · Informe

 F4            Estudio de Caso · Nota · Alta

  S1              Profesional · Área Terapéutica · Espacio ·
                 Disponibilidad · Material Didáctico · Préstamo

 S2            Pagador · Pago · Comprobante de Pago

 Compartidas   Recordatorio

9.3 Decisiones de modelado

 #     Decisión                                    Justificación

  1     Los casos de uso describen el sistema       El mapa explica el negocio; los casos de
        nuevo; el mapa, la clínica actual             uso, cómo se trabajará con la solución

 2     La Coordinadora registra lo clínico; la      Cada una registra lo que conoce
         Secretaria, lo administrativo (expediente,
        cuenta, citas, horario, pagos)

 3     La cuenta de acceso se crea después de     El acceso es a la información del
         abrir el expediente (CU-04)               expediente

 4     La IA es opcional («extend»), con las        La Coordinadora o el Terapeuta deciden
        relaciones internas que aprobó el              si la usan
       docente

                                                                                                                                Page 25 of 27


---

## Página 26

#     Decisión                                    Justificación

5      El Terapeuta se asigna antes de llenar el    Cada Terapeuta llena su área; el horario
       plan, y el horario se arma después de la     depende de la disponibilidad de la familia
      aprobación

6     La reevaluación periódica es el Estudio    No hace falta una fecha de reevaluación
     de Caso mensual (F4), con los ajustes      en el plan
     como «extend»

7     CU-10 y CU-12 llevan precondición, no     Un caso de uso principal necesita su flujo
      son «extend»                             básico

8      El alta por motivos externos es un tipo de    El Representante la pide en persona
       Alta

9      El Terapeuta avisa sus ausencias fuera      Por eso no es actor de CU-14
       del sistema y la Secretaria las registra

10    Línea base, objetivo general,              Describen al Área de Intervención o al
      metodología, intensidad y capacitación a    Plan; hay un objetivo general por área y
      representantes son atributos            una capacitación por plan

11      Cita, Consentimiento e Informe son         Evita clases repetidas
      entidades únicas con atributo tipo

12     El Pagador es distinto del Representante   Puede facturar otra persona o una
                                         empresa

13    Objetivo Específico es una entidad        Lo usan Sesión, Tarea, Actividad
                                                Terapéutica y Estudio de Caso; dura tres
                                         semanas y tiene su propio cumplimiento

14     El desempeño por objetivo en cada          El dato pertenece al par Sesión–Objetivo
      Sesión es la clase de asociación             Específico; el cumplimiento final se
     Desempeño en Sesión                       registra una vez, en el Estudio de Caso

15    Área Terapéutica es el catálogo de           Profesional, Material Didáctico, Pago y
       especialidades; Área de Intervención es    Área de Intervención usan el mismo
        el área dentro de un Plan                  catálogo

16    Cada ajuste crea una nueva versión del     Se conserva el plan que el Representante
      Plan de Intervención, enlazada a la         aprobó
       anterior

17     El Plan se crea como borrador al iniciar     La Propuesta de la IA siempre pertenece
     CU-05                                 a un Plan

                                                                                                                             Page 26 of 27


---

## Página 27

#     Decisión                                    Justificación

18     El Horario Terapéutico se registra por      Cada área tiene su día, hora y Espacio; la
      Área de Intervención y genera las          Sesión guarda su propia hora y Espacio si
      Sesiones                              se reprograma

19    Consentimiento, Informe, Tarea y            El Paciente y el Representante se
      Recordatorio no repiten datos de otras     obtienen por sus relaciones
      entidades

                                                                                                                             Page 27 of 27
