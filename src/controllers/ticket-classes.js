import { getAllTicketClasses as findAllTicketClasses } from "../models/ticket-classes.js";

// ---- API controller ----

export async function getAllTicketClasses(req, res) {
  try {
    const ticketClasses = await findAllTicketClasses();
    return res.status(200).json(ticketClasses);
  } catch (error) {
    console.error("Error fetching ticket classes:", error);
    return res.status(500).json({
      error: "Failed to fetch ticket classes",
    });
  }
}

// ---- EJS controller ----

export function ticketClassesPage(req, res) {
  return res.render("ticket-classes", {
    title: "Ticket Classes",
  });
}