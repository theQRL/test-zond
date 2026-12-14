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
"Try it out" sends requests to the URL in the `server_url` field under **Server variables** below. The default is the RC1 [public RPC endpoint](/release-candidate/connect#public-rpc-endpoint), `https://rc1-rpc.qrl.dev:8545`. All methods are JSON-RPC 2.0 POST requests to the same endpoint.

To query your own node instead, enter `http://localhost:8545`. Your node must be started with CORS enabled for browser requests to work:

```bash
--http.corsdomain "*"
```

Add this flag to your gqrl startup command. Only use `"*"` on private or local networks. On public-facing nodes, restrict to specific origins to prevent unauthorized access to your RPC endpoint.
:::

<script setup>
import SwaggerUI from '../../.vitepress/theme/SwaggerUI.vue'
</script>

<SwaggerUI specUrl="/api/gqrl-doc.json" json-rpc />
