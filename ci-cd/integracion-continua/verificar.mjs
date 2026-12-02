import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const root = new URL('../../', import.meta.url);
const readJson = async (path) =>
  JSON.parse(await readFile(new URL(path, root), 'utf8'));

const manifest = await readJson('package.json');
const lock = await readJson('package-lock.json');
assert.deepEqual(lock.packages[''].workspaces, manifest.workspaces);

for (const workspace of manifest.workspaces) {
  const pkg = await readJson(`${workspace}/package.json`);
  assert.equal(pkg.private, true, `${workspace} debe ser privado`);
  assert.equal(lock.packages[`node_modules/${pkg.name}`]?.resolved, workspace);
}

const components = [
  'clients/aplicacion-interna/src',
  'clients/formulario-solicitud/src',
  'clients/portal-representante/src',
  'clients/app-movil/src',
  'services/cima-backend/src/acceso-y-permisos',
  'services/cima-backend/src/admisiones',
  'services/cima-backend/src/planes-intervencion',
  'services/cima-backend/src/sesiones',
  'services/cima-backend/src/seguimiento',
  'services/cima-backend/src/recursos',
  'services/cima-backend/src/pagos',
  'services/cima-backend/src/recordatorios',
  'services/api-gateway',
  'platform/entorno-desarrollo',
  'platform/estandares-codigo',
  'infrastructure/ejecucion',
  'infrastructure/configuracion-entornos',
  'infrastructure/proxy-inverso',
  'infrastructure/identidad',
  'infrastructure/mensajeria',
  'infrastructure/orquestacion',
  'infrastructure/gateway-wso2',
  'infrastructure/integraciones-externas',
  'infrastructure/temporizacion',
  'data/postgresql/migrations',
  'data/indice-rag',
  'data/flujo-datos-rag',
  'data/almacenamiento-documental',
  'data/auditoria',
  'shared/contratos/src',
  'shared/validaciones/src'
];

await Promise.all(components.map((path) => access(new URL(path + '/', root))));
console.log('Estructura de CIMA y npm workspaces verificados.');
