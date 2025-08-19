'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import type { ConfirmationDetails } from '@/lib/types';
import { CheckCircle2 } from 'lucide-react';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  details: ConfirmationDetails | null;
}

export function ConfirmationDialog({ isOpen, onOpenChange, details }: ConfirmationDialogProps) {
  if (!details) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center">
          <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
          <DialogTitle className="text-2xl font-headline">Booking Confirmed!</DialogTitle>
        </DialogHeader>
        <div className="py-4 text-center space-y-4">
          <p className="text-muted-foreground">
            Thank you, <span className="font-semibold text-foreground">{details.name}</span>! Your slot for the{' '}
            <span className="font-semibold text-foreground">{details.time}</span> match is confirmed.
          </p>
          <div className="flex flex-col items-center gap-2">
            <span className="text-sm text-muted-foreground">Your Transaction ID:</span>
            <Badge variant="secondary" className="text-base font-mono px-4 py-1">{details.transactionId}</Badge>
          </div>
        </div>
        <DialogFooter className="sm:justify-center">
          <Button type="button" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
