// public/js/main.js
const hookTrainsCatalog = async () => {
  const listEl = document.getElementById("trains-list");
  const templateEl = document.getElementById("train-card-template");
  const loadingEl = document.getElementById("trains-loading");
  const errorEl = document.getElementById("trains-error");

  if (!listEl || !templateEl) {
    return;
  }

  try {
    const response = await fetch("/api/trains");
    if (!response.ok) {
      throw new Error(`Failed to load trains (${response.status})`);
    }
    const payload = await response.json();
    const trains = payload.trains || payload || [];
    const fragment = document.createDocumentFragment();

    trains.forEach((train) => {
      const card = templateEl.content.cloneNode(true);
      const imageEl = card.querySelector('[data-field="image"]');
      imageEl.src = train.imageUrl;
      imageEl.alt = train.imageAlt || `${train.name} train`;
      card.querySelector('[data-field="name"]').textContent = train.name;
      card.querySelector('[data-field="operator"]').textContent = train.operator;
      card.querySelector('[data-field="type"]').textContent = train.type;
      card.querySelector('[data-field="speed"]').textContent = `${train.maxSpeedKmh} km/h`;
      card.querySelector('[data-field="seats"]').textContent = `${train.capacity} seats`;
      card.querySelector('[data-field="power"]').textContent = train.powerSource;
      card.querySelector('[data-field="description"]').textContent = train.description;
      card.querySelector('[data-field="best-for"]').textContent = train.bestFor;
      fragment.appendChild(card);
    });

    listEl.replaceChildren(fragment);
    if (loadingEl) {
      loadingEl.hidden = true;
    }
  } catch (error) {
    if (loadingEl) {
      loadingEl.hidden = true;
    }
    if (errorEl) {
      errorEl.hidden = false;
      errorEl.textContent = "Unable to load trains right now. Please try again in a moment.";
    }
  }
};

const hookTripsCatalog = async () => {
  const listEl = document.getElementById("trips-list");
  const templateEl = document.getElementById("trip-card-template");
  const loadingEl = document.getElementById("trips-loading");
  const errorEl = document.getElementById("trips-error");
  const regionSelect = document.getElementById("region-filter");
  const seasonSelect = document.getElementById("season-filter");

  if (!listEl || !templateEl) {
    return;
  }

  let allTrips = [];

  const capitalize = (value) => {
    if (!value) {
      return "";
    }
    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const renderTrips = (tripsToRender) => {
    const fragment = document.createDocumentFragment();
    tripsToRender.forEach((trip) => {
      const card = templateEl.content.cloneNode(true);
      const cardEl = card.querySelector(".route-card");
      if (cardEl) {
        cardEl.classList.add(trip.region);
      }
      card.querySelector('[data-field="name"]').textContent = trip.name;
      card.querySelector('[data-field="region"]').textContent = trip.region;
      card.querySelector('[data-field="startStation"]').textContent = trip.startStation;
      card.querySelector('[data-field="endStation"]').textContent = trip.endStation;
      card.querySelector('[data-field="duration"]').textContent = trip.duration;
      card.querySelector('[data-field="distance"]').textContent = trip.distance;

      const badge = card.querySelector('[data-field="seasonBadge"]');
      badge.classList.add(`season-${trip.bestSeason}`);
      badge.textContent = `Best in ${trip.bestSeason}`;

      card.querySelector('[data-field="description"]').textContent = trip.description;

      const highlightsEl = card.querySelector('[data-field="highlights"]');
      (trip.highlights || []).forEach((highlight) => {
        const tag = document.createElement("span");
        tag.className = "highlight-tag";
        tag.textContent = highlight;
        highlightsEl.appendChild(tag);
      });

      const link = card.querySelector('[data-field="detailsLink"]');
      link.href = `/trips/${trip.id}`;
      fragment.appendChild(card);
    });
    listEl.replaceChildren(fragment);
  };

  const applyFilters = () => {
    const region = regionSelect ? regionSelect.value : "all";
    const season = seasonSelect ? seasonSelect.value : "all";
    const filtered = allTrips.filter((trip) => {
      const regionMatch = region === "all" || trip.region === region;
      const seasonMatch = season === "all" || trip.bestSeason === season;
      return regionMatch && seasonMatch;
    });
    renderTrips(filtered);
  };

  const fillFilter = (selectEl, values) => {
    if (!selectEl) {
      return;
    }
    const unique = [...new Set(values)].sort();
    unique.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = capitalize(value);
      selectEl.appendChild(option);
    });
  };

  try {
    const response = await fetch("/api/trips");
    if (!response.ok) {
      throw new Error(`Failed to load trips (${response.status})`);
    }
    allTrips = await response.json();
    fillFilter(regionSelect, allTrips.map((trip) => trip.region));
    fillFilter(seasonSelect, allTrips.map((trip) => trip.bestSeason));

    if (regionSelect) {
      regionSelect.addEventListener("change", applyFilters);
    }
    if (seasonSelect) {
      seasonSelect.addEventListener("change", applyFilters);
    }

    renderTrips(allTrips);
    if (loadingEl) {
      loadingEl.hidden = true;
    }
  } catch (error) {
    if (loadingEl) {
      loadingEl.hidden = true;
    }
    if (errorEl) {
      errorEl.hidden = false;
      errorEl.textContent = "Unable to load trips right now. Please try again in a moment.";
    }
  }
};

