
'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Clock, Users, IndianRupee, Trophy, Infinity, Info } from 'lucide-react';
import type { TimeSlot } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';

interface TimeSlotCardProps {
  slot: TimeSlot;
  onBook: () => void;
  isBookable?: boolean;
  isDailyScrim?: boolean;
}

function calculateIdpTime(matchTime: string): string {
  const [time, period] = matchTime.split(' ');
  let [hours, minutes] = time.split(':').map(Number);

  if (period === 'PM' && hours !== 12) {
    hours += 12;
  }
  if (period === 'AM' && hours === 12) {
    hours = 0;
  }

  let totalMinutes = hours * 60 + (minutes || 0);
  totalMinutes -= 15;

  let idpHours = Math.floor(totalMinutes / 60);
  const idpMinutes = totalMinutes % 60;
  
  const idpPeriod = idpHours >= 12 ? 'PM' : 'AM';
  idpHours = idpHours % 12;
  if (idpHours === 0) {
    idpHours = 12;
  }

  return `${idpHours}:${idpMinutes.toString().padStart(2, '0')} ${idpPeriod}`;
}


export function TimeSlotCard({ slot, onBook, isBookable = true, isDailyScrim = false }: TimeSlotCardProps) {
  const isFull = !slot.isUnlimited && slot.available === 0;
  const progress = slot.isUnlimited ? 100 : (slot.available / slot.total) * 100;
  const isDisabled = isFull || !isBookable;

  const idpTime = isDailyScrim ? calculateIdpTime(slot.time) : null;

  return (
    <Card className={cn(
        "flex flex-col transition-all duration-300 w-full min-w-[280px]", 
        !isDisabled && "hover:shadow-xl hover:-translate-y-1",
        (isDisabled) ? 'bg-muted/50' : 'bg-card'
    )}>
      <CardHeader>
        <CardTitle className="flex items-start justify-between font-headline">
          <div className="flex items-center gap-2">
            {slot.prizePool ? <Trophy className="h-6 w-6 text-yellow-400" /> : <Clock className="h-6 w-6 text-primary" />}
            <span>{slot.time}</span>
          </div>
           {slot.price > 0 && (
            <div className={`flex items-center gap-1 text-lg font-bold text-primary`}>
                <IndianRupee size={18} />
                <span>{slot.price}</span>
            </div>
           )}
           {slot.price === 0 && !slot.prizePool && (
             <Badge variant="secondary">Free</Badge>
           )}
        </CardTitle>
        {slot.prizePool && (
            <div className="text-sm text-yellow-500 font-semibold flex items-center gap-2 pt-1">
                <Trophy size={16} />
                <span>Prize Pool: ₹{slot.prizePool}</span>
            </div>
        )}
      </CardHeader>
      <CardContent className="flex-grow">
        {idpTime && (
            <div className="text-xs text-muted-foreground flex items-center gap-2 mb-3 bg-muted p-2 rounded-md">
                <Info size={14} />
                <span>IDP Time: {idpTime}</span>
            </div>
        )}
        <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-5 w-5" />
                {slot.isUnlimited ? (
                    <div className="flex items-center gap-1">
                        <span>Unlimited Slots</span>
                        <Infinity className="h-4 w-4" />
                    </div>
                ) : (
                    <span>{slot.available} / {slot.total} slots left</span>
                )}
            </div>
             {!slot.isUnlimited && (
                <div className={`text-sm font-medium ${isFull ? 'text-destructive' : 'text-foreground'}`}>
                    {isFull ? 'Full' : 'Available'}
                </div>
              )}
        </div>
        {!slot.isUnlimited && <Progress value={progress} aria-label={`${slot.available} out of ${slot.total} slots available`} />}
      </CardContent>
      <CardFooter>
        <Button
          className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
          onClick={onBook}
          disabled={isDisabled}
          aria-label={`Book slot for ${slot.time}`}
        >
          {isBookable ? (slot.price > 0 ? 'Book Now' : 'Register Now') : 'Booking Closed'}
        </Button>
      </CardFooter>
    </Card>
  );
}
