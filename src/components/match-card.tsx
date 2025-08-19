'use client';

import type { Booking } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Clock, Gamepad2, Hash, User, Users, Calendar, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isValid } from 'date-fns';
import { Button } from './ui/button';
import Link from 'next/link';
import React from 'react';


interface MatchCardProps {
    booking: Booking;
    isHistory?: boolean;
    isDailyScrim?: boolean;
}

export function MatchCard({ booking, isHistory = false, isDailyScrim = false }: MatchCardProps) {
    const bookingDate = new Date(booking.date);
    const [isUserBooking, setIsUserBooking] = React.useState(false);

    React.useEffect(() => {
        const myBookingIds = JSON.parse(localStorage.getItem('myBookingIds') || '[]');
        setIsUserBooking(myBookingIds.includes(booking.id));
    }, [booking.id]);

    const canJoinChat = isUserBooking && isDailyScrim && !isHistory;
    const chatRoomId = encodeURIComponent(`${format(bookingDate, 'yyyy-MM-dd')}-${booking.time}`);

    return (
        <Card className={cn(isHistory && "bg-muted/50 border-dashed")}>
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Clock className="h-6 w-6 text-primary" />
                        <span className="font-headline text-xl">{booking.time}</span>
                    </div>
                    {isHistory ? (
                        <Badge variant="outline">Played</Badge>
                    ) : (
                        <Badge>On-going</Badge>
                    )}
                </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                 <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div>
                        <p className="text-muted-foreground text-xs">Team Name</p>
                        <p className="font-medium">{booking.teamName}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                     <div>
                        <p className="text-muted-foreground text-xs">Date</p>
                        <p className="font-medium">{isValid(bookingDate) ? format(bookingDate, 'PPP') : 'Invalid Date'}</p>
                    </div>
                </div>
                 <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                        <p className="text-muted-foreground text-xs">Name</p>
                        <p className="font-medium">{booking.name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Gamepad2 className="h-4 w-4 text-muted-foreground" />
                     <div>
                        <p className="text-muted-foreground text-xs">BGMI ID</p>
                        <p className="font-medium">{booking.bgmiId}</p>
                    </div>
                </div>
                 <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    <div>
                        <p className="text-muted-foreground text-xs">Transaction ID</p>
                        <p className="font-mono text-xs">{booking.transactionId}</p>
                    </div>
                </div>
            </CardContent>
            {canJoinChat && (
                 <CardFooter>
                    <Button asChild className="w-full sm:w-auto">
                        <Link href={`/chat/${chatRoomId}?bookingId=${booking.id}`}>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Join Chat
                        </Link>
                    </Button>
                </CardFooter>
            )}
        </Card>
    )
}