const hookSchedulesCatalog = async () => {
  const listEl = document.getElementById("schedules-list");
  const templateEl = document.getElementById("schedule-card-template");
  const loadingEl = document.getElementById("schedules-loading");
  const errorEl = document.getElementById("schedules-error");
  const emptyEl = document.getElementById("schedules-empty");
  const monthSelect = document.getElementById("month-filter");

  if (!listEl || !templateEl || !monthSelect) {
    return;
  }

  const tripId = monthSelect.dataset.tripId;

  const renderSchedules = (schedules) => {
    const fragment = document.createDocumentFragment();
    schedules.forEach((schedule) => {
      const card = templateEl.content.cloneNode(true);
      card.querySelector('[data-field="departure"]').textContent = schedule.departureTime;
      card.querySelector('[data-field="arrival"]').textContent = schedule.arrivalTime;

      const daysEl = card.querySelector('[data-field="days"]');
      (schedule.daysOfWeek || []).forEach((day) => {
        const badge = document.createElement("span");
        badge.className = "day-badge";
        badge.textContent = day.substring(0, 3);
        daysEl.appendChild(badge);
      });

      const link = card.querySelector('[data-field="bookLink"]');
      link.href = `/trips/booking/${schedule.id}`;
      fragment.appendChild(card);
    });
    listEl.replaceChildren(fragment);
    if (emptyEl) {
      emptyEl.hidden = schedules.length !== 0;
    }
  };

  const loadSchedules = async () => {
    try {
      if (loadingEl) {
        loadingEl.hidden = false;
      }
      if (errorEl) {
        errorEl.hidden = true;
      }
      const month = monthSelect.value;
      const url = month
        ? `/api/trips/${tripId}/schedules?month=${month}`
        : `/api/trips/${tripId}/schedules`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to load schedules (${response.status})`);
      }
      const schedules = await response.json();
      renderSchedules(schedules);
    } catch (error) {
      if (errorEl) {
        errorEl.hidden = false;
        errorEl.textContent = "Unable to load schedules right now. Please try again in a moment.";
      }
    } finally {
      if (loadingEl) {
        loadingEl.hidden = true;
      }
    }
  };

  monthSelect.addEventListener("change", loadSchedules);
  await loadSchedules();
};

const hookBookingsAdmin = async () => {
  const listEl = document.getElementById("bookings-list");
  const templateEl = document.getElementById("booking-card-template");
  const loadingEl = document.getElementById("bookings-loading");
  const errorEl = document.getElementById("bookings-error");
  const emptyEl = document.getElementById("bookings-empty");

  if (!listEl || !templateEl) {
    return;
  }

  try {
    const response = await fetch("/api/bookings");
    if (!response.ok) {
      throw new Error(`Failed to load bookings (${response.status})`);
    }
    const bookings = await response.json();
    const fragment = document.createDocumentFragment();

    bookings.forEach((booking) => {
      const card = templateEl.content.cloneNode(true);
      card.querySelector('[data-field="id"]').textContent = booking.id;
      card.querySelector('[data-field="createdAt"]').textContent = new Date(booking.createdAt).toLocaleDateString();
      card.querySelector('[data-field="tripId"]').textContent = booking.tripId;
      card.querySelector('[data-field="scheduleId"]').textContent = booking.scheduleId;
      card.querySelector('[data-field="ticketClass"]').textContent = booking.ticketClass;
      card.querySelector('[data-field="selectedDay"]').textContent = booking.selectedDay;
      card.querySelector('[data-field="passengerCount"]').textContent = booking.passengers.length;
      card.querySelector('[data-field="passengerNames"]').textContent = booking.passengers.map((p) => `${p.firstName} ${p.lastName}`).join(", ");
      fragment.appendChild(card);
    });

    listEl.replaceChildren(fragment);
    if (loadingEl) {
      loadingEl.hidden = true;
    }
    if (emptyEl) {
      emptyEl.hidden = bookings.length !== 0;
    }
  } catch (error) {
    if (loadingEl) {
      loadingEl.hidden = true;
    }
    if (errorEl) {
      errorEl.hidden = false;
      errorEl.textContent = "Unable to load bookings right now. Please try again in a moment.";
    }
  }
};

const hookTicketClasses = async () => {
  const listEl = document.getElementById("ticket-classes-list");
  const templateEl = document.getElementById("ticket-class-card-template");
  const loadingEl = document.getElementById("ticket-classes-loading");
  const errorEl = document.getElementById("ticket-classes-error");
  const emptyEl = document.getElementById("ticket-classes-empty");

  if (!listEl || !templateEl) {
    return;
  }

  try {
    const response = await fetch("/api/ticket-classes");
    if (!response.ok) {
      throw new Error(`Failed to load ticket classes (${response.status})`);
    }
    const ticketClasses = await response.json();
    const fragment = document.createDocumentFragment();

    ticketClasses.forEach((ticketClass) => {
      const card = templateEl.content.cloneNode(true);
      card.querySelector('[data-field="name"]').textContent = ticketClass.name;
      card.querySelector('[data-field="class"]').textContent = ticketClass.class;
      card.querySelector('[data-field="description"]').textContent = ticketClass.description;
      card.querySelector('[data-field="pricePerKm"]').textContent = ticketClass.pricePerKm;

      const amenitiesEl = card.querySelector('[data-field="amenities"]');
      ticketClass.amenities.forEach((amenity) => {
        const li = document.createElement("li");
        li.textContent = amenity;
        amenitiesEl.appendChild(li);
      });

      fragment.appendChild(card);
    });

    listEl.replaceChildren(fragment);
    if (loadingEl) {
      loadingEl.hidden = true;
    }
    if (emptyEl) {
      emptyEl.hidden = ticketClasses.length !== 0;
    }
  } catch (error) {
    if (loadingEl) {
      loadingEl.hidden = true;
    }
    if (errorEl) {
      errorEl.hidden = false;
      errorEl.textContent = "Unable to load ticket classes right now. Please try again in a moment.";
    }
  }
};

const hookStations = async () => {
  const listEl = document.getElementById("stations-list");
  const templateEl = document.getElementById("station-card-template");
  const loadingEl = document.getElementById("stations-loading");
  const errorEl = document.getElementById("stations-error");
  const emptyEl = document.getElementById("stations-empty");
  const regionSelect = document.getElementById("stations-region-filter");

  if (!listEl || !templateEl) {
    return;
  }

  const renderStations = (stations) => {
    const fragment = document.createDocumentFragment();
    stations.forEach((station) => {
      const card = templateEl.content.cloneNode(true);
      card.querySelector('[data-field="name"]').textContent = station.name;
      card.querySelector('[data-field="prefecture"]').textContent = station.prefecture;
      card.querySelector('[data-field="region"]').textContent = station.region;
      card.querySelector('[data-field="description"]').textContent = station.description;

      const facilitiesEl = card.querySelector('[data-field="facilities"]');
      station.facilities.forEach((facility) => {
        const li = document.createElement("li");
        li.textContent = facility;
        facilitiesEl.appendChild(li);
      });

      fragment.appendChild(card);
    });
    listEl.replaceChildren(fragment);
    if (emptyEl) {
      emptyEl.hidden = stations.length !== 0;
    }
  };

  const loadStations = async () => {
    try {
      if (loadingEl) {
        loadingEl.hidden = false;
      }
      if (errorEl) {
        errorEl.hidden = true;
      }
      const region = regionSelect ? regionSelect.value : "";
      const url = region
        ? `/api/stations?region=${region}`
        : "/api/stations";
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to load stations (${response.status})`);
      }
      const stations = await response.json();
      renderStations(stations);
    } catch (error) {
      if (errorEl) {
        errorEl.hidden = false;
        errorEl.textContent = "Unable to load stations right now. Please try again in a moment.";
      }
    } finally {
      if (loadingEl) {
        loadingEl.hidden = true;
      }
    }
  };

  if (regionSelect) {
    regionSelect.addEventListener("change", loadStations);
  }
  await loadStations();
};

document.addEventListener("DOMContentLoaded", () => {
  hookTrainsCatalog();
  hookTripsCatalog();
  hookSchedulesCatalog();
  hookBookingsAdmin();
  hookTicketClasses();
  hookStations();
});