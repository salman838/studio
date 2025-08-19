
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { TimeSlotCard } from '@/components/time-slot-card';
import { BookingFormDialog } from '@/components/booking-form-dialog';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import type { TimeSlot, BookingFormData, ConfirmationDetails, Booking, UserProfile } from '@/lib/types';
import { Gamepad2, Shield, User, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MatchCard } from '@/components/match-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info, Trophy } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { isSameDay, isSameWeek, startOfDay, format, parseISO, differenceInMinutes, isValid } from 'date-fns';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';


const dailyScrimsSlots: TimeSlot[] = [
  { id: 1, time: '4:00 PM', available: 16, total: 16, price: 10 },
  { id: 2, time: '5:00 PM', available: 16, total: 16, price: 10 },
  { id: 3, time: '6:00 PM', available: 16, total: 16, price: 10 },
  { id: 4, time: '7:00 PM', available: 16, total: 16, price: 10 },
  { id: 5, time: '8:00 PM', available: 16, total: 16, price: 10 },
  { id: 6, time: '9:00 PM', available: 16, total: 16, price: 10 },
  { id: 7, time: '10:00 PM', available: 12, total: 16, price: 10 },
];

const sundayShowdownSlots: TimeSlot[] = [
    { id: 8, time: '1:00 PM - 4:00 PM', available: 18, total: 18, price: 40, prizePool: '300' },
    { id: 9, time: '7:00 PM - 10:00 PM', available: 18, total: 18, price: 40, prizePool: '300' },
];

const tournamentSlots: TimeSlot[] = [
    { id: 10, time: 'Tournament Registration', available: 1, total: 1, price: 0, prizePool: '5,000', isUnlimited: true },
];

const allInitialSlots = [...dailyScrimsSlots, ...sundayShowdownSlots, ...tournamentSlots];

const dailyScrimsTimes = dailyScrimsSlots.map(s => s.time);
const sundayShowdownTimes = sundayShowdownSlots.map(s => s.time);

const getMatchDateTime = (booking: Booking): Date | null => {
    try {
        const matchDate = parseISO(booking.date);
        
        if (booking.time.includes('-')) { // Handle time ranges like "1:00 PM - 4:00 PM"
            const startTimeStr = booking.time.split('-')[0].trim();
            const [hourStr, minuteStr, period] = startTimeStr.match(/(\d+):(\d+)\s(AM|PM)/i)?.slice(1) || [startTimeStr.split(' ')[0], '00', startTimeStr.split(' ')[1]];
            let hour = parseInt(hourStr);
            if (period.toUpperCase() === 'PM' && hour !== 12) hour += 12;
            if (period.toUpperCase() === 'AM' && hour === 12) hour = 0;
            matchDate.setHours(hour, parseInt(minuteStr) || 0, 0, 0);
        } else { // Handle single times like "4:00 PM"
            const [hourStr, period] = booking.time.split(/:| /);
            let hour = parseInt(hourStr);
            if (period === 'PM' && hour !== 12) hour += 12;
            if (period === 'AM' && hour === 12) hour = 0;
            matchDate.setHours(hour, 0, 0, 0);
        }
        return matchDate;
    } catch(e) {
        return null;
    }
}

// Helper to determine if a slot is in the past.
export const isPastMatch = (booking: Booking) => {
    const now = new Date();
    if (booking.time === 'Tournament Registration') return false;

    const matchDateTime = getMatchDateTime(booking);
    if (!matchDateTime) return false;

    // For ranges, the match is "past" after the end time.
    if (booking.time.includes('-')) {
        const endTimeStr = booking.time.split('-')[1].trim();
         const [hourStr, minuteStr, period] = endTimeStr.match(/(\d+):(\d+)\s(AM|PM)/i)?.slice(1) || [endTimeStr.split(' ')[0], '00', endTimeStr.split(' ')[1]];
        let hour = parseInt(hourStr);
        if (period.toUpperCase() === 'PM' && hour !== 12) hour += 12;
        if (period.toUpperCase() === 'AM' && hour === 12) hour = 0;
        const endDateTime = new Date(matchDateTime);
        endDateTime.setHours(hour, parseInt(minuteStr) || 0, 0, 0);
        return endDateTime < now;
    }
    
    return matchDateTime < now;
}

const groupBookingsByDate = (bookings: Booking[]) => {
    return bookings.reduce((acc, booking) => {
        if (!booking.date || !isValid(parseISO(booking.date))) return acc;
        const dateStr = format(parseISO(booking.date), 'yyyy-MM-dd');
        if (!acc[dateStr]) {
            acc[dateStr] = [];
        }
        acc[dateStr].push(booking);
        return acc;
    }, {} as Record<string, Booking[]>);
};


