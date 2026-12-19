---
layout: doc
outline: deep
aside: false
pageClass: api-reference
title: "gqrl API"
description: "API reference for the gqrl execution layer JSON-RPC"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

::: info Choosing a node
"Try it out" sends requests to the URL in the `server_url` field under **Server variables** below. The default is your own node, `http://localhost:8545`. All methods are JSON-RPC 2.0 POST requests to the same endpoint.

For read-only queries, you can also enter `https://rc1-rpc.qrl.dev:8545`. For local browser requests, allow the origin of this documentation site in your node's `--http.corsdomain` setting. For example, a local development node can use:

```bash
--http.corsdomain "*"
```

Use `"*"` only on a local or otherwise protected node. CORS controls which browser origins can read responses; it does not authenticate RPC clients. Keep RPC bound to localhost or protect it with network access controls. WebSocket subscriptions (`qrl_newHeads`, `qrl_logs`, `qrl_newPendingTransactions`) use a WebSocket connection and are not available through this HTTP reference.
:::

<script setup>
import SwaggerUI from '../../.vitepress/theme/SwaggerUI.vue'
</script>

<SwaggerUI specUrl="/api/gqrl-doc.json" json-rpc />
