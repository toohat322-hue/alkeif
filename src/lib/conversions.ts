export type LeadEvent = "reservation_request" | "contact_request" | "private_event_inquiry";

// Never forward form values, guest details or reference numbers.
export function recordLead(name: LeadEvent) {
  window.dispatchEvent(new CustomEvent("alkeif:lead", { detail: name }));
}
