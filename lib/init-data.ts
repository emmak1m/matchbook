"use client";

import { generateMockTransactions, generateMockReceipts, getAccounts as getMockAccounts } from "./mock-data";
import { getTransactions, saveTransactions, getReceipts, saveReceipts, getAccounts, saveAccounts } from "./storage";

export function initializeData() {
  if (typeof window === "undefined") return;

  // Initialize transactions if not exists
  const existingTransactions = getTransactions();
  if (existingTransactions.length === 0) {
    const transactions = generateMockTransactions(60);
    saveTransactions(transactions);
  }

  // Initialize receipts if not exists
  const existingReceipts = getReceipts();
  if (existingReceipts.length === 0) {
    const transactions = getTransactions();
    const receipts = generateMockReceipts(transactions);
    saveReceipts(receipts);
  }

  // Initialize accounts if not exists
  const existingAccounts = getAccounts();
  if (existingAccounts.length === 0) {
    saveAccounts(getMockAccounts());
  }
}
