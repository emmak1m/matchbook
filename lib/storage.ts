import { Transaction, Receipt, Rule, ConnectedAccount } from "@/types";

const STORAGE_KEYS = {
  transactions: "matchbook_transactions",
  receipts: "matchbook_receipts",
  rules: "matchbook_rules",
  learnedMappings: "matchbook_learned_mappings",
  settings: "matchbook_settings",
  accounts: "matchbook_accounts",
} as const;

export interface LearnedMapping {
  vendor: string;
  category: string;
  createdAt: string;
}

export interface AppSettings {
  autoCategorization: boolean;
  receiptInboxScanning: boolean;
  showConfidenceScores: boolean;
}

export function getTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(STORAGE_KEYS.transactions);
  return stored ? JSON.parse(stored) : [];
}

export function saveTransactions(transactions: Transaction[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
}

export function getReceipts(): Receipt[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(STORAGE_KEYS.receipts);
  return stored ? JSON.parse(stored) : [];
}

export function saveReceipts(receipts: Receipt[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.receipts, JSON.stringify(receipts));
}

export function getRules(): Rule[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(STORAGE_KEYS.rules);
  return stored ? JSON.parse(stored) : [];
}

export function saveRules(rules: Rule[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.rules, JSON.stringify(rules));
}

export function getLearnedMappings(): LearnedMapping[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(STORAGE_KEYS.learnedMappings);
  return stored ? JSON.parse(stored) : [];
}

export function saveLearnedMapping(vendor: string, category: string): void {
  if (typeof window === "undefined") return;
  const mappings = getLearnedMappings();
  const existing = mappings.findIndex((m) => m.vendor.toLowerCase() === vendor.toLowerCase());
  const mapping: LearnedMapping = {
    vendor,
    category,
    createdAt: new Date().toISOString(),
  };

  if (existing >= 0) {
    mappings[existing] = mapping;
  } else {
    mappings.push(mapping);
  }

  localStorage.setItem(STORAGE_KEYS.learnedMappings, JSON.stringify(mappings));
}

export function getSettings(): AppSettings {
  if (typeof window === "undefined") {
    return {
      autoCategorization: true,
      receiptInboxScanning: true,
      showConfidenceScores: true,
    };
  }
  const stored = localStorage.getItem(STORAGE_KEYS.settings);
  return stored
    ? JSON.parse(stored)
    : {
        autoCategorization: true,
        receiptInboxScanning: true,
        showConfidenceScores: true,
      };
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

export function getAccounts(): ConnectedAccount[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(STORAGE_KEYS.accounts);
  return stored ? JSON.parse(stored) : [];
}

export function saveAccounts(accounts: ConnectedAccount[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
}

export function applyRulesToTransaction(transaction: Transaction): Transaction {
  const rules = getRules();
  const learnedMappings = getLearnedMappings();

  // Check learned mappings first
  const learnedMapping = learnedMappings.find(
    (m) => transaction.vendor.toLowerCase().includes(m.vendor.toLowerCase()) || m.vendor.toLowerCase().includes(transaction.vendor.toLowerCase())
  );

  if (learnedMapping) {
    return {
      ...transaction,
      suggestedCategory: learnedMapping.category,
      confidence: 95,
      explanation: [`Learned rule applied: ${learnedMapping.vendor} → ${learnedMapping.category}`],
    };
  }

  // Apply rules
  for (const rule of rules) {
    const { condition, action } = rule;
    let matches = false;

    switch (condition.field) {
      case "vendor":
        if (condition.operator === "contains") {
          matches = transaction.vendor.toLowerCase().includes(condition.value.toLowerCase());
        } else if (condition.operator === "equals") {
          matches = transaction.vendor.toLowerCase() === condition.value.toLowerCase();
        }
        break;
      case "amount":
        const amount = parseFloat(condition.value);
        if (condition.operator === "greater_than") {
          matches = transaction.amount > amount;
        } else if (condition.operator === "less_than") {
          matches = transaction.amount < amount;
        } else if (condition.operator === "equals") {
          matches = Math.abs(transaction.amount - amount) < 0.01;
        }
        break;
    }

    if (matches) {
      return {
        ...transaction,
        suggestedCategory: action.category,
        confidence: 90,
        explanation: [`Rule applied: ${condition.field} ${condition.operator} ${condition.value}`],
      };
    }
  }

  return transaction;
}
