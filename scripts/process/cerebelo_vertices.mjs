// Decodifica os GLB do cerebelo (meshopt) e grava posições (.pos, float32, cm do atlas) e índices (.idx, uint32),
// na mesma ordem de vértices que o navegador recebe. Entrada do scripts/process/oclusao_blender.py.
// Uso: node scripts/process/cerebelo_vertices.mjs <pasta>   (requer em scripts/: npm i -D @gltf-transform/core @gltf-transform/extensions meshoptimizer)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const RAIZ = path.resolve(import.meta.dirname, '..', '..'), pasta = path.resolve(process.argv[2] || '.');
const req = createRequire(path.join(process.env.MIMIR_NODE || path.join(RAIZ, 'scripts'), 'x.js')), traz = n => import(pathToFileURL(req.resolve(n)).href);
const { NodeIO } = await traz('@gltf-transform/core'), { ALL_EXTENSIONS } = await traz('@gltf-transform/extensions'), { MeshoptDecoder } = await traz('meshoptimizer');
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
for (const nivel of ['folhas', 'medio', 'toque', 'estudo']) {
  const doc = await io.read(path.join(RAIZ, 'models', 'cerebelo_sereno_' + nivel + '.glb'));
  const no = doc.getRoot().listNodes().find(n => n.getMesh()), M = no.getWorldMatrix(), p = no.getMesh().listPrimitives()[0], P = p.getAttribute('POSITION'), c = P.getCount(), o = new Float32Array(c * 3), v = [];
  for (let i = 0; i < c; i++) { P.getElement(i, v); for (let k = 0; k < 3; k++) o[i * 3 + k] = M[k] * v[0] + M[4 + k] * v[1] + M[8 + k] * v[2] + M[12 + k]; }
  fs.writeFileSync(path.join(pasta, nivel + '.pos'), o); fs.writeFileSync(path.join(pasta, nivel + '.idx'), Uint32Array.from(p.getIndices().getArray()));
  console.log(nivel, c, 'vértices');
}
