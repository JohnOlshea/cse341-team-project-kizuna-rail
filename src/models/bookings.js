import Booking from "./schemas/bookings.js";

export async function createBooking(bookingData) {
  return Booking.create(bookingData);
}

export async function getAllBookings() {
  return Booking.find({}).lean();
}

export async function getBookingsByUserId(userId) {
  return Booking.find({ userId }).lean();
}

export async function getBookingById(id) {
  return Booking.findOne({ id }).lean();
}

export async function getBookingByIdForUser(id, userId) {
  return Booking.findOne({ id, userId }).lean();
}