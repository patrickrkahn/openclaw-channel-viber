// Config adapter for Viber channel

import type { ChannelConfigAdapter, ChannelAccountSnapshot, OpenClawConfig } from "openclaw/plugin-sdk";
import type { ResolvedViberAccount, ViberChannelConfig } from "./types.js";

function getViberConfig(cfg: OpenClawConfig): ViberChannelConfig {
  const raw = cfg as unknown as { channels?: { viber?: ViberChannelConfig } };
  return raw?.channels?.viber ?? {};
}

export const configAdapter: ChannelConfigAdapter<ResolvedViberAccount> = {
  listAccountIds(cfg: OpenClawConfig): string[] {
    const vc = getViberConfig(cfg);
    if (!vc.accounts || vc.accounts.length === 0) return [];
    return vc.accounts.map((_, i) => String(i));
  },

  resolveAccount(cfg: OpenClawConfig, accountId?: string | null): ResolvedViberAccount {
    const vc = getViberConfig(cfg);
    const accounts = vc.accounts ?? [];
    const idx = accountId ? parseInt(accountId, 10) : 0;
    const acct = accounts[idx];

    return {
      accountId: String(idx),
      token: acct?.token ?? "",
      webhookUrl: acct?.webhookUrl,
      name: acct?.name,
      avatar: acct?.avatar,
      allowList: acct?.allowList,
      enabled: acct?.enabled !== false,
    };
  },

  defaultAccountId(cfg: OpenClawConfig): string {
    const vc = getViberConfig(cfg);
    return vc.accounts && vc.accounts.length > 0 ? "0" : "";
  },

  isEnabled(account: ResolvedViberAccount): boolean {
    return account.enabled;
  },

  isConfigured(account: ResolvedViberAccount): boolean {
    return !!account.token;
  },

  unconfiguredReason(): string {
    return "No Viber bot token configured.";
  },

  describeAccount(account: ResolvedViberAccount): ChannelAccountSnapshot {
    return {
      accountId: account.accountId,
      name: account.name,
      enabled: account.enabled,
      configured: !!account.token,
      webhookUrl: account.webhookUrl,
      tokenSource: account.token ? "config" : undefined,
      allowFrom: account.allowList,
    };
  },

  resolveAllowFrom(params: { cfg: OpenClawConfig; accountId?: string | null }): string[] | undefined {
    const account = configAdapter.resolveAccount(params.cfg, params.accountId);
    return account.allowList;
  },
};
