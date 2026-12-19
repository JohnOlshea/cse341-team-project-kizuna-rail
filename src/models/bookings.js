import Booking from "./schemas/bookings.js";

export async function createBooking(bookingData) {
  return Booking.create(bookingData);
}

export async function getAllBookings() {
  return Booking.find({}).lean();
}

export async function getBookingById(id) {
  return Booking.findOne({ id }).lean();
}