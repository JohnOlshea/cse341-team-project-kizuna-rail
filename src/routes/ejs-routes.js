import { Router } from "express";
import { homePage, aboutPage, testErrorPage } from "./index.js";
import { listTripsPage, tripDetailsPage } from "../controllers/trips.js";

const router = Router();

router.get("/", homePage);
router.get("/about", aboutPage);

// Trains page stays EJS shell, hydrated by /api/trains in main.js
router.get("/trains", (req, res) => {
  return res.render("trains", { title: "Trains" });
});

// Trips EJS pages
router.get("/trips", listTripsPage);
router.get("/trips/:tripId", tripDetailsPage);

// Test 500 error page
router.get("/500", testErrorPage);

export default router;