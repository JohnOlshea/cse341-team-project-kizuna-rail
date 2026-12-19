import { Router } from 'express';
import { getAllTrains, getTrainById } from '../controllers/trains.js';
import { getAllTrips, getTripById } from '../controllers/trips.js';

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

export default router;