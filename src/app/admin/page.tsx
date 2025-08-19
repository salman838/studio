
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Gamepad2, Shield, MessageSquare, Image as ImageIcon, Calendar } from 'lucide-react';
import type { Booking } from '@/lib/types';
import React from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { format, isValid, parseISO } from 'date-fns';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"


const dailyScrimsTimes = [
  '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM'
];

const sundayShowdownTimes = ['1:00 PM - 4:00 PM', '7:00 PM - 10:00 PM'];
const tournamentTime = 'Tournament Registration';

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


const BookingTable = ({ bookings, isChatEnabled = false }: { bookings: Booking[], isChatEnabled?: boolean }) => {
  if (bookings.length === 0) {
    return (
       <Table>
        <TableBody>
            <TableRow key="no-bookings-row">
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No bookings for this category yet.
                </TableCell>
            </TableRow>
        </TableBody>
       </Table>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Team Name</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>BGMI ID</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Time Slot</TableHead>
          <TableHead>Transaction ID</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bookings.map((booking) => {
          const bookingDate = new Date(booking.date);
          const isDateValid = isValid(bookingDate);
          const chatRoomId = isDateValid ? encodeURIComponent(`${format(bookingDate, 'yyyy-MM-dd')}_${booking.time}`) : '';
          
          return (
            <TableRow key={booking.id}>
              <TableCell>{booking.teamName}</TableCell>
              <TableCell>{booking.name}</TableCell>
              <TableCell>{booking.bgmiId}</TableCell>
              <TableCell>{booking.phone}</TableCell>
              <TableCell>{booking.time}</TableCell>
              <TableCell>{booking.transactionId}</TableCell>
              <TableCell className="space-x-2">
                 {booking.paymentScreenshotDataUrl && (
                     <Button variant="outline" size="icon" asChild>
                         <a href={booking.paymentScreenshotDataUrl} target="_blank" rel="noopener noreferrer" title="View Screenshot">
                            <ImageIcon className="h-4 w-4" />
                         </a>
                     </Button>
                 )}
                 {isChatEnabled && isDateValid && (
                    <Button variant="secondary" size="icon" asChild>
                        <Link href={`/chat/${chatRoomId}?bookingId=${booking.id}&isAdmin=true`} title="Join Chat">
                            <MessageSquare className="h-4 w-4" />
                        </Link>
                    </Button>
                 )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};


export default function AdminPage() {
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const router = useRouter();

  React.useEffect(() => {
    const authStatus = localStorage.getItem('isAdminAuthenticated');
    if (authStatus !== 'true') {
      router.replace('/admin/login');
    } else {
      setIsAuthenticated(true);
    }
  }, [router]);

  React.useEffect(() => {
    if (isAuthenticated) {
      const storedBookings = localStorage.getItem('bookings');
      if (storedBookings) {
        try {
          const parsedBookings = JSON.parse(storedBookings);
          if (Array.isArray(parsedBookings)) {
            setBookings(parsedBookings);
          }
        } catch (e) {
          console.error("Failed to parse bookings from localStorage", e);
        }
      }
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return null;
  }

  const dailyScrimsBookings = bookings.filter(b => dailyScrimsTimes.includes(b.time));
  const sundayShowdownBookings = bookings.filter(b => sundayShowdownTimes.includes(b.time));
  const tournamentBookings = bookings.filter(b => b.time === tournamentTime);
  
  const dailyScrimsByTime = dailyScrimsTimes.map(time => ({
      time,
      bookingsByDate: groupBookingsByDate(dailyScrimsBookings.filter(b => b.time === time))
  }));

  const sundayShowdownByTime = sundayShowdownTimes.map(time => ({
    time,
    bookingsByDate: groupBookingsByDate(sundayShowdownBookings.filter(b => b.time === time))
  }));

  const tournamentBookingsByDate = groupBookingsByDate(tournamentBookings);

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
              <Link href="/">Home</Link>
            </Button>
            <Button variant="ghost">Login</Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="container relative py-12 md:py-16 lg:py-20">
          <section className="text-center mb-12">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl font-headline flex items-center justify-center gap-4">
              <Shield size={48} />
              Admin Dashboard
            </h1>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mt-4">
              View and manage all customer bookings.
            </p>
          </section>

          <Tabs defaultValue="daily_scrims" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="daily_scrims">Daily Scrims</TabsTrigger>
              <TabsTrigger value="sunday_showdown">Sunday Showdown</TabsTrigger>
              <TabsTrigger value="tournament">Tournament</TabsTrigger>
            </TabsList>
            
            <TabsContent value="daily_scrims" className="py-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Daily Scrims Bookings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Accordion type="multiple" className="w-full">
                           {dailyScrimsByTime.map(group => (
                               <AccordionItem value={group.time} key={group.time}>
                                   <AccordionTrigger className="text-lg font-headline">
                                       {group.time} ({Object.values(group.bookingsByDate).flat().length} Bookings)
                                   </AccordionTrigger>
                                   <AccordionContent>
                                        {Object.keys(group.bookingsByDate).length > 0 ? (
                                            Object.entries(group.bookingsByDate).sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime()).map(([date, dateBookings]) => (
                                                <div key={date} className="mb-4">
                                                    <h4 className="flex items-center gap-2 text-md font-semibold mb-2 p-2 bg-muted rounded-md">
                                                        <Calendar className="h-4 w-4" />
                                                        {format(parseISO(date), 'PPP')}
                                                    </h4>
                                                    <BookingTable bookings={dateBookings} isChatEnabled={true} />
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-center text-muted-foreground py-4">No bookings for this time slot yet.</p>
                                        )}
                                   </AccordionContent>
                               </AccordionItem>
                           ))}
                        </Accordion>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="sunday_showdown" className="py-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>Sunday Showdown Bookings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Accordion type="multiple" className="w-full">
                           {sundayShowdownByTime.map(group => (
                               <AccordionItem value={group.time} key={group.time}>
                                   <AccordionTrigger className="text-lg font-headline">
                                       {group.time} ({Object.values(group.bookingsByDate).flat().length} Bookings)
                                   </AccordionTrigger>
                                   <AccordionContent>
                                       {Object.keys(group.bookingsByDate).length > 0 ? (
                                            Object.entries(group.bookingsByDate).sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime()).map(([date, dateBookings]) => (
                                                <div key={date} className="mb-4">
                                                    <h4 className="flex items-center gap-2 text-md font-semibold mb-2 p-2 bg-muted rounded-md">
                                                        <Calendar className="h-4 w-4" />
                                                        {format(parseISO(date), 'PPP')}
                                                    </h4>
                                                    <BookingTable bookings={dateBookings} isChatEnabled={true}/>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-center text-muted-foreground py-4">No bookings for this time slot yet.</p>
                                        )}
                                   </AccordionContent>
                               </AccordionItem>
                           ))}
                        </Accordion>
                    </CardContent>
                </Card>
            </TabsContent>
            
            <TabsContent value="tournament" className="py-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>Tournament Registrations</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <Accordion type="single" collapsible className="w-full">
                           <AccordionItem value="tournament-registrations">
                               <AccordionTrigger className="text-lg font-headline">
                                   View Registrations ({tournamentBookings.length} Bookings)
                               </AccordionTrigger>
                               <AccordionContent>
                                   {Object.keys(tournamentBookingsByDate).length > 0 ? (
                                        Object.entries(tournamentBookingsByDate).sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime()).map(([date, dateBookings]) => (
                                            <div key={date} className="mb-6">
                                                <h3 className="flex items-center gap-2 text-lg font-semibold mb-3 p-2 bg-muted rounded-md">
                                                     <Calendar className="h-5 w-5" />
                                                     {format(parseISO(date), 'PPP')}
                                                </h3>
                                                <BookingTable bookings={dateBookings} />
                                            </div>
                                        ))
                                    ) : (
                                         <p className="text-center text-muted-foreground py-10">No tournament registrations yet.</p>
                                    )}
                               </AccordionContent>
                           </AccordionItem>
                       </Accordion>
                    </CardContent>
                </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
