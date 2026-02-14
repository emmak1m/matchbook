"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getReceipts, getTransactions, saveReceipts, saveTransactions } from "@/lib/storage";
import { initializeData } from "@/lib/init-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { Receipt } from "@/types";
import type { ReceiptMatch } from "@/types";
import { Upload, FileText, CheckCircle2, X, Link2 } from "lucide-react";

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isPasteMode, setIsPasteMode] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const { addToast } = useToast();

  useEffect(() => {
    initializeData();
    setReceipts(getReceipts());
    setTransactions(getTransactions());
  }, []);

  const handleMatch = (receipt: Receipt, transactionId: string) => {
    const updatedReceipts = receipts.map((r) =>
      r.id === receipt.id ? { ...r, transactionId } : r
    );
    const updatedTransactions = transactions.map((t) =>
      t.id === transactionId ? { ...t, hasReceipt: true, receiptId: receipt.id } : t
    );
    setReceipts(updatedReceipts);
    setTransactions(updatedTransactions);
    saveReceipts(updatedReceipts);
    saveTransactions(updatedTransactions);
    addToast({ title: "Receipt matched successfully", type: "success" });
  };

  const handleUpload = () => {
    if (isPasteMode && pasteText) {
      // Simulate receipt creation from pasted text
      const newReceipt: Receipt = {
        id: `receipt_${Date.now()}`,
        filename: "pasted_receipt.txt",
        uploadedAt: new Date().toISOString(),
        vendor: pasteText.split("\n")[0] || "Unknown",
        total: Math.random() * 1000,
      };
      const updated = [...receipts, newReceipt];
      setReceipts(updated);
      saveReceipts(updated);
      setIsUploadOpen(false);
      setPasteText("");
      setIsPasteMode(false);
      addToast({ title: "Receipt uploaded", type: "success" });
    } else {
      // Simulate file upload
      const newReceipt: Receipt = {
        id: `receipt_${Date.now()}`,
        filename: "receipt.pdf",
        uploadedAt: new Date().toISOString(),
        vendor: "Vendor",
        total: Math.random() * 1000,
      };
      const updated = [...receipts, newReceipt];
      setReceipts(updated);
      saveReceipts(updated);
      setIsUploadOpen(false);
      addToast({ title: "Receipt uploaded", type: "success" });
    }
  };

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Receipts</h1>
          <p className="mt-2 text-gray-600">Manage and match receipts to transactions</p>
        </div>
        <Button onClick={() => setIsUploadOpen(true)}>
          <Upload className="mr-2 h-4 w-4" />
          Upload Receipt
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Receipt Inbox</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {receipts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No receipts</p>
                  </div>
                ) : (
                  receipts.map((receipt) => (
                    <div
                      key={receipt.id}
                      onClick={() => setSelectedReceipt(receipt)}
                      className={`cursor-pointer rounded-lg border p-4 transition-colors ${
                        selectedReceipt?.id === receipt.id ? "border-primary bg-primary/5" : "hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{receipt.filename}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDate(receipt.uploadedAt)}
                          </p>
                          {receipt.vendor && (
                            <p className="text-xs text-muted-foreground">{receipt.vendor}</p>
                          )}
                        </div>
                        {receipt.transactionId && (
                          <Badge variant="success" className="ml-2">
                            Matched
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          {selectedReceipt ? (
            <Card>
              <CardHeader>
                <CardTitle>Receipt Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="rounded-lg border-2 border-dashed p-12 text-center bg-gray-50">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="font-medium">{selectedReceipt.filename}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Uploaded {formatDate(selectedReceipt.uploadedAt)}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-3">Extracted Data</h3>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <label className="text-xs text-muted-foreground">Vendor</label>
                      <p className="font-medium">{selectedReceipt.vendor || "—"}</p>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Date</label>
                      <p className="font-medium">{selectedReceipt.date ? formatDate(selectedReceipt.date) : "—"}</p>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Total</label>
                      <p className="font-medium">
                        {selectedReceipt.total ? formatCurrency(selectedReceipt.total) : "—"}
                      </p>
                    </div>
                  </div>
                </div>

                {selectedReceipt.matchSuggestions && selectedReceipt.matchSuggestions.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium mb-3">Match Suggestions</h3>
                    <div className="space-y-2">
                      {selectedReceipt.matchSuggestions.map((match, idx) => {
                        const txn = transactions.find((t) => t.id === match.transactionId);
                        if (!txn) return null;
                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-between rounded-lg border p-4"
                          >
                            <div className="flex-1">
                              <p className="font-medium">{txn.vendor}</p>
                              <p className="text-sm text-muted-foreground">
                                {formatDate(txn.date)} • {formatCurrency(txn.amount)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">{match.confidence}% match</Badge>
                              <Button
                                size="sm"
                                onClick={() => handleMatch(selectedReceipt, match.transactionId)}
                                disabled={selectedReceipt.transactionId === match.transactionId}
                              >
                                {selectedReceipt.transactionId === match.transactionId ? (
                                  <>
                                    <CheckCircle2 className="mr-2 h-4 w-4" />
                                    Matched
                                  </>
                                ) : (
                                  <>
                                    <Link2 className="mr-2 h-4 w-4" />
                                    Match
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedReceipt.transactionId && (
                  <div className="rounded-lg bg-green-50 border border-green-200 p-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <p className="text-sm font-medium text-green-900">Receipt matched to transaction</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">Select a receipt to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Upload Receipt Dialog */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Receipt</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {!isPasteMode ? (
              <>
                <div className="rounded-lg border-2 border-dashed p-12 text-center">
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-medium mb-2">Drag and drop receipt file</p>
                  <p className="text-xs text-muted-foreground mb-4">or</p>
                  <Button variant="outline" size="sm">
                    Browse Files
                  </Button>
                </div>
                <div className="text-center">
                  <Button variant="link" onClick={() => setIsPasteMode(true)}>
                    Or paste receipt text
                  </Button>
                </div>
              </>
            ) : (
              <div>
                <label className="text-sm font-medium mb-2 block">Paste Receipt Text</label>
                <textarea
                  className="w-full min-h-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste receipt text here..."
                />
                <Button variant="link" className="mt-2" onClick={() => setIsPasteMode(false)}>
                  Upload file instead
                </Button>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUploadOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={isPasteMode && !pasteText}>
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
