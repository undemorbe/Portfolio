import { reactive, ref, watch } from "vue";
import { LIMITS, parseLead, type Lead, type LeadField, type LeadProblems } from "./lead.ts";
import type { SendResult } from "./send.ts";

export type LeadStatus = "idle" | "sending" | "sent" | "too-often" | "failed";

type Options = {
  /** Read at the moment of sending: the visitor may switch the language while writing. */
  context: () => Pick<Lead, "lang" | "style">;
  send: (lead: Lead & { trap: string }) => Promise<SendResult>;
  onSent?: () => void;
};

/** State of the request form, without markup and without the network. */
export function useLeadForm({ context, send, onSent }: Options) {
  const fields = reactive<Record<LeadField, string>>({ name: "", contact: "", message: "" });
  /** Hidden from people; only bots fill it in. */
  const trap = ref("");
  const problems = ref<LeadProblems>({});
  const status = ref<LeadStatus>("idle");

  for (const field of Object.keys(LIMITS) as LeadField[]) {
    watch(
      () => fields[field],
      () => {
        const { [field]: _fixed, ...rest } = problems.value;
        problems.value = rest;
      },
      // Right away: a later run could wipe what submit() has just found.
      { flush: "sync" }
    );
  }

  async function submit() {
    if (status.value === "sending") return;
    const parsed = parseLead({ ...fields, ...context() });
    problems.value = parsed.ok ? {} : parsed.problems;
    if (!parsed.ok) {
      status.value = "idle";
      return;
    }

    status.value = "sending";
    const result = await send({ ...parsed.lead, trap: trap.value });
    if (result.ok) {
      status.value = "sent";
      onSent?.();
    } else if (result.reason === "invalid") {
      problems.value = result.problems;
      status.value = "idle";
    } else {
      status.value = result.reason;
    }
  }

  return { fields, trap, problems, status, submit };
}
