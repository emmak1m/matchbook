export type TransactionStatus = "review" | "reconciled" | "flagged";
export type ConfidenceLevel = "high" | "medium" | "low";

export interface Transaction {
  id: string;
  date: string;
  vendor: string;
  amount: number;
  accountId: string;
  status: TransactionStatus;
  category: string | null;
  suggestedCategory: string;
  confidence: number;
  explanation: string[];
  hasReceipt: boolean;
  receiptId?: string;
  isSplit: boolean;
  notes?: string;
  isPersonal: boolean;
  duplicateGroupId?: string;
  createdAt: string;
}

export interface Receipt {
  id: string;
  filename: string;
  uploadedAt: string;
  vendor?: string;
  date?: string;
  total?: number;
  transactionId?: string;
  matchSuggestions?: ReceiptMatch[];
}

export interface ReceiptMatch {
  transactionId: string;
  vendor: string;
  amount: number;
  date: string;
  confidence: number;
}

export interface ConnectedAccount {
  id: string;
  name: string;
  type: "bank" | "credit_card" | "payment_processor";
  lastSync?: string;
  isActive: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Rule {
  id: string;
  condition: {
    field: "vendor" | "amount" | "date";
    operator: "contains" | "equals" | "greater_than" | "less_than";
    value: string;
  };
  action: {
    category: string;
  };
  createdAt: string;
}

export interface AuditLog {
  id: string;
  transactionId?: string;
  action: string;
  details: string;
  userId: string;
  timestamp: string;
}
