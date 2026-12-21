import { Router } from "express";
import { homePage, aboutPage, testErrorPage } from "./index.js";
import { listTripsPage, tripDetailsPage } from "../controllers/trips.js";
import { bookingPage, processBookingRequest, bookingConfirmationPage, bookingsAdminPage } from "../controllers/bookings.js";
import { ticketClassesPage } from "../controllers/ticket-classes.js";
import { stationsPage } from "../controllers/stations.js";

const router = Router();

router.get("/", homePage);
router.get("/about", aboutPage);

router.get("/trains", (req, res) => {
  return res.render("trains", { title: "Trains" });
});

router.get("/ticket-classes", ticketClassesPage);
router.get("/stations", stationsPage);

router.get("/trips", listTripsPage);
router.get("/trips/:tripId", tripDetailsPage);

// Booking EJS + form routes
router.get("/trips/booking/:scheduleId", bookingPage);
router.post("/trips/book", processBookingRequest);
router.get("/trips/confirmation/:bookingId", bookingConfirmationPage);

// Bookings admin page
router.get("/bookings-admin", bookingsAdminPage);

router.get("/500", testErrorPage);

export default router;