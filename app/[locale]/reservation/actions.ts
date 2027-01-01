"use server";

import { reservationSchema } from "@/content/reservation-schema";
import { getUnitBySlug } from "@/content/units";
import { sendToHost } from "@/lib/email";
import { capacityOf, parseStay, quoteStay, todayInGuadeloupe } from "@/lib/stay";
import { euros, formatDay, LONG_DAY } from "@/lib/stay-format";

export interface ReservationState {
  status: "idle" | "success" | "error";
}

export async function submitReservation(_previousState: ReservationState, formData: FormData): Promise<ReservationState> {
  const text = (name: string) => formData.get(name) ?? "";
  const parsed = reservationSchema.safeParse({
    units: formData.getAll("units"),
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    message: text("message"),
    company: text("company"),
  });
  const stay = parseStay(Object.fromEntries(formData), todayInGuadeloupe());
  if (!parsed.success || !stay) return { status: "error" };
  const { units, name, email, phone, message } = parsed.data;
  if (capacityOf(units) < stay.adults + stay.children) return { status: "error" };

  // Counted again here: the host never receives a price that the browser could have changed.
  const quote = quoteStay(stay, units);
  const lines = [
    `Arrivée : ${formatDay(stay.arrival, "fr", LONG_DAY)}`,
    `Départ : ${formatDay(stay.departure, "fr", LONG_DAY)}`,
    `Nuits : ${quote.nights}`,
    `Adultes : ${stay.adults}`,
    `Enfants : ${stay.children}`,
    "",
    ...quote.units.map((unit) => `${getUnitBySlug(unit.slug)?.name} : ${euros(unit.price, "fr")}`),
    `Ménage : ${euros(quote.cleaning, "fr")}`,
    `Taxe de séjour : ${euros(quote.touristTax, "fr")}`,
    `Total estimé : ${euros(quote.total, "fr")} (acompte ${euros(quote.deposit, "fr")})`,
    "",
    `Nom : ${name}`,
    `E-mail : ${email}`,
    ...(phone ? [`Téléphone : ${phone}`] : []),
    ...(message ? ["", message] : []),
  ];

  try {
    await sendToHost({
      replyTo: email,
      subject: `Demande de réservation — ${name}, du ${stay.arrival} au ${stay.departure}`,
      text: lines.join("\n"),
    });
    return { status: "success" };
  } catch (error: unknown) {
    console.error("Reservation request failed:", error instanceof Error ? error.message : "Unknown error");
    return { status: "error" };
  }
}
