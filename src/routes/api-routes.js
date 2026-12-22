import { Router } from 'express';
import { getAllTrains, getTrainById } from '../controllers/trains.js';
import { getAllTrips, getTripById } from '../controllers/trips.js';
import { getSchedulesForTrip, getSchedulesForTripAndMonth } from "../controllers/schedules.js";
import { getAllBookings, getBookingById } from "../controllers/bookings.js";
import { getAllTicketClasses } from "../controllers/ticket-classes.js";
import { getAllStations, getStationById } from "../controllers/stations.js";
import { requireApiLogin } from "../middleware/auth.js";

const router = Router();

/**
 * @swagger
 * /api/trains:
 *   get:
 *     summary: Get all trains
 *     responses:
 *       200:
 *         description: List of trains
 */
router.get('/trains', getAllTrains);

/**
 * @swagger
 * /api/trains/{id}:
 *   get:
 *     summary: Get one train by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: One train
 *       404:
 *         description: Train not found
 */
router.get('/trains/:id', getTrainById);

/**
 * @swagger
 * /api/trips:
 *   get:
 *     summary: Get all trips
 *     responses:
 *       200:
 *         description: List of trips
 *       500:
 *         description: Failed to fetch trips
 */
router.get('/trips', getAllTrips);

/**
 * @swagger
 * /api/trips/{id}:
 *   get:
 *     summary: Get one trip by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: One trip
 *       404:
 *         description: Trip not found
 *       500:
 *         description: Failed to fetch trip
 */
router.get('/trips/:id', getTripById);

/**
 * @swagger
 * /api/trips/{id}/schedules:
 *   get:
 *     summary: Get schedules for a trip, optionally filtered by month
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: month
 *         required: false
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of schedules
 *       400:
 *         description: Invalid month
 *       500:
 *         description: Failed to fetch schedules
 */
router.get("/trips/:id/schedules", (req, res) => {
  if (req.query.month !== undefined) {
    return getSchedulesForTripAndMonth(req, res);
  }
  return getSchedulesForTrip(req, res);
});

/**
 * @swagger
 * /api/bookings:
 *   get:
 *     summary: Get bookings for signed-in user, admin gets all bookings
 *     responses:
 *       200:
 *         description: List of bookings
 *       401:
 *         description: Not signed in
 *       500:
 *         description: Failed to fetch bookings
 */
router.get("/bookings", requireApiLogin, getAllBookings);

/**
 * @swagger
 * /api/bookings/{id}:
 *   get:
 *     summary: Get one booking by ID, owner or admin only
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: One booking
 *       401:
 *         description: Not signed in
 *       403:
 *         description: Not the owner of this booking
 *       404:
 *         description: Booking not found
 *       500:
 *         description: Failed to fetch booking
 */
router.get("/bookings/:id", requireApiLogin, getBookingById);

/**
 * @swagger
 * /api/ticket-classes:
 *   get:
 *     summary: Get all ticket classes
 *     responses:
 *       200:
 *         description: List of ticket classes
 *       500:
 *         description: Failed to fetch ticket classes
 */
router.get("/ticket-classes", getAllTicketClasses);

/**
 * @swagger
 * /api/stations:
 *   get:
 *     summary: Get all stations, optionally filtered by region
 *     parameters:
 *       - in: query
 *         name: region
 *         required: false
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of stations
 *       500:
 *         description: Failed to fetch stations
 */
router.get("/stations", getAllStations);

/**
 * @swagger
 * /api/stations/{stationId}:
 *   get:
 *     summary: Get one station by ID
 *     parameters:
 *       - in: path
 *         name: stationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: One station
 *       404:
 *         description: Station not found
 *       500:
 *         description: Failed to fetch station
 */
router.get("/stations/:stationId", getStationById);

export default router;