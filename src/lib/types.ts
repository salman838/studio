export type TimeSlot = {
  id: number;
  time: string;
  available: number;
  total: number;
};

export type BookingFormData = {
  name: string;
  bgmiId: string;
  phone: string;
  terms: boolean;
};

export type ConfirmationDetails = {
  name: string;
  time: string;
  transactionId: string;
};
