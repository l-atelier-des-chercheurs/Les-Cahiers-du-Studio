<template>
  <!-- a repère, from the + button: its time is the time of the click, which
  can be changed; a label is optional. The parent creates it: it emits
  "submit" with the label (maybe empty) and the date, then sets is_creating /
  error as props. -->
  <BaseModal
    :busy="is_creating"
    :disabled="show_far"
    @close="$emit('close')"
    @submit="submit"
  >
    <template #header>{{ $t("add_marker") }}</template>

    <div class="m_modal--field">
      <label for="marker_label">{{ $t("label") }}</label>
      <input
        id="marker_label"
        v-model="label"
        type="text"
        maxlength="200"
        :placeholder="$t('marker_placeholder')"
        autofocus
      />
      <small>{{ $t("marker_instructions") }}</small>
    </div>

    <div class="m_modal--field">
      <label for="marker_date">{{ $t("date_on_timeline") }}</label>
      <input
        id="marker_date"
        ref="date_input"
        type="datetime-local"
        :value="toInputValue(marker_date)"
        :disabled="is_creating"
        @change="onDateInput"
      />
      <small>{{ $t("marker_date_instructions") }}</small>
      <FarDateConfirm
        v-if="show_far && far"
        :far="far"
        @keep="keepFar"
        @fix="fixFar"
      />
    </div>

    <p v-if="error" class="m_modal--field form-error">{{ error }}</p>

    <template #submit_button>{{ $t("add") }}</template>
  </BaseModal>
</template>

<script>
import { farDate, readDateInput } from "@/medias";
import BaseModal from "./BaseModal.vue";
import FarDateConfirm from "./FarDateConfirm.vue";

export default {
  components: { BaseModal, FarDateConfirm },
  props: {
    // when the repère was asked for: its place on the timeline by default
    date: { type: String, required: true },
    // the cahier's medias: a date far from them is confirmed first
    medias: { type: Array, default: () => [] },
    is_creating: { type: Boolean, default: false },
    error: { type: String, default: "" },
  },
  emits: ["close", "submit"],
  data() {
    return {
      label: "",
      marker_date: this.date,
      // a far date, asked about when adding; then the one kept
      show_far: false,
      kept_date: "",
    };
  },
  computed: {
    far() {
      return farDate(this.marker_date, this.medias);
    },
  },
  methods: {
    // emptied or invalid: the last valid date is kept
    onDateInput(event) {
      const date = readDateInput(event.target.value);
      this.show_far = false;
      if (date) this.marker_date = date;
      else event.target.value = this.toInputValue(this.marker_date);
    },
    submit() {
      if (this.far && this.kept_date !== this.marker_date) {
        this.show_far = true;
        return;
      }
      this.$emit("submit", {
        label: this.label.trim(),
        date: this.marker_date,
      });
    },
    keepFar() {
      this.kept_date = this.marker_date;
      this.show_far = false;
      this.submit();
    },
    fixFar() {
      this.show_far = false;
      this.$refs.date_input?.focus();
    },
    // datetime-local wants the local time, without zone
    toInputValue(date) {
      const d = new Date(date);
      if (!date || isNaN(d)) return "";
      return new Date(d - d.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
    },
  },
};
</script>
