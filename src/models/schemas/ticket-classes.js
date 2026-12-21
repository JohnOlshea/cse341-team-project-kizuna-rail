import mongoose from "mongoose";

const ticketClassSchema = new mongoose.Schema(
  {
    class: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    pricePerKm: { type: Number, required: true, min: 0 },
    amenities: { type: [String], required: true, default: [] },
    description: { type: String, required: true, trim: true },
  },
  {
    timestamps: false,
    // IMPORTANT: keep the existing collection name.
    // Without this, Mongoose would create "ticketclasses" and your seed / old data would be orphaned.
    collection: "ticketClasses",
  }
);

const TicketClass = mongoose.model("TicketClass", ticketClassSchema);

export default TicketClass;