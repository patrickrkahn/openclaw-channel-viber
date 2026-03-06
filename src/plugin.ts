// ChannelPlugin implementation for Viber

import type { ChannelPlugin } from "openclaw/plugin-sdk";
import type { ResolvedViberAccount } from "./types.js";
import { configAdapter } from "./config.js";
import { gatewayAdapter } from "./gateway.js";
import { outboundAdapter } from "./outbound.js";
import { setupAdapter } from "./setup.js";

export const viberPlugin: ChannelPlugin<ResolvedViberAccount> = {
  id: "viber",

  meta: {
    id: "viber",
    label: "Viber",
    selectionLabel: "Viber",
    docsPath: "/channels/viber",
    blurb: "Connect OpenClaw to Viber via the Bot API",
    order: 80,
    quickstartAllowFrom: true,
  },

  capabilities: {
    chatTypes: ["direct"],
    media: true,
    reactions: false,
    edit: false,
    unsend: false,
    reply: false,
    threads: false,
  },

  defaults: {
    queue: {
      debounceMs: 500,
    },
  },

  reload: {
    configPrefixes: ["channels.viber"],
  },

  config: configAdapter,
  setup: setupAdapter,
  gateway: gatewayAdapter,
  outbound: outboundAdapter,

  security: {
    resolveDmPolicy(ctx) {
      const account = configAdapter.resolveAccount(ctx.cfg, ctx.accountId);
      const allowFrom = account.allowList;

      if (allowFrom && allowFrom.length > 0) {
        return {
          policy: "allowlist",
          allowFrom,
          allowFromPath: "channels.viber.accounts[].allowList",
          policyPath: "channels.viber.accounts[].allowList",
          approveHint: "Add their Viber user ID to channels.viber.accounts[].allowList",
        };
      }

      return {
        policy: "open",
        allowFromPath: "channels.viber.accounts[].allowList",
        approveHint: "Set channels.viber.accounts[].allowList to restrict access",
      };
    },
  },

  pairing: {
    idLabel: "Viber User ID",
    normalizeAllowEntry: (entry: string) => entry.trim(),
  },

  heartbeat: {
    resolveRecipients(params) {
      const ids = configAdapter.listAccountIds(params.cfg);
      if (ids.length === 0) return { recipients: [], source: "viber" };

      const account = configAdapter.resolveAccount(params.cfg, ids[0]);
      const allowFrom = account.allowList ?? [];

      if (params.opts?.to) {
        return { recipients: [params.opts.to], source: "viber:explicit" };
      }

      return { recipients: allowFrom, source: "viber:allowList" };
    },
  },
};
