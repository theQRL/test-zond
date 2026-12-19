---
layout: doc
outline: deep
aside: false
pageClass: api-reference
title: "Beacon Node API"
description: "API reference for the QRL Beacon Node"
---

# {{ $frontmatter.title}}

{{ $frontmatter.description}}

::: info Connecting to your node
Enter your node's URL in the `server_url` field under **Server variables** below, then use "Try it out". The default is `http://localhost:3500`.

For read-only queries, you can also enter `https://rc1-rpc.qrl.dev:3500`. For local browser requests, allow the origin of this documentation site in your node's `--grpc-gateway-corsdomain` setting. For example, a local development node can use:

```bash
--grpc-gateway-corsdomain "*"
```

Use `"*"` only on a local or otherwise protected node. CORS controls browser access, not authentication. Keep the API bound to localhost or protect it with network access controls. Do not send validator duties or other sensitive requests to a public endpoint.
:::

<script setup>
import SwaggerUI from '../../.vitepress/theme/SwaggerUI.vue'
</script>

<SwaggerUI specUrl="/api/beacon-doc.json" />
