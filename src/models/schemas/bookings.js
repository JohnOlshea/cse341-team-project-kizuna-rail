import mongoose from "mongoose";

const passengerSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    scheduleId: { type: String, required: true, trim: true },
    tripId: { type: String, required: true, trim: true },
    ticketClass: { type: String, required: true, trim: true },
    selectedDay: { type: String, required: true, trim: true },
    passengers: {
      type: [passengerSchema],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: "At least one passenger is required",
      },
    },
    createdAt: { type: Date, required: true, default: Date.now },
  },
  {
    timestamps: false,
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;