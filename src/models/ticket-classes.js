import TicketClass from "./schemas/ticket-classes.js";

export async function getAllTicketClasses() {
  return TicketClass.find({}).lean();
}

export async function getTicketClassByClass(className) {
  return TicketClass.findOne({ class: className }).lean();
}