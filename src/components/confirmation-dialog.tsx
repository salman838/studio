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
import { CheckCircle2, Phone, FileCheck, Calendar, Trophy, Ticket } from 'lucide-react';
import { Separator } from './ui/separator';
import { format } from 'date-fns';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  details: ConfirmationDetails | null;
}

export function ConfirmationDialog({ isOpen, onOpenChange, details }: ConfirmationDialogProps) {
  if (!details) return null;

  const isFreeEntry = details.transactionId === 'Free Entry';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center">
          <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
          <DialogTitle className="text-2xl font-headline">
            {details.time === 'Tournament Registration' ? 'Registration Confirmed!' : 'Booking Confirmed!'}
          </DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-6">
            <div className="text-center">
                <p className="text-muted-foreground">
                    Thank you, <span className="font-semibold text-foreground">{details.name}</span>! Your slot for the{' '}
                    <span className="font-semibold text-foreground">{details.time}</span> match on <span className="font-semibold text-foreground">{format(details.date, "PPP")}</span> is confirmed.
                </p>
            </div>
            
            <Separator />

            <div className="space-y-4">
                <div className="flex flex-col items-center gap-1">
                    <span className="text-sm text-muted-foreground">
                        {isFreeEntry ? 'Entry Status:' : 'Payment Verification:'}
                    </span>
                    <Badge variant="secondary" className="text-sm font-mono px-3 py-1">
                        {isFreeEntry ? <Ticket className="h-4 w-4 mr-2"/> : <FileCheck className="h-4 w-4 mr-2"/>}
                        {isFreeEntry ? 'Free Entry Confirmed' : 'Screenshot Uploaded'}
                    </Badge>
                </div>

                <div className="text-center text-sm text-muted-foreground p-3 bg-muted rounded-lg">
                    <p>For any questions or support, please contact us.</p>
                    <div className="flex items-center justify-center gap-2 mt-2 font-semibold text-foreground">
                        <Phone className="h-4 w-4" />
                        <span>9665996499</span>
                    </div>
                </div>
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
