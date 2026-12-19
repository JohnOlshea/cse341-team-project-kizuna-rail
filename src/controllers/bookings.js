import { generateConfirmationCode } from "../includes/helpers.js";
import { createBooking as createBookingModel, getAllBookings as findAllBookings, getBookingById as findBookingById } from "../models/bookings.js";
import { getSchedulesByTripId } from "../models/schedules.js";
import { getTripById } from "../models/trips.js";
import { getDb } from "../db/connect.js";

// ---- API controller ----

export async function getAllBookings(req, res) {
  try {
    const bookings = await findAllBookings();
    return res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return res.status(500).json({
      error: "Failed to fetch bookings",
    });
  }
}

// ---- EJS controllers ----

export async function bookingPage(req, res, next) {
  try {
    const { scheduleId } = req.params;

    // Schedules model returns all schedules for a trip, so find the one schedule by id.
    // Prompt 4 will replace the ticketClasses query below with a ticket-classes model.
    const scheduleIdNumber = Number(scheduleId);
    const db = getDb();
    const schedule = await db.collection("schedules").findOne({ id: scheduleIdNumber });

    if (!schedule) {
      const err = new Error("Page Not Found");
      err.status = 404;
      return next(err);
    }

    const trip = await getTripById(schedule.tripId);
    const ticketClasses = await db.collection("ticketClasses").find({}).toArray();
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
    };

    // Form posts passengers as object when only 1 passenger in some parsers, normalize to array.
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

    return res.render("trips/confirm", {
      title: "Trip Confirmation",
      booking,
    });
  } catch (error) {
    return next(error);
  }
}

export function bookingsAdminPage(req, res) {
  return res.render("bookings", {
    title: "Bookings Admin",
  });
}