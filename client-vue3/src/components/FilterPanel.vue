<template>
  <!-- The cahier's filter (filters.js): by author, keyword and type, each
  with how many medias it would show. Also where the colours get their
  meaning: each author with their dot, as on the tiles. Opened from the top
  bar (CahierView.vue), over the timeline; Esc or a click outside closes
  it. The filter itself is in the URL: closing keeps it. -->
  <section
    class="m_filters"
    :aria-label="$t('filters')"
    @keydown.esc.stop="$emit('close')"
  >
    <header class="m_filters--head">
      <h2 class="m_filters--title">{{ $t("filters") }}</h2>
      <button
        v-if="is_active"
        type="button"
        class="textLink m_filters--clear"
        @click="$emit('update', EMPTY)"
      >
        {{ $t("filters_clear") }}
      </button>
      <button
        ref="close"
        type="button"
        class="m_filters--close"
        :aria-label="$t('close')"
        :title="$t('close')"
        @click="$emit('close')"
      >
        ✕
      </button>
    </header>

    <p v-if="!total" class="m_filters--empty">{{ $t("filters_no_media") }}</p>

    <div
      v-for="section in shown_sections"
      :key="section"
      class="m_filters--section"
    >
      <h3 class="m_filters--sectionTitle">
        {{ $t(`filters_${section}`) }}
      </h3>
      <ul class="m_filters--values">
        <li v-for="item in visibleItems(section)" :key="item.value">
          <button
            type="button"
            class="m_filters--value"
            :class="{
              'is--active': isChosen(section, item.value),
              'is--empty': !item.count,
            }"
            :aria-pressed="isChosen(section, item.value)"
            @click="toggle(section, item.value)"
          >
            <span
              v-if="section === 'authors'"
              class="m_filters--dot"
              :style="{ '--author-color': authorColor(item.value) }"
              aria-hidden="true"
            />
            <span class="m_filters--label">
              {{ labelOf(section, item.value) }}
            </span>
            <span class="m_filters--count">{{ item.count }}</span>
          </button>
        </li>
      </ul>
      <button
        v-if="lists[section].length > LIMIT"
        type="button"
        class="textLink m_filters--more"
        @click="expanded[section] = !expanded[section]"
      >
        {{
          expanded[section]
            ? $t("filters_show_less")
            : $t("filters_show_all", { n: lists[section].length })
        }}
      </button>
    </div>
  </section>
</template>

<script>
import * as api from "@/adc/api";
import { facets, isFilterActive, isMarker } from "@/filters";
import { authorColor } from "@/medias";

const EMPTY = { authors: [], keywords: [], types: [] };
// past this many values, a section shows its most used ones, and a link
// for the rest
const LIMIT = 12;

export default {
  props: {
    // the cahier's $files, unfiltered
    medias: { type: Array, required: true },
    // { authors: [], keywords: [], types: [] }, from the URL
    filter: { type: Object, required: true },
  },
  emits: ["update", "close"],
  data() {
    return {
      EMPTY,
      LIMIT,
      // the accounts' names, by slug, once loaded
      names: {},
      expanded: { authors: false, keywords: false, types: false },
    };
  },
  computed: {
    lists() {
      return facets(this.medias, this.filter);
    },
    is_active() {
      return isFilterActive(this.filter);
    },
    total() {
      return this.medias.filter((m) => !isMarker(m)).length;
    },
    // a section with a single value filters nothing: left out, unless
    // that value is chosen (to untick it)
    shown_sections() {
      return Object.keys(EMPTY).filter(
        (section) =>
          this.lists[section].length > 1 || this.filter[section]?.length
      );
    },
  },
  async created() {
    try {
      const authors = await api.getFolders("authors");
      this.names = Object.fromEntries(
        (authors || []).map((a) => [a.$path.split("/").pop(), a.name])
      );
    } catch {
      // the slugs stand in for the names
    }
  },
  mounted() {
    this.$refs.close?.focus();
  },
  methods: {
    authorColor,
    // the most used first; the chosen ones always shown
    visibleItems(section) {
      const list = this.lists[section];
      if (this.expanded[section] || list.length <= LIMIT) return list;
      const top = list.slice(0, LIMIT);
      const chosen = list
        .slice(LIMIT)
        .filter((item) => this.isChosen(section, item.value));
      return [...top, ...chosen];
    },
    isChosen(section, value) {
      return (this.filter[section] ?? []).includes(value);
    },
    toggle(section, value) {
      const values = this.filter[section] ?? [];
      this.$emit("update", {
        ...this.filter,
        [section]: values.includes(value)
          ? values.filter((v) => v !== value)
          : [...values, value],
      });
    },
    labelOf(section, value) {
      if (section === "authors") return this.names[value] || value;
      if (section === "types") {
        const key = `type_${value}`;
        return this.$te(key) ? this.$t(key) : this.$t("type_other");
      }
      return value;
    },
  },
};
</script>

<style lang="scss" scoped>
.m_filters {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-small);
  width: 20rem;
  max-width: calc(100vw - 2 * var(--spacing-small));
  max-height: calc(100% - 2 * var(--spacing-small));
  overflow-y: auto;
  padding: var(--spacing-small);
  border-radius: var(--radius-button);
  background-color: var(--c-noir);
  color: white;
  box-shadow: 0 4px 20px rgb(0 0 0 / 30%);
}

.m_filters--head {
  display: flex;
  align-items: center;
  gap: var(--spacing-small);
}

.m_filters--title {
  margin: 0;
  font-size: var(--font-size-small);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.m_filters--clear {
  font-size: var(--font-size-small);
}

.m_filters--close {
  margin-left: auto;
  padding: 0 0.35rem;
  color: var(--c-gris_clair);

  &:hover {
    color: white;
  }
}

.m_filters--empty {
  margin: 0;
  font-size: var(--font-size-small);
  color: var(--c-gris_clair);
}

.m_filters--sectionTitle {
  margin: 0 0 var(--spacing-verysmall);
  font-size: var(--font-size-small);
  font-weight: normal;
  color: var(--c-gris_clair);
}

.m_filters--values {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-verysmall);
  margin: 0;
  padding: 0;
  list-style: none;
}

.m_filters--value {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  max-width: 100%;
  padding: 0.15rem 0.6rem;
  border: 1px solid var(--c-gris_fonce);
  border-radius: 999px;
  font-size: var(--font-size-small);
  line-height: 1.4;
  color: white;

  &:hover {
    border-color: var(--c-gris_clair);
  }
  &.is--active {
    border-color: white;
    background-color: white;
    color: var(--c-noir);
  }
  // nothing to show with the other choices: still there, to be chosen
  &.is--empty:not(.is--active) {
    opacity: 0.45;
  }
}

.m_filters--dot {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--author-color);
}

.m_filters--label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.m_filters--count {
  font-variant-numeric: tabular-nums;
  opacity: 0.6;
}

.m_filters--more {
  margin-top: var(--spacing-verysmall);
  font-size: var(--font-size-small);
}
</style>
