'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Clock, Users, IndianRupee } from 'lucide-react';
import type { TimeSlot } from '@/lib/types';
import { cn } from '@/lib/utils';

interface TimeSlotCardProps {
  slot: TimeSlot;
  onBook: () => void;
  isBookable?: boolean;
}

export function TimeSlotCard({ slot, onBook, isBookable = true }: TimeSlotCardProps) {
  const isFull = slot.available === 0;
  const progress = (slot.available / slot.total) * 100;
  const isDisabled = isFull || !isBookable;

  return (
    <Card className={cn(
        "flex flex-col transition-all duration-300", 
        !isDisabled && "hover:shadow-xl hover:-translate-y-1",
        (isDisabled) ? 'bg-muted/50' : 'bg-card'
    )}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between font-headline">
          <div className="flex items-center gap-2">
            <Clock className="h-6 w-6 text-primary" />
            <span>{slot.time}</span>
          </div>
           <div className={`flex items-center gap-1 text-lg font-bold text-primary`}>
              <IndianRupee size={18} />
              <span>{slot.price}</span>
            </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-5 w-5" />
                <span>{slot.available} / {slot.total} slots left</span>
            </div>
             <div className={`text-sm font-medium ${isFull ? 'text-destructive' : 'text-foreground'}`}>
                {isFull ? 'Full' : 'Available'}
            </div>
        </div>
        <Progress value={progress} aria-label={`${slot.available} out of ${slot.total} slots available`} />
      </CardContent>
      <CardFooter>
        <Button
          className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
          onClick={onBook}
          disabled={isDisabled}
          aria-label={`Book slot for ${slot.time}`}
        >
          {isBookable ? 'Book Now' : 'Booking Closed'}
        </Button>
      </CardFooter>
    </Card>
  );
}
