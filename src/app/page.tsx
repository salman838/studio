'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { TimeSlotCard } from '@/components/time-slot-card';
import { BookingFormDialog } from '@/components/booking-form-dialog';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import type { TimeSlot, BookingFormData, ConfirmationDetails, Booking } from '@/lib/types';
import { Gamepad2, Shield } from 'lucide-react';
import Link from 'next/link';

const initialSlots: TimeSlot[] = [
  { id: 1, time: '7:00 PM', available: 16, total: 16 },
  { id: 2, time: '8:00 PM', available: 16, total: 16 },
  { id: 3, time: '9:00 PM', available: 16, total: 16 },
  { id: 4, time: '10:00 PM', available: 12, total: 16 },
];

export default function Home() {
  const [slots, setSlots] = useState<TimeSlot[]>(initialSlots);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [confirmationDetails, setConfirmationDetails] = useState<ConfirmationDetails | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const storedBookings = localStorage.getItem('bookings');
    if (storedBookings) {
      const parsedBookings: Booking[] = JSON.parse(storedBookings);
      setBookings(parsedBookings);

      // Recalculate available slots based on stored bookings
      const updatedSlots = initialSlots.map(slot => {
        const bookingsForSlot = parsedBookings.filter(b => b.time === slot.time).length;
        return {
          ...slot,
          available: slot.total - bookingsForSlot,
        };
      });
      setSlots(updatedSlots);
    }
  }, []);

  const handleBookSlot = (slot: TimeSlot) => {
    if (slot.available > 0) {
      setSelectedSlot(slot);
    }
  };

  const handleBookingSubmit = (formData: BookingFormData) => {
    if (!selectedSlot) return;

    const newBooking: Booking = {
        name: formData.name,
        bgmiId: formData.bgmiId,
        phone: formData.phone,
        time: selectedSlot.time,
        transactionId: formData.upiTransactionId,
    };
    
    const updatedBookings = [...bookings, newBooking];
    setBookings(updatedBookings);
    localStorage.setItem('bookings', JSON.stringify(updatedBookings));

    setSlots(prevSlots =>
      prevSlots.map(slot =>
        slot.id === selectedSlot.id
          ? { ...slot, available: slot.available - 1 }
          : slot
      )
    );
    
    setConfirmationDetails({
        name: formData.name,
        time: selectedSlot.time,
        transactionId: formData.upiTransactionId,
    });

    setSelectedSlot(null);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 flex items-center">
            <Gamepad2 className="h-6 w-6 mr-2 text-primary" />
            <span className="font-bold font-headline">Battlegrounds Booking</span>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <Button variant="ghost" asChild>
              <Link href="/admin" className="flex items-center gap-2">
                <Shield size={16} />
                Admin
              </Link>
            </Button>
            <Button variant="ghost">Login</Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="container relative">
          <section className="py-12 md:py-16 lg:py-20 text-center">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl font-headline">
              Book Your Match Slot
            </h1>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mt-4">
              Four time slots available daily. Each slot has a 16 player capacity. Book now before they fill up!
            </p>
          </section>

          <section className="pb-12 md:pb-16 lg:pb-20">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {slots.map(slot => (
                <TimeSlotCard key={slot.id} slot={slot} onBook={() => handleBookSlot(slot)} />
              ))}
            </div>
          </section>
        </div>
      </main>

      <BookingFormDialog
        isOpen={!!selectedSlot}
        onOpenChange={(open) => !open && setSelectedSlot(null)}
        slot={selectedSlot}
        onSubmit={handleBookingSubmit}
      />
      
      <ConfirmationDialog
        isOpen={!!confirmationDetails}
        onOpenChange={(open) => !open && setConfirmationDetails(null)}
        details={confirmationDetails}
      />
    </div>
  );
}
