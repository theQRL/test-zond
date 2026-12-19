import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const read = async (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const execution = JSON.parse(await read('public/api/gqrl-doc.json'));
const beacon = JSON.parse(await read('public/api/beacon-doc.json'));
for (const document of [execution, beacon]) {
  const checkReferences = (value) => {
    if (!value || typeof value !== 'object') return;
    if (value.$ref?.startsWith('#/')) {
      const target = value.$ref.slice(2).split('/').reduce(
        (current, part) => current?.[part.replaceAll('~1', '/').replaceAll('~0', '~')], document,
      );
      assert(target, `Broken API reference: ${value.$ref}`);
    }
    for (const child of Object.values(value)) checkReferences(child);
  };
  checkReferences(document);
}
const config = await read('.vitepress/config.mjs');
const guides = await Promise.all(['linux', 'mac', 'windows'].map((os) => read(`release-candidate/running/${os}.md`)));
const commit = '91e7f6f7f9b985f633415db445179bf5377e2172';
const hashes = {
  'genesis.json': '2f1700ea0449ec7cd20f17e51e313d294ff8444647dd5750f40847bebd77ca6d',
  'genesis.ssz': '31a2ad5063d746cfa17c2adf8f1b704553c434a66ff6b6357ccdf8cdcd5ae4b0',
  'config.yaml': 'e45af503ce34f38fd8d0dbe305a3dba98012b50777c5ac13df8ee8fe1f683194',
};
assert(!config.includes('Exchange Integration'), 'Unfinished exchange guide is linked');
for (const [index, guide] of guides.entries()) {
  for (const [file, hash] of Object.entries(hashes)) {
    assert(guide.includes(`/${commit}/testnet/rc1/${file}`), `${['linux', 'mac', 'windows'][index]} does not pin ${file}`);
    assert(guide.includes(hash), `${['linux', 'mac', 'windows'][index]} lacks ${file} checksum`);
  }
  assert(!guide.includes('refs/heads/main/testnet/rc1'), 'Unpinned network file');
}
for (const method of ['qrl_chainId', 'qrl_getTransactionReceipt', 'qrl_getRawTransactionByHash', 'qrl_getRawTransactionByBlockHashAndIndex', 'qrl_getRawTransactionByBlockNumberAndIndex']) {
  assert(execution.paths[`/${method}`]?.post, `Missing ${method} API`);
}
assert(beacon.paths['/qrl/v1/beacon/genesis']?.get);
assert(beacon.paths['/qrl/v1/node/syncing']?.get);
const spec = JSON.stringify(execution);
assert(!/Q[0-9a-fA-F]{40}"/.test(spec), 'Legacy 20-byte address example');
assert.equal(execution.components.schemas.QrlChainIdResponse.allOf[1].properties.result.example, '0x7e7e');
assert(!spec.includes('^Q[a-f0-9]{40}$'), 'Legacy address pattern');
console.log('Local documentation smoke checks passed');

if (process.argv.includes('--live')) {
  const get = async (url, options = {}) => {
    let error;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(url, { ...options, signal: AbortSignal.timeout(20000) });
        assert(response.ok, `${url}: HTTP ${response.status}`);
        return response;
      } catch (cause) {
        error = cause;
        if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
      }
    }
    throw error;
  };
  for (const [file, hash] of Object.entries(hashes)) {
    const bytes = Buffer.from(await (await get(`https://raw.githubusercontent.com/theQRL/go-qrl-metadata/${commit}/testnet/rc1/${file}`)).arrayBuffer());
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, `${file} checksum mismatch`);
  }
  const rpc = async (method, params = []) => {
    const response = await get('https://rc1-rpc.qrl.dev:8545/', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', method, params, id: 1 }),
    });
    const payload = await response.json();
    assert(!payload.error, `${method}: ${JSON.stringify(payload.error)}`);
    return payload.result;
  };
  assert.equal(await rpc('qrl_chainId'), '0x7e7e');
  const latest = await rpc('qrl_getBlockByNumber', ['latest', false]);
  assert.match(latest.hash, /^0x[0-9a-fA-F]{128}$/);
  assert.match(latest.miner, /^Q[0-9a-fA-F]{128}$/);
  const genesis = await (await get('https://rc1-rpc.qrl.dev:3500/qrl/v1/beacon/genesis')).json();
  assert.equal(genesis.data.genesis_fork_version, '0x10000038');
  const syncing = await (await get('https://rc1-rpc.qrl.dev:3500/qrl/v1/node/syncing')).json();
  assert(syncing.data && typeof syncing.data.head_slot === 'string');
  console.log('Live RC1 network and API smoke checks passed');
}
