/** A form was sent. Heard by the tracking component, which exists only when a Google tag is set. */
export const LEAD_EVENT = "ib:lead";

export function trackLead(form: "quote" | "contact" | "home") {
  window.dispatchEvent(new CustomEvent(LEAD_EVENT, { detail: form }));
}
