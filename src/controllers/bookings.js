import { generateConfirmationCode } from "../includes/helpers.js";
import { createBooking as createBookingModel, getAllBookings as findAllBookings, getBookingsByUserId as findBookingsByUserId, getBookingById as findBookingById } from "../models/bookings.js";
import { getTripById } from "../models/trips.js";
import { getScheduleById } from "../models/schedules.js";
import { getAllTicketClasses } from "../models/ticket-classes.js";

// ---- API controllers ----

export async function getAllBookings(req, res) {
  try {
    if (req.user.role === "admin") {
      const bookings = await findAllBookings();
      return res.status(200).json(bookings);
    }
    const bookings = await findBookingsByUserId(req.user.id);
    return res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return res.status(500).json({
      error: "Failed to fetch bookings",
    });
  }
}

export async function getBookingById(req, res) {
  try {
    const booking = await findBookingById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    const isOwner = booking.userId && booking.userId.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" });
    }
    return res.status(200).json(booking);
  } catch (error) {
    console.error("Error fetching booking:", error);
    return res.status(500).json({
      error: "Failed to fetch booking",
    });
  }
}

// ---- EJS controllers ----

export async function bookingPage(req, res, next) {
  try {
    const { scheduleId } = req.params;
    const scheduleIdNumber = Number(scheduleId);
    const schedule = await getScheduleById(scheduleIdNumber);
    if (!schedule) {
      const err = new Error("Page Not Found");
      err.status = 404;
      return next(err);
    }
    const trip = await getTripById(schedule.tripId);
    const ticketClasses = await getAllTicketClasses();
    const ticketOptions = ticketClasses.map((ticketClass) => ({
      class: ticketClass.class,
      name: ticketClass.name,
      price: trip.distance * ticketClass.pricePerKm,
      amenities: ticketClass.amenities,
      description: ticketClass.description,
    }));
    return res.render("trips/book", {
      title: "Book Trip",
      schedule,
      ticketOptions,
    });
  } catch (error) {
    return next(error);
  }
}

export async function processBookingRequest(req, res, next) {
  try {
    const booking = {
      id: generateConfirmationCode(),
      createdAt: new Date(),
      ...req.body,
      userId: req.user.id,
    };
    if (booking.passengers && !Array.isArray(booking.passengers)) {
      booking.passengers = Object.values(booking.passengers);
    }
    await createBookingModel(booking);
    return res.redirect(`/trips/confirmation/${booking.id}`);
  } catch (error) {
    return next(error);
  }
}

export async function bookingConfirmationPage(req, res, next) {
  try {
    const { bookingId } = req.params;
    const booking = await findBookingById(bookingId);
    if (!booking) {
      const err = new Error("Page Not Found");
      err.status = 404;
      return next(err);
    }
    const isOwner = booking.userId && booking.userId.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).render("errors/403", { title: "Forbidden" });
    }
    return res.render("trips/confirm", {
      title: "Trip Confirmation",
      booking,
    });
  } catch (error) {
    return next(error);
  }
}

export async function myBookingsPage(req, res, next) {
  try {
    const bookings = await findBookingsByUserId(req.user.id);
    return res.render("my-bookings", { title: "My Bookings", bookings });
  } catch (error) {
    return next(error);
  }
}

export function bookingsAdminPage(req, res) {
  return res.render("bookings", {
    title: "Bookings Admin",
  });
}