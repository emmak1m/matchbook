"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { getRules, saveRules, getSettings, saveSettings, saveLearnedMapping, getAccounts, saveAccounts } from "@/lib/storage";
import { getCategories } from "@/lib/mock-data";
import { useToast } from "@/components/ui/toast";
import { Rule, ConnectedAccount } from "@/types";
import { initializeData } from "@/lib/init-data";
import { Plus, Trash2, X } from "lucide-react";

const defaultSettings = {
  autoCategorization: true,
  receiptInboxScanning: true,
  showConfidenceScores: true,
};

export default function SettingsPage() {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [isRuleDialogOpen, setIsRuleDialogOpen] = useState(false);
  const [newRule, setNewRule] = useState({
    field: "vendor" as "vendor" | "amount" | "date",
    operator: "contains" as "contains" | "equals" | "greater_than" | "less_than",
    value: "",
    category: "",
  });
  const { addToast } = useToast();
  const categories = getCategories();

  useEffect(() => {
    initializeData();
    setRules(getRules());
    setSettings(getSettings());
    setAccounts(getAccounts());
  }, []);

  const handleToggleSetting = (key: keyof typeof settings) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    saveSettings(updated);
    addToast({ title: "Settings updated", type: "success" });
  };

  const handleAddRule = () => {
    if (!newRule.value || !newRule.category) {
      addToast({ title: "Please fill all fields", type: "error" });
      return;
    }

    const rule: Rule = {
      id: `rule_${Date.now()}`,
      condition: {
        field: newRule.field,
        operator: newRule.operator,
        value: newRule.value,
      },
      action: {
        category: newRule.category,
      },
      createdAt: new Date().toISOString(),
    };

    const updated = [...rules, rule];
    setRules(updated);
    saveRules(updated);
    setIsRuleDialogOpen(false);
    setNewRule({ field: "vendor", operator: "contains", value: "", category: "" });
    addToast({ title: "Rule added", type: "success" });
  };

  const handleDeleteRule = (ruleId: string) => {
    const updated = rules.filter((r) => r.id !== ruleId);
    setRules(updated);
    saveRules(updated);
    addToast({ title: "Rule deleted", type: "success" });
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-2 text-gray-600">Manage your account and preferences</p>
      </div>

      <div className="space-y-6">
        {/* Connected Accounts */}
        <Card>
          <CardHeader>
            <CardTitle>Connected Accounts</CardTitle>
            <CardDescription>Manage your linked financial accounts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {accounts.map((account) => (
                <div
                  key={account.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-sm font-semibold">{account.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-medium">{account.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {account.type.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={account.isActive ? "success" : "secondary"}>
                      {account.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                Add Account
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>Configure AI and automation settings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Enable Auto-Categorization</p>
                  <p className="text-sm text-muted-foreground">
                    Automatically categorize transactions using AI
                  </p>
                </div>
                <Checkbox
                  checked={settings.autoCategorization}
                  onCheckedChange={() => handleToggleSetting("autoCategorization")}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Enable Receipt Inbox Scanning</p>
                  <p className="text-sm text-muted-foreground">
                    Automatically scan and match receipts
                  </p>
                </div>
                <Checkbox
                  checked={settings.receiptInboxScanning}
                  onCheckedChange={() => handleToggleSetting("receiptInboxScanning")}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Show Confidence Scores</p>
                  <p className="text-sm text-muted-foreground">
                    Display AI confidence levels in the UI
                  </p>
                </div>
                <Checkbox
                  checked={settings.showConfidenceScores}
                  onCheckedChange={() => handleToggleSetting("showConfidenceScores")}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rules */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Rules</CardTitle>
                <CardDescription>Create rules to automatically categorize transactions</CardDescription>
              </div>
              <Button onClick={() => setIsRuleDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Rule
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {rules.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No rules configured</p>
                <p className="text-sm mt-1">Create a rule to automatically categorize transactions</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div>
                      <p className="font-medium">
                        IF {rule.condition.field} {rule.condition.operator} "{rule.condition.value}"
                      </p>
                      <p className="text-sm text-muted-foreground">
                        THEN category = {categories.find((c) => c.id === rule.action.category)?.name || rule.action.category}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteRule(rule.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Rule Dialog */}
      <Dialog open={isRuleDialogOpen} onOpenChange={setIsRuleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Rule</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium mb-2 block">IF</label>
              <Select
                value={newRule.field}
                onChange={(e) => setNewRule({ ...newRule, field: e.target.value as any })}
              >
                <option value="vendor">Vendor</option>
                <option value="amount">Amount</option>
                <option value="date">Date</option>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Operator</label>
              <Select
                value={newRule.operator}
                onChange={(e) => setNewRule({ ...newRule, operator: e.target.value as any })}
              >
                {newRule.field === "vendor" && (
                  <>
                    <option value="contains">Contains</option>
                    <option value="equals">Equals</option>
                  </>
                )}
                {newRule.field === "amount" && (
                  <>
                    <option value="equals">Equals</option>
                    <option value="greater_than">Greater than</option>
                    <option value="less_than">Less than</option>
                  </>
                )}
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Value</label>
              <Input
                value={newRule.value}
                onChange={(e) => setNewRule({ ...newRule, value: e.target.value })}
                placeholder="Enter value"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">THEN category</label>
              <Select
                value={newRule.category}
                onChange={(e) => setNewRule({ ...newRule, category: e.target.value })}
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRuleDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddRule}>Add Rule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
