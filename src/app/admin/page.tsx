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
import { Gamepad2, Shield } from 'lucide-react';
import type { Booking } from '@/lib/types';
import React from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { format, isValid } from 'date-fns';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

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
              Here are all the customer booking details.
            </p>
          </section>

          <Card>
            <CardHeader>
              <CardTitle>All Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Team Name</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>BGMI ID</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Time Slot</TableHead>
                    <TableHead>Transaction ID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.length > 0 ? (
                    bookings.map((booking, index) => {
                      const bookingDate = new Date(booking.date);
                      return (
                      <TableRow key={index}>
                        <TableCell>{booking.teamName}</TableCell>
                        <TableCell>{booking.name}</TableCell>
                        <TableCell>{booking.bgmiId}</TableCell>
                        <TableCell>{booking.phone}</TableCell>
                        <TableCell>{isValid(bookingDate) ? format(bookingDate, 'PPP') : 'Invalid Date'}</TableCell>
                        <TableCell>{booking.time}</TableCell>
                        <TableCell>{booking.transactionId}</TableCell>
                      </TableRow>
                    )})
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        No bookings yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
