export type TimeSlot = {
  id: number;
  time: string;
  available: number;
  total: number;
  price: number;
  prizePool?: string;
  isUnlimited?: boolean;
};

export type BookingFormData = {
  name: string;
  bgmiId: string;
  phone: string;
  teamName: string;
  date: Date;
  paymentScreenshot?: File;
  terms: boolean;
};

export type ConfirmationDetails = {
  name: string;
  time: string;
  date: Date;
  transactionId: string;
};

export type Booking = {
    name: string;
    bgmiId: string;
    phone: string;
    teamName: string;
    date: string; // Storing as ISO string in localStorage
    time: string;
    transactionId: string;
}
