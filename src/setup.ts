// Setup adapter for Viber channel

import type { ChannelSetupAdapter, ChannelSetupInput, OpenClawConfig } from "openclaw/plugin-sdk";
import type { ViberChannelConfig, ViberAccountConfig } from "./types.js";

export const setupAdapter: ChannelSetupAdapter = {
  resolveAccountId(params: { cfg: OpenClawConfig; accountId?: string; input?: ChannelSetupInput }): string {
    return params.accountId ?? "0";
  },

  applyAccountConfig(params: {
    cfg: OpenClawConfig;
    accountId: string;
    input: ChannelSetupInput;
  }): OpenClawConfig {
    const cfg = structuredClone(params.cfg) as unknown as {
      channels?: { viber?: ViberChannelConfig };
    };

    if (!cfg.channels) cfg.channels = {};
    if (!cfg.channels.viber) cfg.channels.viber = {};
    if (!cfg.channels.viber.accounts) cfg.channels.viber.accounts = [];

    const idx = parseInt(params.accountId, 10);
    const existing = cfg.channels.viber.accounts[idx] ?? ({} as ViberAccountConfig);

    const updated: ViberAccountConfig = {
      ...existing,
      token: params.input.token ?? existing.token ?? "",
    };

    if (params.input.webhookUrl) {
      updated.webhookUrl = params.input.webhookUrl;
    }

    if (params.input.name) {
      updated.name = params.input.name;
    }

    cfg.channels.viber.accounts[idx] = updated;

    return cfg as unknown as OpenClawConfig;
  },

  validateInput(params: {
    cfg: OpenClawConfig;
    accountId: string;
    input: ChannelSetupInput;
  }): string | null {
    if (!params.input.token) {
      return "Viber bot token is required. Get it from https://partners.viber.com/";
    }
    return null;
  },
};
