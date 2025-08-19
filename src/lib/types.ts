export type TimeSlot = {
  id: number;
  time: string;
  available: number;
  total: number;
  price: number;
};

export type BookingFormData = {
  name: string;
  bgmiId: string;
  phone: string;
  paymentScreenshot: File;
  terms: boolean;
};

export type ConfirmationDetails = {
  name: string;
  time: string;
  transactionId: string;
};

export type Booking = {
    name: string;
    bgmiId: string;
    phone: string;
    time: string;
    transactionId: string;
}
