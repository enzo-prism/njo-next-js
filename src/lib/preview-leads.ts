import { isPreviewSite } from "@/config/site";

export const PREVIEW_FORM_NOTICE = "Preview site: this form isn't sent.";

export function canSendOutboundLeads(): boolean {
  return !isPreviewSite;
}

/** Use in any server route or future mailer before sending a lead or email. */
export function assertOutboundLeadsAllowed(): void {
  if (!canSendOutboundLeads()) {
    throw new Error("Preview site: outbound leads and emails are disabled.");
  }
}

export async function postFormspreeEndpoint(
  endpoint: string,
  payload: FormData,
): Promise<"sent" | "preview"> {
  if (!canSendOutboundLeads()) {
    return "preview";
  }

  assertOutboundLeadsAllowed();

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Accept: "application/json",
    },
    body: payload,
  });

  if (!res.ok) {
    throw new Error(`Failed with status ${res.status}`);
  }

  return "sent";
}