export default function Home() {
  const [slots, setSlots] = useState<TimeSlot[]>(allInitialSlots);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [confirmationDetails, setConfirmationDetails] = useState<ConfirmationDetails | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isSunday, setIsSunday] = useState(false);
  const [myBookingIds, setMyBookingIds] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const today = startOfDay(new Date());
    setIsSunday(today.getDay() === 0);

    const user = localStorage.getItem('currentUser');
    if (user) {
        setCurrentUser(JSON.parse(user));
    }

    const storedMyBookingIds = localStorage.getItem('myBookingIds');
    if (storedMyBookingIds) {
        setMyBookingIds(JSON.parse(storedMyBookingIds));
    }

    const storedBookings = localStorage.getItem('bookings');
    if (storedBookings) {
      const parsedBookings: Booking[] = JSON.parse(storedBookings);
      setBookings(parsedBookings);

      const updatedSlots = allInitialSlots.map(slot => {
        if (slot.isUnlimited) return slot;

        const isSundayShowdown = sundayShowdownSlots.some(ss => ss.id === slot.id);

        const bookingsForSlot = parsedBookings.filter(b => {
          const bookingDate = startOfDay(new Date(b.date));
          
          if (b.time !== slot.time) return false;
          
          if (isSundayShowdown) {
            return isSameWeek(today, bookingDate, { weekStartsOn: 0 });
          } else {
            return isSameDay(today, bookingDate);
          }
        }).length;

        return {
          ...slot,
          available: slot.total - bookingsForSlot,
        };
      });
      setSlots(updatedSlots);
    }
  }, []);

  // Handle notifications
  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
        Notification.requestPermission();
    }

    const checkUpcomingMatches = () => {
        const userBookings: Booking[] = JSON.parse(localStorage.getItem('bookings') || '[]').filter((b: Booking) => {
             const user = localStorage.getItem('currentUser');
             return user ? b.userId === JSON.parse(user).id : false;
        });

        const onGoing = userBookings.filter(b => !isPastMatch(b));
        const notifiedMatchIds = JSON.parse(localStorage.getItem('notifiedMatchIds') || '[]');

        onGoing.forEach(booking => {
            if (notifiedMatchIds.includes(booking.id)) return;

            const matchDateTime = getMatchDateTime(booking);
            if (!matchDateTime) return;
            
            const minutesUntilMatch = differenceInMinutes(matchDateTime, new Date());
            
            if (minutesUntilMatch > 19 && minutesUntilMatch <= 20) {
                 if (Notification.permission === "granted") {
                    new Notification('Upcoming Match Reminder', {
                        body: `Your match for ${booking.time} is starting in 20 minutes!`,
                        icon: '/favicon.ico'
                    });
                    
                    notifiedMatchIds.push(booking.id);
                    localStorage.setItem('notifiedMatchIds', JSON.stringify(notifiedMatchIds));
                 }
            }
        });
    };

    const intervalId = setInterval(checkUpcomingMatches, 60000); // Check every minute

    return () => clearInterval(intervalId);

  }, []);

  const handleBookSlot = (slot: TimeSlot) => {
    if (!currentUser) {
        toast({
            title: "Login Required",
            description: "Please log in or create an account to book a slot.",
            variant: "destructive",
        });
        router.push('/login');
        return;
    }
    setSelectedSlot(slot);
  };

  const handleBookingSubmit = async (formData: BookingFormData) => {
    if (!selectedSlot || !currentUser) return;

    let screenshotDataUrl: string | undefined = undefined;
    if (formData.paymentScreenshot) {
        screenshotDataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(formData.paymentScreenshot!);
        });
    }

    const newBooking: Booking = {
        id: crypto.randomUUID(), 
        userId: currentUser.id,
        name: currentUser.name,
        bgmiId: currentUser.bgmiId,
        phone: formData.phone,
        teamName: formData.teamName,
        date: formData.date.toISOString(),
        time: selectedSlot.time,
        transactionId: selectedSlot.price === 0 ? 'Free Entry' : formData.paymentScreenshot?.name || 'screenshot',
        paymentScreenshotDataUrl: screenshotDataUrl,
    };
    
    const updatedBookings = [...bookings, newBooking];
    setBookings(updatedBookings);
    localStorage.setItem('bookings', JSON.stringify(updatedBookings));

    const myBookingIds = JSON.parse(localStorage.getItem('myBookingIds') || '[]');
    myBookingIds.push(newBooking.id);
    localStorage.setItem('myBookingIds', JSON.stringify(myBookingIds));
    setMyBookingIds(myBookingIds);


    if (!selectedSlot.isUnlimited) {
        setSlots(prevSlots =>
          prevSlots.map(slot =>
            slot.id === selectedSlot.id
              ? { ...slot, available: slot.available - 1 }
              : slot
          )
        );
    }
    
    setConfirmationDetails({
        name: currentUser.name,
        time: selectedSlot.time,
        date: formData.date,
        transactionId: newBooking.transactionId,
    });

    setSelectedSlot(null);
  };
  
  const userBookings = bookings.filter(b => b.userId === currentUser?.id);
  const onGoingMatches = userBookings.filter(b => !isPastMatch(b));
  const pastMatches = userBookings.filter(b => isPastMatch(b));
  
  const onGoingMatchesByDate = groupBookingsByDate(onGoingMatches);
  const pastMatchesByDate = groupBookingsByDate(pastMatches);


  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 flex items-center">
            <Gamepad2 className="h-6 w-6 mr-2 text-primary" />
            <span className="font-bold font-headline">KARACIAL</span>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <Button variant="ghost" asChild>
              <Link href="/admin" className="flex items-center gap-2">
                <Shield size={16} />
                Admin
              </Link>
            </Button>
            {currentUser ? (
                 <Button variant="ghost" asChild>
                    <Link href="/profile" className="flex items-center gap-2">
                        <User size={16}/>
                        Profile
                    </Link>
                </Button>
            ) : (
                <Button variant="ghost" asChild>
                    <Link href="/login">Login</Link>
                </Button>
            )}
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
              Book your slot, check on-going matches, and view your match history.
            </p>
          </section>

          <Tabs defaultValue="book" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="book">Book a Slot</TabsTrigger>
                <TabsTrigger value="ongoing">On-going</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
            <TabsContent value="book">
                 <section className="pt-8 pb-12 md:pb-16 lg:pb-20 space-y-12">
                   <div className="space-y-6">
                      <h2 className="text-2xl font-bold tracking-tighter font-headline text-center justify-center flex items-center gap-2">
                        <Trophy className="inline-block h-8 w-8 text-yellow-400" />
                        Tournament
                      </h2>
                       <div className="flex justify-center">
                           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                              {slots.filter(s => tournamentSlots.some(ts => ts.id === s.id)).map(slot => (
                                  <TimeSlotCard key={slot.id} slot={slot} onBook={() => handleBookSlot(slot)} />
                              ))}
                          </div>
                      </div>
                   </div>
                   
                   <Separator />

                   <div className="space-y-6">
                      <h2 className="text-2xl font-bold tracking-tighter font-headline text-center justify-center">Daily Scrims</h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {slots.filter(s => dailyScrimsSlots.some(ds => ds.id === s.id)).map(slot => (
                          <TimeSlotCard key={slot.id} slot={slot} onBook={() => handleBookSlot(slot)} isDailyScrim={true} />
                      ))}
                      </div>
                   </div>

                   <Separator />

                   <div className="space-y-6">
                        <h2 className="text-2xl font-bold tracking-tighter font-headline text-center justify-center">Sunday Showdown</h2>
                         {isSunday && (
                              <Alert className="mt-6 max-w-2xl mx-auto">
                                  <Info className="h-4 w-4" />
                                  <AlertTitle>Bookings Closed for Today</AlertTitle>
                                  <AlertDescription>
                                      Sunday Showdown slots can only be pre-booked before Sunday.
                                  </AlertDescription>
                              </Alert>
                          )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {slots.filter(s => sundayShowdownSlots.some(ss => ss.id === s.id)).map(slot => (
                            <TimeSlotCard key={slot.id} slot={slot} onBook={() => handleBookSlot(slot)} isBookable={!isSunday} />
                        ))}
                        </div>
                   </div>
                </section>
            </TabsContent>
            <TabsContent value="ongoing">
                <div className="py-8 space-y-6">
                    {Object.keys(onGoingMatchesByDate).length > 0 ? (
                        Object.entries(onGoingMatchesByDate)
                           .sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime())
                           .map(([date, bookings]) => (
                            <div key={date}>
                                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 p-2 bg-muted rounded-md">
                                    <Calendar className="h-5 w-5" />
                                    {format(parseISO(date), 'PPP')}
                                </h3>
                                <div className="space-y-4">
                                  {bookings.map(booking => (
                                    <MatchCard key={booking.id} booking={booking} isDailyScrim={dailyScrimsTimes.includes(booking.time)} isSundayShowdown={sundayShowdownTimes.includes(booking.time)} />
                                  ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-muted-foreground py-10">You have no on-going matches.</p>
                    )}
                </div>
            </TabsContent>
            <TabsContent value="history">
                 <div className="py-8 space-y-6">
                    {Object.keys(pastMatchesByDate).length > 0 ? (
                        Object.entries(pastMatchesByDate)
                          .sort(([dateA], [dateB]) => new Date(dateB).getTime() - new Date(dateA).getTime())
                          .map(([date, bookings]) => (
                            <div key={date}>
                                <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 p-2 bg-muted rounded-md">
                                    <Calendar className="h-5 w-5" />
                                    {format(parseISO(date), 'PPP')}
                                </h3>
                                <div className="space-y-4">
                                    {bookings.map(booking => (
                                        <MatchCard key={booking.id} booking={booking} isHistory={true}/>
                                    ))}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-muted-foreground py-10">You have no past matches.</p>
                    )}
                </div>
            </TabsContent>
          </Tabs>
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

    

    

