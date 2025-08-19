'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import type { TimeSlot, BookingFormData, UserProfile } from '@/lib/types';
import { Label } from './ui/label';
import { Gamepad2, Phone, User, Copy, Receipt, Upload, Users, CalendarIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const createFormSchema = (isPaid: boolean) => z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  bgmiId: z.string().min(5, { message: 'BGMI ID must be at least 5 characters.' }),
  phone: z.string().regex(/^\d{10}$/, { message: 'Please enter a valid 10-digit phone number.' }),
  teamName: z.string().min(2, { message: 'Team name must be at least 2 characters.' }),
  date: z.date({
    required_error: "A date for the match is required.",
  }),
  paymentScreenshot: z
    .any()
    .refine((files) => !isPaid || (files && files?.length >= 1), "Payment screenshot is required.")
    .refine((files) => !isPaid || files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine(
      (files) => !isPaid || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      ".jpg, .jpeg, .png and .webp files are accepted."
    ).optional(),
  terms: z.boolean().refine(val => val === true, { message: 'You must accept the terms and conditions.' }),
});


interface BookingFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  slot: TimeSlot | null;
  onSubmit: (data: BookingFormData) => void;
}

export function BookingFormDialog({ isOpen, onOpenChange, slot, onSubmit }: BookingFormDialogProps) {
  const { toast } = useToast();
  const upiId = '9665996499@ybl';
  const [currentUser, setCurrentUser] = React.useState<UserProfile | null>(null);
  
  const isPaid = slot ? slot.price > 0 : false;
  const FormSchema = createFormSchema(isPaid);
  
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: '',
      bgmiId: '',
      phone: '',
      teamName: '',
      date: undefined,
      paymentScreenshot: undefined,
      terms: false,
    },
  });

  useEffect(() => {
    if (isOpen) {
      const user = localStorage.getItem('currentUser');
      if (user) {
        const parsedUser: UserProfile = JSON.parse(user);
        setCurrentUser(parsedUser);
        form.reset({
          name: parsedUser.name || '',
          bgmiId: parsedUser.bgmiId || '',
          phone: parsedUser.phone || '',
          teamName: parsedUser.teamName || '',
          date: undefined,
          paymentScreenshot: undefined,
          terms: false,
        });
      }
    }
  }, [isOpen, form]);


  const handleFormSubmit = (data: z.infer<typeof FormSchema>) => {
    onSubmit({ ...data, paymentScreenshot: data.paymentScreenshot?.[0]});
    form.reset();
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(upiId);
    toast({
      title: "Copied to clipboard!",
      description: "UPI ID has been copied to your clipboard.",
    });
  };
  
  if (!slot) return null;
  
  const isSundaySlot = slot.id === 8 || slot.id === 9;
  const isTournament = slot.id === 10;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline">{slot.price > 0 ? `Book Slot for ${slot.time}`: `Register for ${slot.time}`}</DialogTitle>
          <DialogDescription>
             {slot.price > 0 ? `Complete the payment and enter your details to confirm your booking.` : `Enter your details to register for the tournament.`}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
           {isPaid && (
            <>
                <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-4 space-y-3">
                    <h3 className="font-semibold">Payment Details</h3>
                    <p className="text-sm text-muted-foreground">
                        Scan the QR code or use the UPI ID to pay ₹{slot.price}. After payment, upload the screenshot below.
                    </p>
                    <div className="flex items-center space-x-2">
                        <p className="text-sm font-mono p-2 bg-muted rounded-md flex-grow">{upiId}</p>
                        <Button variant="outline" size="icon" onClick={copyToClipboard}>
                            <Copy className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
                <Separator />
            </>
           )}

            <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
                <FormField
                control={form.control}
                name="teamName"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Team Name</FormLabel>
                    <div className="relative">
                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                        <Input placeholder="Your Team Name" {...field} className="pl-9" />
                        </FormControl>
                    </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                        <Input placeholder="John Doe" {...field} className="pl-9" />
                        </FormControl>
                    </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="bgmiId"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>BGMI ID</FormLabel>
                    <div className="relative">
                        <Gamepad2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                        <Input placeholder="YourBGMI_ID" {...field} className="pl-9" />
                        </FormControl>
                    </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                        <Input type="tel" placeholder="9876543210" {...field} className="pl-9" />
                        </FormControl>
                    </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Match Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => {
                                const today = new Date();
                                today.setHours(0,0,0,0);
                                if (isSundaySlot) {
                                    // Disable all dates that are not a Sunday or are in the past.
                                    return date.getDay() !== 0 || date < today;
                                }
                                if (isTournament) {
                                    return date < today;
                                }
                                // For other slots, just disable past dates.
                                return date < today;
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {isPaid && (
                    <FormField
                    control={form.control}
                    name="paymentScreenshot"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Payment Screenshot</FormLabel>
                            <FormControl>
                            <Input type="file" accept="image/*" {...form.register('paymentScreenshot')} />
                            </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                )}
                <FormField
                control={form.control}
                name="terms"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                    <FormControl>
                        <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <Label htmlFor="terms" className="cursor-pointer">
                        I agree to the terms and conditions.
                        </Label>
                        <FormMessage />
                    </div>
                    </FormItem>
                )}
                />
                <DialogFooter>
                <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={form.formState.isSubmitting}>
                    Confirm Booking
                </Button>
                </DialogFooter>
            </form>
            </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
