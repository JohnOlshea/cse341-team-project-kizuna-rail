import Schedule from "./schemas/schedules.js";
import Trip from "./schemas/trips.js";

export async function getSchedulesByTripId(tripId, month) {
  // If a month is given, check if the trip runs in that month.
  // Schedules themselves have no month field in the seed data.
  if (month !== undefined && month !== null) {
    const trip = await Trip.findOne({ id: tripId }).lean();
    if (!trip) {
      return [];
    }
    if (!trip.operatingMonths.includes(month)) {
      return [];
    }
  }

  return Schedule.find({ tripId }).lean();
}

export async function getScheduleById(id) {
  return Schedule.findOne({ id }).lean();
}