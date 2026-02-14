import { Transaction, Receipt, ConnectedAccount, Category, Rule, AuditLog, ReceiptMatch } from "@/types";

const vendors = [
  "Amazon Web Services",
  "Stripe",
  "Google Cloud Platform",
  "Microsoft Azure",
  "Slack",
  "Zoom",
  "Adobe Creative Cloud",
  "Figma",
  "Notion",
  "Linear",
  "GitHub",
  "Vercel",
  "Shopify",
  "Mailchimp",
  "HubSpot",
  "Salesforce",
  "Atlassian",
  "Dropbox",
  "1Password",
  "Intercom",
  "Zendesk",
  "Twilio",
  "SendGrid",
  "Cloudflare",
  "Datadog",
  "Sentry",
  "Postman",
  "Canva",
  "Loom",
  "Calendly",
];

const categories: Category[] = [
  { id: "software", name: "Software & Subscriptions", color: "blue" },
  { id: "cloud", name: "Cloud Infrastructure", color: "purple" },
  { id: "marketing", name: "Marketing & Advertising", color: "pink" },
  { id: "office", name: "Office Supplies", color: "gray" },
  { id: "travel", name: "Travel & Accommodation", color: "green" },
  { id: "meals", name: "Meals & Entertainment", color: "orange" },
  { id: "utilities", name: "Utilities", color: "yellow" },
  { id: "professional", name: "Professional Services", color: "indigo" },
  { id: "hardware", name: "Hardware & Equipment", color: "red" },
  { id: "other", name: "Other", color: "slate" },
];

const accounts: ConnectedAccount[] = [
  {
    id: "acc_1",
    name: "Chase Business Checking",
    type: "bank",
    lastSync: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    isActive: true,
  },
  {
    id: "acc_2",
    name: "Amex Business Card",
    type: "credit_card",
    lastSync: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    isActive: true,
  },
  {
    id: "acc_3",
    name: "PayPal Business",
    type: "payment_processor",
    lastSync: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    isActive: true,
  },
];

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomDate(daysAgo: number = 30): string {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo));
  return date.toISOString();
}

function generateAIExplanation(vendor: string, category: string): string[] {
  const explanations: Record<string, string[]> = {
    software: [
      `${vendor} is a software service provider`,
      "Transaction pattern matches software subscription",
      "Vendor name appears in software vendor database",
    ],
    cloud: [
      `${vendor} provides cloud infrastructure services`,
      "Amount and frequency suggest cloud hosting",
      "Vendor category: Infrastructure as a Service",
    ],
    marketing: [
      `${vendor} is a marketing platform`,
      "Transaction matches marketing tool patterns",
      "Common marketing vendor based on name",
    ],
    office: [
      "Transaction amount suggests office supplies",
      "Vendor type matches office supply retailers",
      "Pattern consistent with office purchases",
    ],
    travel: [
      `${vendor} appears to be a travel service`,
      "Amount and date suggest travel booking",
      "Vendor category matches travel providers",
    ],
    meals: [
      `${vendor} is a restaurant or food service`,
      "Transaction pattern matches meal expenses",
      "Amount and timing suggest meal purchase",
    ],
  };

  return explanations[category] || [
    `Transaction from ${vendor}`,
    "Category suggested based on vendor patterns",
  ];
}

function calculateConfidence(vendor: string, category: string): number {
  // Simulate AI confidence based on vendor-category matching
  const highConfidenceVendors: Record<string, string[]> = {
    software: ["Slack", "Zoom", "Figma", "Notion", "Linear", "GitHub", "Vercel"],
    cloud: ["Amazon Web Services", "Google Cloud Platform", "Microsoft Azure", "Cloudflare"],
    marketing: ["Mailchimp", "HubSpot", "Salesforce", "Intercom"],
  };

  const matches = highConfidenceVendors[category] || [];
  if (matches.some((v) => vendor.toLowerCase().includes(v.toLowerCase()))) {
    return 85 + Math.floor(Math.random() * 15);
  }

  return 60 + Math.floor(Math.random() * 30);
}

