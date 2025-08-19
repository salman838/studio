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
    id: string; // Unique ID for each booking
    userId: string; // ID of the user who made the booking
    name: string;
    bgmiId: string;
    phone: string;
    teamName: string;
    date: string; // Storing as ISO string in localStorage
    time: string;
    transactionId: string;
    paymentScreenshotDataUrl?: string;
};

export type ChatMessage = {
  id: string; // Unique message ID
  bookingId: string; // Links message to a booking
  userId: string; // ID of the user who sent the message
  author: string; // Author's team name
  message: string;
  timestamp: string; // ISO string
  isSelf: boolean; // Indicates if the message was sent by the current user
  isAdmin: boolean;
};

export type UserProfile = {
    id: string;
    email: string;
    password?: string; // Should not be stored in currentUser
    name: string;
    bgmiId: string;
    phone: string;
    teamName: string;
}
