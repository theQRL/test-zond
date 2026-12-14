#!/usr/bin/env python3
"""Per-slot timeline of a Kurtosis QRL devnet run, from `docker logs -t` of the EL/CL containers.

usage: timeline.py LOGDIR FIRST_BLOCK LAST_BLOCK RPC BEACON
LOGDIR holds el-1.log el-2.log cl-1.log cl-2.log (docker logs -t output).
"""
import json, re, sys, urllib.request
from datetime import datetime, timezone

logdir, first, last, rpc, beacon = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]


def call(method, params):
    req = urllib.request.Request(rpc, json.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}).encode(), {"content-type": "application/json"})
    return json.load(urllib.request.urlopen(req))["result"]


def get(path):
    return json.load(urllib.request.urlopen(beacon + path))


genesis = int(get("/qrl/v1/beacon/genesis")["data"]["genesis_time"])
SPS = int(get("/qrl/v1/config/spec")["data"]["SECONDS_PER_SLOT"])


def ts(line):
    # docker -t prefix: 2026-12-13T00:45:14.140123456Z
    m = re.match(r"(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)\.(\d+)Z", line)
    if not m:
        return None
    t = datetime.strptime(m.group(1), "%Y-%m-%dT%H:%M:%S").replace(tzinfo=timezone.utc).timestamp()
    return t + float("0." + m.group(2))


def rel(t, slot):
    return None if t is None else t - (genesis + slot * SPS)


events = {}  # (node, kind, block) -> time


def note(key, t):
    events.setdefault(key, t)


pending_job = {}  # node -> {payload id: start time}
for node in ("1", "2"):
    for line in open(f"{logdir}/el-{node}.log", errors="replace"):
        t = ts(line)
        if t is None:
            continue
        m = re.search(r"Imported new potential chain segment\s+number=(\d+)", line)
        if m:
            note((node, "import", int(m.group(1))), t)
        m = re.search(r"Chain head was updated\s+number=(\d+)", line)
        if m:
            note((node, "head", int(m.group(1))), t)
        m = re.search(r"Starting work on payload\s+id=(0x[0-9a-f]+)", line)
        if m:
            pending_job.setdefault(node, {})[m.group(1)] = {"start": t}
        m = re.search(r"Updated payload\s+id=(0x[0-9a-f]+) number=(\d+)\s+.*?txs=(\d+)", line)
        if m and m.group(1) in pending_job.get(node, {}):
            j = pending_job[node][m.group(1)]
            j.setdefault("number", int(m.group(2)))
            if int(m.group(3)) > 0:
                j.setdefault("first_full", t)
        m = re.search(r"Stopping work on payload\s+id=(0x[0-9a-f]+) reason=delivery", line)
        if m and m.group(1) in pending_job.get(node, {}):
            j = pending_job[node][m.group(1)]
            j["delivered"] = t
            if "number" in j:
                note((node, "job", j["number"]), j)

print(f"genesis {genesis}, {SPS}s slots. Times are seconds from the start of the block's slot (negative = during the previous slot).")
print("EL import/head: when each EL got newPayload and the forkchoiceUpdated head for this block.")
print("prep: when the proposer's EL was told to start building it; get: when the payload was fetched; full: when the first non-empty version was ready.\n")
print(f"{'block':>6} {'slot':>6} {'prop':>4} {'txs':>4} {'sizeKB':>6} | {'prep':>6} {'full':>6} {'get':>6} | {'imp1':>6} {'head1':>6} {'imp2':>6} {'head2':>6}")
fmt = lambda x: "   -  " if x is None else f"{x:6.2f}"
for b in range(first, last + 1):
    blk = call("qrl_getBlockByNumber", [hex(b), False])
    slot = (int(blk["timestamp"], 16) - genesis) // SPS
    hdr = get(f"/qrl/v1/beacon/headers/{slot}")["data"]["header"]["message"]
    prop = int(hdr["proposer_index"])
    pnode = "1" if prop < 64 else "2"
    j = events.get((pnode, "job", b), {})
    print(f"{b:>6} {slot:>6} {'n' + pnode:>4} {len(blk['transactions']):>4} {int(blk['size'], 16) // 1024:>6} | "
          f"{fmt(rel(j.get('start'), slot))} {fmt(rel(j.get('first_full'), slot))} {fmt(rel(j.get('delivered'), slot))} | "
          f"{fmt(rel(events.get(('1', 'import', b)), slot))} {fmt(rel(events.get(('1', 'head', b)), slot))} "
          f"{fmt(rel(events.get(('2', 'import', b)), slot))} {fmt(rel(events.get(('2', 'head', b)), slot))}")
