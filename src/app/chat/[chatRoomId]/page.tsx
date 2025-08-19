'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { ChatMessage, Booking, UserProfile } from '@/lib/types';
import { ArrowLeft, Send } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { isPastMatch } from '@/app/page';
import { cn } from '@/lib/utils';


export default function ChatRoomPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  
  const chatRoomId = params.chatRoomId as string;
  const bookingId = searchParams.get('bookingId');
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (!user) {
        router.replace('/login');
        return;
    }
    const parsedUser: UserProfile = JSON.parse(user);
    setCurrentUser(parsedUser);

    if (!bookingId || !chatRoomId) {
      router.replace('/');
      return;
    }

    const allBookings: Booking[] = JSON.parse(localStorage.getItem('bookings') || '[]');
    const userBooking = allBookings.find(b => b.id === bookingId);
    
    if (!userBooking || userBooking.userId !== parsedUser.id || isPastMatch(userBooking)) {
      router.replace('/');
      return;
    }

    setBooking(userBooking);

    // Load existing messages from localStorage
    const allMessages: ChatMessage[] = JSON.parse(localStorage.getItem(`chat_${chatRoomId}`) || '[]');
    setMessages(allMessages.map(msg => ({
        ...msg,
        isSelf: msg.userId === parsedUser.id,
    })));

    // Listen for storage changes from other tabs
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === `chat_${chatRoomId}` && event.newValue) {
        const updatedMessages: ChatMessage[] = JSON.parse(event.newValue);
        setMessages(updatedMessages.map(msg => ({
            ...msg,
            isSelf: msg.userId === parsedUser.id,
        })));
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };

  }, [bookingId, chatRoomId, router]);


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);


  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !booking || !currentUser) return;

    const message: ChatMessage = {
      id: crypto.randomUUID(),
      bookingId: booking.id,
      userId: currentUser.id,
      author: booking.teamName,
      message: newMessage,
      timestamp: new Date().toISOString(),
      isSelf: true,
    };
    
    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);

    // Save to localStorage
    const messagesToStore = updatedMessages.map(({isSelf, ...rest}) => rest); // Don't store isSelf
    localStorage.setItem(`chat_${chatRoomId}`, JSON.stringify(messagesToStore));

    setNewMessage('');
  };
  
  if (!booking) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <p>Loading...</p>
        </div>
    );
  }

  const [date, time] = chatRoomId.split('_');

  return (
    <div className="flex flex-col h-screen">
       <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="container flex items-center justify-between h-14">
             <Button variant="ghost" size="icon" asChild>
                <Link href="/">
                    <ArrowLeft />
                </Link>
             </Button>
             <div className="text-center">
                <h1 className="font-headline text-lg">{booking.time} Chat</h1>
                <p className="text-sm text-muted-foreground">{format(new Date(booking.date), 'PPP')}</p>
             </div>
             <div className="w-8"></div>
          </div>
       </header>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'flex items-end gap-2',
                msg.isSelf ? 'justify-end' : 'justify-start'
              )}
            >
              {!msg.isSelf && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{msg.author.charAt(0)}</AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  'max-w-xs rounded-lg p-3 md:max-w-md',
                   msg.isSelf
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                )}
              >
                {!msg.isSelf && <p className="text-xs font-semibold pb-1">{msg.author}</p>}
                <p className="text-sm">{msg.message}</p>
                <p className="text-xs opacity-70 mt-1 text-right">{format(new Date(msg.timestamp), 'h:mm a')}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      <div className="p-4 border-t bg-background">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            autoComplete="off"
          />
          <Button type="submit" size="icon" disabled={!newMessage.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
