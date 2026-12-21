import {
  getAllStations as findAllStations,
  getStationById as findStationById,
  getStationsByRegion as findStationsByRegion,
} from "../models/stations.js";

// ---- API controllers ----

export async function getAllStations(req, res) {
  try {
    const { region } = req.query;
    const stations = region
      ? await findStationsByRegion(region)
      : await findAllStations();
    return res.status(200).json(stations);
  } catch (error) {
    console.error("Error fetching stations:", error);
    return res.status(500).json({
      error: "Failed to fetch stations",
    });
  }
}

export async function getStationById(req, res) {
  try {
    const { stationId } = req.params;
    const station = await findStationById(stationId);

    if (!station) {
      return res.status(404).json({ error: "Station not found" });
    }

    return res.status(200).json(station);
  } catch (error) {
    console.error("Error fetching station:", error);
    return res.status(500).json({
      error: "Failed to fetch station",
    });
  }
}

// ---- EJS controller ----

export function stationsPage(req, res) {
  return res.render("stations", {
    title: "Stations",
  });
}