import type { Dictionary } from "./types";

export const en: Dictionary = {
  nav: {
    home: "Home",
    units: "Our gîtes",
    gallery: "Photos",
    pricing: "Pricing",
    location: "Location",
    reviews: "Reviews",
    contact: "Contact",
    book: "Book",
    beach: "The beach",
    language: "Language",
    menu: "Menu",
    close: "Close",
  },
  hero: {
    title: "Right on the island's most beautiful beach",
    place: "Sainte-Anne, Guadeloupe",
    subtitle:
      "Seaside holiday rentals right on the town beach of Sainte-Anne, Guadeloupe",
  },
  home: {
    manifesto: 
      "Your apartment is right on the beach in Sainte-Anne, so you can swim at any hour.",
    beachPhotoAlt: "Bedroom opening onto the balcony, the palm trees and the sea",
    hostTitle: "Staying with Marie-Claude",
    hostPhotoAlt: "Red tropical flower",
    hostText:
      "You are welcomed here by the family, not a front desk. Got a question before you book? Marie-Claude answers it herself.",
    hostUnits:
      "3 apartments, a garden studio and two one-bedroom flats with a sea view, where you can have your meals on your private terrace. Ideal for couples, families and friends, or book the whole place (up to 10 guests).",
    sunriseTitle: "Swim at sunrise, in perfect peace",
    sunrisePhotoAlt: "Sunrise over the lagoon, palm trees at the water's edge",
    lagoonTitle: "By the lagoon",
    lagoonBeach:
      "Fine white sand, turquoise water sheltered by the coral reef, leaning palm trees, small coves.",
    lagoonBeachAlt: "The beach of Sainte-Anne under the palm trees",
    lagoonFood: "Spiny lobster, accras, colombo, bokits, coconut sorbet.",
    lagoonFoodAlt: "Seen from the sand: a lobster restaurant and the house at the end of the path",
    nightIntro:
      "After a lazy day or a day exploring the island, come home to exceptional sunsets over the ridges of Basse-Terre, Marie-Galante and the Saintes islands.",
    nightTitle: "Then let the tree frogs sing you to sleep once night has fallen",
    reviewsCta: "Read all the reviews",
    introText:
      "Three fully-equipped apartments right on the beach in Sainte-Anne, steps from shops, restaurants, the market and the town centre.",
    unitsTitle: "Three gîtes, one beach",
    creoleFlourish: "Tout moun byenvini — everyone is welcome.",
    reviewsTitle: "What our guests say",
  },
  distances: {
    title: "From your door",
    photoAlt: "Shoes left at the water's edge, two swimmers and Basse-Terre on the horizon",
    walk: "on foot",
    drive: "by car",
  },
  map: {
    hint: "Choose a place: the map follows the road from the house.",
    home: "Your gîte",
    atTheDoor: "at your door",
    byRoad: "{km} km by road",
    back: "Back to the whole island",
    stillAlt: "Guadeloupe seen from above, in relief, with the roads leaving Sainte-Anne",
    credit: "Imagery: modified Copernicus Sentinel data, 2024 to 2026. Roads: © OpenStreetMap contributors. Relief: Terrain Tiles.",
    places: {
      malendure: { name: "Malendure", text: "The turtles of Malendure." },
      ecrevisses: { name: "Cascade aux Écrevisses", text: "A picnic at the Cascade aux Écrevisses." },
      soufriere: { name: "La Soufrière", text: "The Soufrière volcano." },
      bains_jaunes: { name: "The hot springs", text: "The hot springs near Saint-Claude." },
    },
  },
  units: {
    capacity: "guests",
    surface: "m²",
    from: "From",
    yes: "Yes",
    surfaceLabel: "Size",
    guestsLabel: "Sleeps",
    terraceLabel: "Terrace",
    locationLabel: "Position",
    featuresTitle: "The details",
    otherUnits: "Our other gîtes",
    seaView: "Sea view",
    noSeaView: "Garden view",
    wheelchair: "Wheelchair accessible",
    amenitiesTitle: "Amenities",
    sleepingTitle: "Sleeping arrangements",
    outdoorTitle: "Outdoor space",
    registration: "Registration no.",
    backToUnits: "Back to all gîtes",
    viewPricing: "See pricing",
  },
  pricing: {
    title: "Pricing & conditions",
    subtitle: "Weekly rentals only",
    unit: "Accommodation",
    capacity: "Capacity",
    perWeek: "per week",
    perWeekShort: "/ week",
    discountsTitle: "Long-stay discounts",
    discount: (weeks: number, percent: number) =>
      `${weeks} weeks or more: -${percent}%`,
    minStay: "Minimum stay: 3 nights (€15 surcharge below that)",
    deposit: "50% deposit on booking, balance on arrival",
    cleaningFee: "End-of-stay cleaning fee",
    touristTax: "Tourist tax (per adult, per night)",
    includedTitle: "Included in your stay",
  },
  location: {
    title: "Location",
    photoAlt: "A palm tree by the lagoon, Basse-Terre on the horizon",
    haven:
      "A haven of peace where the rhythm of the waves, the gentle trade winds and the magic of the sunsets over Basse-Terre make every day unforgettable.",
    families:
      "Ideal for families and children, this beach is a true paradise for swimming, water sports and relaxing.",
    text1:
      "The residence sits right on the town beach of Sainte-Anne — white sand, a few steps from your terrace.",
    text2:
      "Traditional restaurants line the beach, with shops, the market, a craft village and sports activities all within walking distance.",
    text3:
      "Sainte-Anne is a seaside town at the heart of Grande-Terre, known for its fine sand beaches and turquoise waters — an ideal base to explore the whole island.",
  },
  reviews: {
    title: "Guest reviews",
    translated: "translated from French",
  },
  contact: {
    title: "Get in touch",
    messageStart: "A question about a gîte or your dates? Call Marie-Claude on",
    messageMiddle: "or",
    messageEmail: "write to us",
    subtitle: "You can also fill in this form, we reply as soon as possible.",
    giteLabel: "Which gîte?",
    giteAny: "Not decided yet",
    openMap: "Open in Maps",
    nameLabel: "Full name",
    emailLabel: "Email",
    phoneLabel: "Phone (optional)",
    datesLabel: "Preferred dates (optional)",
    guestsLabel: "Number of guests",
    messageLabel: "Message",
    submit: "Send request",
    submitting: "Sending…",
    success: "Thank you! Your message has been sent, we'll get back to you shortly.",
    error: "Something went wrong. Please try again or call us directly.",
    directTitle: "Direct contact details",
  },
  footer: {
    rights: "All rights reserved.",
    legalNotice: "Legal notice",
  },
  gallery: {
    close: "Close",
  },
  legal: {
    title: "Legal notice",
  },
};