export function generateMockTransactions(count: number = 50): Transaction[] {
  const transactions: Transaction[] = [];
  const duplicateGroups: string[] = [];

  for (let i = 0; i < count; i++) {
    const vendor = getRandomElement(vendors);
    const amount = Math.round((Math.random() * 5000 + 10) * 100) / 100;
    const date = getRandomDate(60);
    const account = getRandomElement(accounts);
    const suggestedCategory = getRandomElement(categories).id;
    const confidence = calculateConfidence(vendor, suggestedCategory);
    const isDuplicate = Math.random() < 0.15 && duplicateGroups.length > 0;
    const duplicateGroupId = isDuplicate
      ? getRandomElement(duplicateGroups)
      : `dup_${i}`;

    if (!isDuplicate) {
      duplicateGroups.push(duplicateGroupId);
    }

    transactions.push({
      id: `txn_${i + 1}`,
      date,
      vendor,
      amount,
      accountId: account.id,
      status: Math.random() < 0.3 ? "review" : Math.random() < 0.7 ? "reconciled" : "flagged",
      category: Math.random() < 0.4 ? suggestedCategory : null,
      suggestedCategory,
      confidence,
      explanation: generateAIExplanation(vendor, suggestedCategory),
      hasReceipt: Math.random() < 0.4,
      receiptId: Math.random() < 0.4 ? `receipt_${i + 1}` : undefined,
      isSplit: false,
      notes: Math.random() < 0.2 ? "Monthly subscription" : undefined,
      isPersonal: false,
      duplicateGroupId,
      createdAt: date,
    });
  }

  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function generateMockReceipts(transactions: Transaction[]): Receipt[] {
  const receipts: Receipt[] = [];
  const receiptTransactions = transactions.filter((t) => t.hasReceipt && !t.receiptId);

  for (let i = 0; i < 15; i++) {
    const transaction = receiptTransactions[i] || transactions[i];
    const vendor = transaction?.vendor || getRandomElement(vendors);
    const amount = transaction?.amount || Math.round((Math.random() * 5000 + 10) * 100) / 100;
    const date = transaction?.date || getRandomDate(30);

    // Generate match suggestions
    const matches: ReceiptMatch[] = [];
    const potentialMatches = transactions.filter(
      (t) => !t.hasReceipt && Math.abs(t.amount - amount) < 5 && t.vendor.toLowerCase().includes(vendor.toLowerCase().substring(0, 5))
    );

    for (let j = 0; j < Math.min(3, potentialMatches.length); j++) {
      const match = potentialMatches[j];
      matches.push({
        transactionId: match.id,
        vendor: match.vendor,
        amount: match.amount,
        date: match.date,
        confidence: 70 + Math.floor(Math.random() * 25),
      });
    }

    receipts.push({
      id: `receipt_${i + 1}`,
      filename: `receipt_${vendor.replace(/\s+/g, "_")}_${date.substring(0, 10)}.pdf`,
      uploadedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      vendor,
      date,
      total: amount,
      transactionId: transaction?.id,
      matchSuggestions: matches.length > 0 ? matches : undefined,
    });
  }

  return receipts;
}

export function getCategories(): Category[] {
  return categories;
}

export function getAccounts(): ConnectedAccount[] {
  return accounts;
}

export function generateMockAuditLogs(transactions: Transaction[]): AuditLog[] {
  const logs: AuditLog[] = [];
  const actions = [
    "Category changed",
    "Transaction approved",
    "Transaction flagged",
    "Receipt attached",
    "Transaction split",
    "Notes added",
    "Marked as personal",
  ];

  transactions.slice(0, 20).forEach((txn) => {
    logs.push({
      id: `log_${logs.length + 1}`,
      transactionId: txn.id,
      action: getRandomElement(actions),
      details: `${getRandomElement(actions)} for ${txn.vendor}`,
      userId: "user_1",
      timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
  });

  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}
