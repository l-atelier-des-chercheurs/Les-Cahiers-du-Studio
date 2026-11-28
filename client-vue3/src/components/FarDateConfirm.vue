<template>
  <!-- a date far from the cahier's medias, about to be saved: kept, or
  fixed in its field (see farDate in medias.js) -->
  <div class="m_farDate" role="alert">
    <p>{{ message }}</p>
    <button type="button" class="m_farDate--choice" @click="$emit('fix')">
      {{ $t("far_date_fix") }}
    </button>
    <button
      type="button"
      class="m_farDate--choice is--active"
      @click="$emit('keep')"
    >
      {{ $t("far_date_keep", { year: far.year }) }}
    </button>
  </div>
</template>

<script>
export default {
  props: {
    // from farDate: { year, years, before, from_today }
    far: { type: Object, required: true },
  },
  emits: ["keep", "fix"],
  computed: {
    message() {
      const { year, years, before, from_today } = this.far;
      const key = `far_date_${before ? "before" : "after"}${
        from_today ? "_today" : ""
      }`;
      return this.$t(key, { year, years });
    },
  },
};
</script>

<style lang="scss" scoped>
.m_farDate {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-verysmall);
  margin-top: var(--spacing-verysmall);

  p {
    flex: 1 0 100%;
    margin: 0;
  }
}

// a pill, as in the media and import windows
.m_farDate--choice {
  margin: 0;
  padding: 0.25rem 0.6rem;
  border: 1px solid var(--c-gris_fonce);
  border-radius: var(--radius-button);
  font-size: var(--font-size-small);
  line-height: 1.25;
  color: white;
  cursor: pointer;

  &:hover {
    border-color: var(--c-gris_clair);
  }
  // dark text: white on this green is too faint
  &.is--active {
    border-color: var(--c-vert_vif);
    background-color: var(--c-vert_vif);
    color: var(--c-noir);
  }
}
</style>
