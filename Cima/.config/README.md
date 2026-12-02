# Configuración local de CIMA

La plantilla `.env.example` documenta los parámetros de conexión previstos para `admisiones-service`. El usuario y la base son valores de ejemplo para desarrollo. La cuenta de PostgreSQL necesita permisos sobre el esquema `admisiones`.

Desde la carpeta del proyecto `Cima/`, ejecuta `Copy-Item .config/.env.example .config/.env` y completa los valores para tu entorno. Git ignora la copia local. Cuando se implemente el servicio, su proceso deberá cargar estas variables y el controlador de PostgreSQL deberá aplicar la configuración de conexión.
