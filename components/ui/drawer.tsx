"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  side?: "left" | "right";
}

const Drawer = ({ open, onOpenChange, children, side = "right" }: DrawerProps) => {
  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={() => onOpenChange(false)}
      />
      <div
        className={cn(
          "fixed top-0 bottom-0 z-50 flex w-full max-w-2xl flex-col bg-background shadow-lg transition-transform duration-300 min-h-0",
          side === "right" ? "right-0" : "left-0"
        )}
      >
        {children}
      </div>
    </>
  );
};

const DrawerHeader = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  const context = React.useContext(DrawerContext);
  return (
    <div className={cn("flex shrink-0 items-center justify-between border-b p-6", className)} {...props}>
      {children}
      {context && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close"
          onClick={() => context.onOpenChange(false)}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};
DrawerHeader.displayName = "DrawerHeader";

const DrawerTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn("text-lg font-semibold", className)}
    {...props}
  />
));
DrawerTitle.displayName = "DrawerTitle";

const DrawerContext = React.createContext<{ onOpenChange: (open: boolean) => void } | undefined>(undefined);

const DrawerContent = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)} {...props}>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-6 pb-6">{children}</div>
    </div>
  );
};
DrawerContent.displayName = "DrawerContent";

const DrawerWithContext = ({ open, onOpenChange, children, side }: DrawerProps) => {
  return (
    <DrawerContext.Provider value={{ onOpenChange }}>
      <Drawer open={open} onOpenChange={onOpenChange} side={side}>
        {children}
      </Drawer>
    </DrawerContext.Provider>
  );
};

export { DrawerWithContext as Drawer, DrawerHeader, DrawerTitle, DrawerContent };
