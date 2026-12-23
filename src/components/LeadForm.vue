<script setup lang="ts">
import { nextTick, ref } from "vue";
import { leadCopy, site } from "@/data";
import { lang, t } from "@/i18n";
import { goal } from "@/lib/analytics";
import { leadUrl } from "@/lib/lead/endpoint";
import { LIMITS, type LeadField } from "@/lib/lead/lead";
import { sendLead } from "@/lib/lead/send";
import { useLeadForm } from "@/lib/lead/useLeadForm";
import type { StyleId } from "@/lib/styles";

/**
 * Request to work together, the same in every version of the site.
 * A version dresses it with classes and the --lead-* properties below.
 */
const props = defineProps<{ current: StyleId; titleClass?: string; buttonClass?: string }>();

const { fields, trap, problems, status, submit } = useLeadForm({
  context: () => ({ lang: lang.value, style: props.current }),
  send: (lead) => sendLead(leadUrl, lead),
  onSent: () => goal("lead", { style: props.current }),
});

const inputs: { field: LeadField; tag: "input" | "textarea"; autocomplete: string }[] = [
  { field: "name", tag: "input", autocomplete: "name" },
  { field: "contact", tag: "input", autocomplete: "email" },
  { field: "message", tag: "textarea", autocomplete: "off" },
];

function problemText(field: LeadField) {
  const problem = problems.value[field];
  if (problem === "missing") return t(leadCopy.missing[field]);
  if (problem === "unreachable") return t(leadCopy.unreachable);
  return problem && `${t(leadCopy.tooLong)} ${LIMITS[field]}`;
}

const form = ref<HTMLFormElement>();
const sent = ref<HTMLElement>();

async function onSubmit() {
  await submit();
  await nextTick();
  if (status.value === "sent") sent.value?.focus();
  else form.value?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
}
</script>

<template>
  <section v-if="leadUrl" id="lead" class="lead" aria-labelledby="lead-title">
    <div>
      <h3 id="lead-title" class="lead__title" :class="titleClass">{{ t(leadCopy.title) }}</h3>
      <p class="lead__privacy">{{ t(leadCopy.privacy) }}</p>
    </div>

    <p v-if="status === 'sent'" ref="sent" class="lead__sent" tabindex="-1">{{ t(leadCopy.sent) }}</p>
    <form v-else ref="form" class="lead__form" novalidate @submit.prevent="onSubmit">
      <div v-for="i in inputs" :key="i.field" class="lead__field" :class="`lead__field--${i.field}`">
        <label :for="`lead-${i.field}`">{{ t(leadCopy.labels[i.field]) }}</label>
        <!-- ym-disable-keys: Metrica must not record what people type here -->
        <component
          :is="i.tag"
          :id="`lead-${i.field}`"
          class="lead__input ym-disable-keys"
          :name="i.field"
          :autocomplete="i.autocomplete"
          :autocapitalize="i.field === 'contact' ? 'none' : undefined"
          :spellcheck="i.field === 'message'"
          required
          :aria-invalid="problems[i.field] ? 'true' : undefined"
          :aria-describedby="problems[i.field] ? `lead-${i.field}-problem` : undefined"
          :value="fields[i.field]"
          @input="fields[i.field] = ($event.target as HTMLInputElement).value"
        />
        <p v-if="problems[i.field]" :id="`lead-${i.field}-problem`" class="lead__problem">{{ problemText(i.field) }}</p>
      </div>

      <div class="lead__trap" aria-hidden="true">
        <input v-model="trap" name="extra" tabindex="-1" autocomplete="off" />
      </div>

      <div class="lead__end">
        <button type="submit" class="lead__send" :class="buttonClass" :aria-disabled="status === 'sending'">
          {{ t(status === "sending" ? leadCopy.sending : leadCopy.send) }}
        </button>
        <p class="lead__status" role="status">
          <template v-if="status === 'failed' || status === 'too-often'">
            {{ t(status === "failed" ? leadCopy.failed : leadCopy.tooOften) }}
            <a :href="site.telegramUrl" target="_blank" rel="noopener noreferrer">{{ t(leadCopy.orTelegram) }}</a>.
          </template>
        </p>
      </div>
    </form>
  </section>
</template>

<style scoped>
/* The message field grows with its text and must not push the layout wider. */
.lead,
.lead > * {
  min-width: 0;
}
.lead__privacy {
  max-width: 38ch;
  margin-top: 16px;
  color: var(--lead-muted, inherit);
}
.lead__form {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}
.lead__field {
  flex: 1 1 240px;
  min-width: 0;
}
.lead__field--message {
  flex-basis: 100%;
}
.lead__field label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
}
.lead__input {
  display: block;
  width: 100%;
  min-height: 56px;
  padding: 12px 16px;
  border: 2px solid var(--lead-line, currentColor);
  border-radius: var(--lead-radius, 0);
  background: var(--lead-paper, #fff);
  color: var(--lead-ink, inherit);
  /* Not below 16px: Safari on a phone zooms into smaller fields. */
  font: inherit;
  line-height: 1.5;
}
textarea.lead__input {
  min-height: 152px;
  max-height: 60vh;
  resize: vertical;
  field-sizing: content;
}
.lead__input[aria-invalid="true"] {
  border-color: var(--lead-problem, currentColor);
}
.lead__problem {
  margin-top: 8px;
  color: var(--lead-problem, inherit);
  font-weight: 600;
}
.lead__trap {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.lead__end {
  display: flex;
  flex: 1 1 100%;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 24px;
}
.lead__send {
  /* The word changes while sending, the button does not. */
  min-width: 13em;
  border: 0;
  cursor: pointer;
}
.lead__send[aria-disabled="true"] {
  opacity: 0.6;
  cursor: progress;
}
.lead__status {
  flex: 1 1 20ch;
  max-width: 52ch;
}
.lead__status:empty {
  display: none;
}
.lead__sent {
  align-self: start;
  max-width: 28ch;
  /* Focused only so that a screen reader says it, there is nothing to press. */
  outline: none;
}
</style>
