"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { getTransactions, getReceipts, getSettings, saveSettings, getAccounts } from "@/lib/storage";
import type { ConnectedAccount } from "@/types";
import { initializeData } from "@/lib/init-data";
import { useToast } from "@/components/ui/toast";
import { CheckCircle2, User, Building2, Bell, Shield, CreditCard, Link2, ClipboardList, FileText, Download } from "lucide-react";

const defaultSettings = {
  autoCategorization: true,
  receiptInboxScanning: true,
  showConfidenceScores: true,
};

interface SetupStep {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  completed: boolean;
  link?: string;
}

export default function ProfilePage() {
  const [settings, setSettings] = useState(defaultSettings);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const { addToast } = useToast();

  useEffect(() => {
    initializeData();
    setTransactions(getTransactions());
    setReceipts(getReceipts());
    setSettings(getSettings());
    setAccounts(getAccounts());
  }, []);

  // Calculate setup progress
  const connectedAccountsCount = accounts.filter((a) => a.isActive).length;
  const reviewedTransactions = transactions.filter((t) => t.status === "reconciled").length;
  const uploadedReceipts = receipts.length;
  const hasExports = false; // Could check localStorage for export history

  const setupSteps: SetupStep[] = [
    {
      id: "connect-account",
      title: "Connect an account",
      icon: Link2,
      completed: connectedAccountsCount > 0,
      link: "/settings",
    },
    {
      id: "review-transactions",
      title: "Review 10 transactions",
      icon: ClipboardList,
      completed: reviewedTransactions >= 10,
      link: "/review-queue",
    },
    {
      id: "upload-receipts",
      title: "Upload 3 receipts",
      icon: FileText,
      completed: uploadedReceipts >= 3,
      link: "/receipts",
    },
    {
      id: "create-export",
      title: "Create first export",
      icon: Download,
      completed: hasExports,
      link: "/exports",
    },
  ];

  const completedSteps = setupSteps.filter((s) => s.completed).length;
  const setupProgress = (completedSteps / setupSteps.length) * 100;

  const handleToggleSetting = (key: keyof typeof settings) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    saveSettings(updated);
    addToast({ title: "Settings updated", type: "success" });
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="mt-2 text-gray-600">Manage your account settings and preferences</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* User Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                User Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium mb-1 block">Full Name</label>
                  <Input defaultValue="Admin User" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Email</label>
                  <Input type="email" defaultValue="admin@matchbook.com" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Role</label>
                  <Select defaultValue="admin">
                    <option value="admin">Administrator</option>
                    <option value="bookkeeper">Bookkeeper</option>
                    <option value="viewer">Viewer</option>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Phone</label>
                  <Input type="tel" defaultValue="+1 (555) 123-4567" />
                </div>
              </div>
              <Button>Save Changes</Button>
            </CardContent>
          </Card>

          {/* Company Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Company Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium mb-1 block">Business Name</label>
                  <Input defaultValue="Acme Corporation" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Business Type</label>
                  <Select defaultValue="llc">
                    <option value="llc">LLC</option>
                    <option value="corporation">Corporation</option>
                    <option value="partnership">Partnership</option>
                    <option value="sole-proprietor">Sole Proprietor</option>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Tax ID</label>
                  <Input defaultValue="12-3456789" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Industry</label>
                  <Select defaultValue="technology">
                    <option value="technology">Technology</option>
                    <option value="retail">Retail</option>
                    <option value="services">Professional Services</option>
                    <option value="manufacturing">Manufacturing</option>
                    <option value="other">Other</option>
                  </Select>
                </div>
              </div>
              <Button>Save Changes</Button>
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
              <CardDescription>Configure your app preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Show Confidence Scores</p>
                  <p className="text-sm text-muted-foreground">Display AI confidence levels in the UI</p>
                </div>
                <Checkbox
                  checked={settings.showConfidenceScores}
                  onCheckedChange={() => handleToggleSetting("showConfidenceScores")}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Enable AI Suggestions</p>
                  <p className="text-sm text-muted-foreground">Automatically categorize transactions using AI</p>
                </div>
                <Checkbox
                  checked={settings.autoCategorization}
                  onCheckedChange={() => handleToggleSetting("autoCategorization")}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Default Export Format</p>
                  <p className="text-sm text-muted-foreground">Preferred format for exports</p>
                </div>
                <Select defaultValue="csv" className="w-48">
                  <option value="csv">CSV</option>
                  <option value="quickbooks">QuickBooks</option>
                  <option value="pdf">PDF Summary</option>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive email updates about your account</p>
                </div>
                <Checkbox defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Weekly Summary</p>
                  <p className="text-sm text-muted-foreground">Get a weekly report of your reconciliation progress</p>
                </div>
                <Checkbox defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Missing Receipt Alerts</p>
                  <p className="text-sm text-muted-foreground">Notify when transactions are missing receipts</p>
                </div>
                <Checkbox defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Flagged Transaction Alerts</p>
                  <p className="text-sm text-muted-foreground">Notify when transactions are flagged</p>
                </div>
                <Checkbox defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* Security */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Change Password</label>
                <div className="flex gap-2">
                  <Input type="password" placeholder="New password" className="flex-1" />
                  <Input type="password" placeholder="Confirm password" className="flex-1" />
                </div>
                <Button className="mt-2" size="sm">
                  Update Password
                </Button>
              </div>
              <div className="flex items-center justify-between pt-4 border-t">
                <div>
                  <p className="font-medium">Two-Factor Authentication</p>
                  <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                </div>
                <Checkbox />
              </div>
            </CardContent>
          </Card>

          {/* Plan & Billing */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Plan & Billing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Current Plan</p>
                  <p className="text-sm text-muted-foreground">Professional Plan</p>
                </div>
                <Badge variant="success">Active</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Billing Cycle</p>
                  <p className="text-sm text-muted-foreground">Monthly</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Next Billing Date</p>
                  <p className="text-sm text-muted-foreground">March 13, 2026</p>
                </div>
              </div>
              <div className="pt-4 border-t">
                <Button variant="outline" className="mr-2">
                  Update Payment Method
                </Button>
                <Button variant="outline">View Billing History</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Setup Progress */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Finish your setup</CardTitle>
              <CardDescription>Complete these steps to get the most out of Matchbook</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Progress</span>
                  <span className="text-sm text-muted-foreground">{completedSteps} of {setupSteps.length}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${setupProgress}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3">
                {setupSteps.map((step) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.id}
                      className={`flex items-start gap-3 p-3 rounded-lg border ${
                        step.completed ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"
                      }`}
                    >
                      <div
                        className={`mt-0.5 ${
                          step.completed ? "text-green-600" : "text-gray-400"
                        }`}
                      >
                        {step.completed ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${step.completed ? "text-green-900" : "text-gray-900"}`}>
                          {step.title}
                        </p>
                        {step.link && !step.completed && (
                          <a
                            href={step.link}
                            className="text-xs text-primary hover:underline mt-1 inline-block"
                          >
                            Complete →
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {setupProgress === 100 && (
                <div className="mt-4 p-3 rounded-lg bg-green-50 border border-green-200">
                  <div className="flex items-center gap-2 text-green-900">
                    <CheckCircle2 className="h-5 w-5" />
                    <p className="text-sm font-medium">Setup complete!</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
