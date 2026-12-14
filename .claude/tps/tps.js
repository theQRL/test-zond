// Load test for a Kurtosis QRL 2.0 devnet: funds N accounts, pre-signs N*M transfers
// across worker threads, floods the node, then measures throughput from the blocks.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const path = require('path');
const crypto = require('crypto');
const NM = process.env.NODE_MODULES || path.join(process.env.HOME, 'contract-example-rc1/node_modules');
const { Web3 } = require(path.join(NM, '@theqrl/web3'));

const RPC = process.env.RPC || 'http://127.0.0.1:32817';
const RPCS = (process.env.RPCS || RPC).split(',');
const N = +(process.env.ACCOUNTS || 100);
const M = +(process.env.PER || 60);
const WORKERS = +(process.env.WORKERS || 6);
const MAX_PENDING = +(process.env.MAX_PENDING || 4500);
const BEACON = process.env.BEACON || '';
const FEE = { maxFeePerGas: 50_000_000_000n, maxPriorityFeePerGas: 2_000_000_000n };

const newSeed = () => '0x010000' + crypto.randomBytes(48).toString('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function rpc(method, params = [], url = RPC) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  const j = await r.json();
  if (j.error) throw new Error(j.error.message);
  return j.result;
}
async function batch(calls, url = RPC) {
  const body = calls.map((c, i) => ({ jsonrpc: '2.0', id: i, method: c[0], params: c[1] }));
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.json();
}

async function signAll(jobs, chainId) {
  // jobs: [{seed, nonce, to, value}] -> raw txs, in the same order
  const w = new Web3(RPC);
  const out = [];
  for (const j of jobs) {
    const acc = w.qrl.accounts.seedToAccount(j.seed);
    const r = await acc.signTransaction({ type: 2, chainId, networkId: chainId, hardfork: 'zond', nonce: BigInt(j.nonce), to: j.to, value: BigInt(j.value), gas: 21000n, data: '0x', ...FEE });
    out.push(r.rawTransaction);
  }
  return out;
}

if (!isMainThread) {
  signAll(workerData.jobs, BigInt(workerData.chainId)).then((raws) => parentPort.postMessage(raws));
  return;
}

function signParallel(jobs, chainId) {
  const chunks = Array.from({ length: WORKERS }, (_, k) => jobs.filter((_, i) => i % WORKERS === k));
  return Promise.all(chunks.map((c) => new Promise((res, rej) => {
    const wk = new Worker(__filename, { workerData: { jobs: c, chainId: chainId.toString() } });
    wk.on('message', res); wk.on('error', rej);
  }))).then((parts) => {
    const out = new Array(jobs.length);
    parts.forEach((p, k) => p.forEach((raw, i) => { out[i * WORKERS + k] = raw; }));
    return out;
  });
}

async function sendRaw(raws, label) {
  const errors = {};
  let sent = 0, ok = 0, rr = 0;
  const B = 100;
  for (let i = 0; i < raws.length; i += B) {
    while (true) {
      const sts = await Promise.all(RPCS.map((u) => rpc('txpool_status', [], u)));
      if (Math.max(...sts.map((st) => parseInt(st.pending, 16) + parseInt(st.queued, 16))) < MAX_PENDING) break;
      await sleep(250);
    }
    const res = await batch(raws.slice(i, i + B).map((r) => ['qrl_sendRawTransaction', [r]]), RPCS[rr++ % RPCS.length]);
    for (const x of res) { sent++; if (x.error) errors[x.error.message] = (errors[x.error.message] || 0) + 1; else ok++; }
  }
  console.log(`${label}: sent ${sent}, accepted ${ok}`, Object.keys(errors).length ? errors : '');
  return ok;
}

async function waitNonce(addr, n, timeoutMs = 900000) {
  const t0 = Date.now();
  while (BigInt(await rpc('qrl_getTransactionCount', [addr, 'latest'])) < BigInt(n)) {
    if (Date.now() - t0 > timeoutMs) throw new Error('timeout waiting for ' + addr);
    await sleep(1000);
  }
}

