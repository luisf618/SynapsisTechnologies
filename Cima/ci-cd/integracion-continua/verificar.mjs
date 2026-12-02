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

const services = [
  'admisiones',
  'planes',
  'sesiones',
  'seguimiento',
  'recursos',
  'pagos',
  'recordatorios',
];

for (const name of services) {
  assert.ok(manifest.workspaces.includes(`services/${name}-service`));
}
for (const library of ['shared/acceso-y-permisos', 'shared/eventos']) {
  assert.ok(manifest.workspaces.includes(library));
}

const components = [
  'clients/aplicacion-interna/src',
  'clients/formulario-solicitud/src',
  'clients/portal-representante/src',
  'clients/app-movil/src',
  ...services.flatMap((name) => [
    `services/${name}-service/src`,
    `services/${name}-service/Dockerfile`,
    `data/postgresql/migrations/${name}`
  ]),
  'services/api-gateway/openapi',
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
  'shared/validaciones/src',
  'shared/acceso-y-permisos/src',
  'shared/eventos/src'
];

await Promise.all(components.map((path) => access(new URL(path, root))));
console.log('Estructura de CIMA y npm workspaces verificados.');
