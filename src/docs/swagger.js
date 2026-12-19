// src/docs/swagger.js
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Kizuna Rail API",
      version: "1.0.0",
      description: "API for Kizuna Rail trips, trains, schedules, bookings, ticket classes and stations.",
    },
    servers: [{ url: "http://127.0.0.1:3000" }],
  },
  apis: ["./src/routes/api-routes.js"],
};

const specs = swaggerJsdoc(options);

export { specs, swaggerUi };