(async () => {
  const w = new Web3(RPC);
  const chainId = BigInt(await rpc('qrl_chainId'));
  const funderSeed = process.env.FUNDER_SEED || require(path.join(process.env.HOME, 'contract-example-rc1/config.json')).hexseed;
  const funder = w.qrl.accounts.seedToAccount(funderSeed);
  console.log(`chain ${chainId}, RPC ${RPCS.join(' ')}, ${N} accounts x ${M} txs = ${N * M} transfers, ${WORKERS} signing workers`);

  // 1. fund N fresh accounts
  const seeds = Array.from({ length: N }, newSeed);
  const addrs = seeds.map((s) => w.qrl.accounts.seedToAccount(s).address);
  const fNonce = Number(BigInt(await rpc('qrl_getTransactionCount', [funder.address, 'pending'])));
  const fundJobs = addrs.map((a, i) => ({ seed: funderSeed, nonce: fNonce + i, to: a, value: 10n * 10n ** 18n }));
  let t = Date.now();
  const fundRaws = await signParallel(fundJobs, chainId);
  await sendRaw(fundRaws, 'funding');
  await waitNonce(funder.address, fNonce + N);
  console.log(`funded ${N} accounts in ${((Date.now() - t) / 1000).toFixed(1)}s`);

  // 2. pre-sign N*M transfers, interleaved by nonce so each wave is executable
  const jobs = [];
  for (let n = 0; n < M; n++) for (let i = 0; i < N; i++) jobs.push({ seed: seeds[i], nonce: n, to: addrs[(i + 1) % N], value: 1n });
  t = Date.now();
  const raws = await signParallel(jobs, chainId);
  const signS = (Date.now() - t) / 1000;
  console.log(`signed ${raws.length} txs in ${signS.toFixed(1)}s (${(raws.length / signS).toFixed(0)} tx/s), ${(raws[0].length - 2) / 2} bytes each`);

  // 3. flood
  const startBlock = parseInt(await rpc('qrl_blockNumber'), 16);
  t = Date.now();
  const accepted = await sendRaw(raws, 'load');
  const sendS = (Date.now() - t) / 1000;
  console.log(`submitted in ${sendS.toFixed(1)}s (${(accepted / sendS).toFixed(0)} tx/s into the pool)`);

  // 4. wait for the pool to drain (or stall)
  const slot = BEACON ? +(await (await fetch(BEACON + '/qrl/v1/config/spec')).json()).data.SECONDS_PER_SLOT : +(process.env.SLOT || 4);
  let last = -1, stall = 0;
  while (true) {
    const st = await rpc('txpool_status');
    const left = parseInt(st.pending, 16) + parseInt(st.queued, 16);
    if (left === 0) break;
    if (left === last) { if (++stall > Math.max(30, 4 * slot)) { console.log(`stalled with ${left} left in pool`); break; } } else stall = 0;
    last = left; await sleep(1000);
  }
  const endBlock = parseInt(await rpc('qrl_blockNumber'), 16);

  // 5. measure from the blocks
  const blocks = [];
  for (let b = startBlock; b <= endBlock; b++) blocks.push(await rpc('qrl_getBlockByNumber', ['0x' + b.toString(16), false]));
  const rows = blocks.map((b) => ({ n: parseInt(b.number, 16), ts: parseInt(b.timestamp, 16), txs: b.transactions.length, gas: parseInt(b.gasUsed, 16), limit: parseInt(b.gasLimit, 16), size: parseInt(b.size, 16) }));
  console.log('\nblock    dt  txs   gasUsed%  sizeKB');
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    console.log(`${r.n}  ${String(r.ts - rows[i - 1].ts).padStart(3)}  ${String(r.txs).padStart(4)}  ${(100 * r.gas / r.limit).toFixed(1).padStart(7)}%  ${(r.size / 1024).toFixed(0).padStart(6)}`);
  }
  const loaded = rows.slice(1).filter((r) => r.txs > 0);
  const total = loaded.reduce((s, r) => s + r.txs, 0);
  const first = rows.findIndex((r, i) => i > 0 && r.txs > 0);
  const lastI = rows.length - 1 - [...rows].reverse().findIndex((r) => r.txs > 0);
  const span = rows[lastI].ts - rows[first - 1].ts;
  const maxTxs = Math.max(...loaded.map((r) => r.txs));
  console.log(`\nincluded ${total} txs in ${loaded.length} blocks over ${span}s (${span / slot} slots, ${span / slot - (lastI - first + 1)} missed)`);
  console.log(`sustained TPS: ${(total / span).toFixed(1)}`);
  console.log(`peak block: ${maxTxs} txs = ${(maxTxs / slot).toFixed(1)} TPS; gas-limit ceiling ${Math.floor(rows[1].limit / 21000)} txs = ${(Math.floor(rows[1].limit / 21000) / slot).toFixed(1)} TPS`);
})().catch((e) => { console.error(e); process.exit(1); });
