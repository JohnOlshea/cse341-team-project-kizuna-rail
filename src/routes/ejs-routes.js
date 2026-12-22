import { Router } from "express";
import { homePage, aboutPage, testErrorPage } from "./index.js";
import { listTripsPage, tripDetailsPage } from "../controllers/trips.js";
import { bookingPage, processBookingRequest, bookingConfirmationPage, bookingsAdminPage, myBookingsPage } from "../controllers/bookings.js";
import { ticketClassesPage } from "../controllers/ticket-classes.js";
import { stationsPage } from "../controllers/stations.js";
import { registerPage, loginPage, register, login, logout, dashboardPage, adminDashboardPage } from "../controllers/auth.js";
import { requirePageLogin, requirePageRole } from "../middleware/auth.js";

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

router.get("/trips/booking/:scheduleId", requirePageLogin, bookingPage);
router.post("/trips/book", requirePageLogin, processBookingRequest);
router.get("/trips/confirmation/:bookingId", requirePageLogin, bookingConfirmationPage);
router.get("/my-bookings", requirePageLogin, myBookingsPage);
router.get("/bookings-admin", bookingsAdminPage);

router.get("/register", registerPage);
router.post("/register", register);
router.get("/login", loginPage);
router.post("/login", login);
router.post("/logout", logout);

router.get("/dashboard", requirePageLogin, dashboardPage);
router.get("/admin", requirePageRole("admin"), adminDashboardPage);

router.get("/500", testErrorPage);

export default router;