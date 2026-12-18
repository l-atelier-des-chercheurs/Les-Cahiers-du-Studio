<template>
  <!-- v2's TimelineView.vue: days side by side from left to right, each
  with its date written vertically on a rule, then its medias in columns
  from top to bottom, on staff lines. Repères split a day into parts.
  Empty days are a grey wave, one half circle a day. Kept up to date by
  the cahier's room. -->
  <div
    ref="scroller"
    class="m_tl"
    :class="{ 'is--resizing': !!resizing }"
    :style="sizes"
    @wheel="onWheel"
    @scroll.passive="onScroll"
  >
    <p v-if="!columns.length" class="m_tl--empty">{{ $t("no_medias") }}</p>

    <template v-for="column in columns" :key="column.key">
      <div
        v-if="column.kind === 'empty'"
        class="m_tl--emptyDays"
        :title="$t('days_count', column.count + 1)"
      >
        <span
          v-for="index in Math.min(column.count, MAX_WAVES)"
          :key="index"
          class="m_tl--wave"
          aria-hidden="true"
        />
        <span v-if="column.count > MAX_WAVES" class="m_tl--emptyLabel">
          {{ laterLabel(column.count) }}
        </span>
        <span v-else class="visually-hidden">{{ column.title }}</span>
      </div>

      <section
        v-else
        class="m_tl--day"
        :data-day="column.key"
        :aria-label="column.label"
      >
        <h2
          class="m_tl--dayLabel"
          :class="{ 'is--stuck': stuck_day === column.key }"
        >
          <button
            type="button"
            class="m_tl--dayToggle"
            :class="{ 'is--folded': folded_days[column.key] }"
            :aria-expanded="!folded_days[column.key]"
            @click="toggleDay(column.key)"
          >
            <span class="m_tl--dayLabel--text">
              {{ column.label }}
              <span
                class="m_tl--dayLabel--count"
                :class="{
                  'has--unseen':
                    folded_days[column.key] && dayHasUnseen(column),
                }"
              >
                {{ column.count }}
              </span>
            </span>
            <span class="m_tl--dayLabel--tab">
              {{ $t(folded_days[column.key] ? "unfold" : "fold") }}
            </span>
          </button>
        </h2>

        <div v-if="!folded_days[column.key]" class="m_tl--segments">
          <div
            v-for="(segment, index) in column.segments"
            :key="segment.marker?.$path || index"
            class="m_tl--segment"
            :class="{ 'has--marker': !!segment.marker }"
          >
            <!-- v2's repère: a black label, tilted, at mid-height, over the
            start of its part of the day: who added it (a dot in their
            colour), the time, its label -->
            <div v-if="segment.marker" class="m_tl--marker">
              <div
                class="m_tl--markerLabel"
                :data-path="segment.marker.$path"
                role="button"
                tabindex="0"
                @click="$emit('open', segment.marker.$path)"
                @keydown.enter.space.prevent="
                  $emit('open', segment.marker.$path)
                "
              >
                <span class="m_tl--markerTime">
                  <span
                    v-if="markerColor(segment.marker)"
                    class="m_tl--markerDot"
                    :style="{ '--author-color': markerColor(segment.marker) }"
                    aria-hidden="true"
                  />
                  <time :datetime="dateOf(segment.marker)">
                    {{ formatTime(dateOf(segment.marker)) }}
                  </time>
                </span>
                <span v-if="segment.marker.caption" class="m_tl--markerCaption">
                  {{ segment.marker.caption }}
                </span>
              </div>
            </div>

            <!-- the medias glide to their new place when the grid changes
            (Vue measures them before and after, CSS moves them) -->
            <TransitionGroup
              v-if="segment.medias.length"
              tag="ul"
              name="m_tl-tile"
              class="m_tl--medias"
              :style="gridOf(segment.medias)"
            >
              <li
                v-for="media in segment.medias"
                :key="media.$path"
                class="m_tl--item"
                :class="{
                  'is--resizing': resizing?.path === media.$path,
                  'is--failed': failed_sizes[media.$path],
                }"
                :style="spanOf(media)"
              >
                <MediaTile :media="media" @open="$emit('open', $event)" />
                <!-- v2's handles: right, bottom, corner -->
                <template v-if="can_edit">
                  <span
                    v-for="edge in ['right', 'bottom', 'corner']"
                    :key="edge"
                    class="m_tl--handle"
                    :class="`is--${edge}`"
                    aria-hidden="true"
                    @pointerdown.stop.prevent="startResize($event, media, edge)"
                  />
                </template>
              </li>
            </TransitionGroup>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script>
import {
  authorColor,
  dateOf,
  dayKey,
  formatDay,
  formatTime,
  sortByDate,
} from "@/medias";
import { mapActions, mapState } from "pinia";
import { readJSON, writeJSON } from "@/adc/storage";
import { closeTile } from "@/flash";
import { useContentStore } from "@/stores/content";
import { useNotificationsStore } from "@/stores/notifications";
import { useUnseenStore } from "@/stores/unseen";
import MediaTile from "./MediaTile.vue";

// empty days in a row: one half circle each, up to this many, then the
// count is written next to them
const MAX_WAVES = 7;
// The medias sit on a grid of squares, one per staff line step (40px, as in
// v2): a square and the space after it, in rem. A media takes w × h
// squares (its "w" and "h", 4 × 4 by default), resized with its handles.
const UNIT = 2.25;
const GAP = 0.25;
const STEP = UNIT + GAP;
const DEFAULT_SIZE = 4;
const MIN_SIZE = 2;
const MAX_W = 16;
// a pause longer than this between two wheel events ends a gesture
const WHEEL_LATCH_MS = 300;

// A local day as a number of days, to count the empty days between two
// days with medias rather than build each of them: one media dated 1970
// by mistake meant 20 000 days, and seconds of work at each change.
// set(UTC)FullYear, and not Date.UTC, for years before 100
const DAY_MS = 24 * 60 * 60 * 1000;
function dayNumber(date) {
  const d = new Date(date);
  const utc = new Date(0);
  utc.setUTCFullYear(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round(utc / DAY_MS);
}
// back to that day, at local midnight
function dayOfNumber(n) {
  const utc = new Date(n * DAY_MS);
  const day = new Date(0);
  day.setFullYear(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
  day.setHours(0, 0, 0, 0);
  return day;
}

export default {
  components: { MediaTile },
  // open: a media's window, with its path
  emits: ["open"],
  props: {
    // the cahier, e.g. "cahiers/mon-cahier": its folded days are kept
    path_to_folder: { type: String, required: true },
    // the cahier's $files
    files: { type: Array, required: true },
    // the cahier's bounds, optional ("2026-11-17"): the timeline covers
    // them, and every media even outside them
    start: { type: String, default: "" },
    end: { type: String, default: "" },
    // a media just added: scrolled to once it shows up
    scroll_to: { type: String, default: "" },
    // the media scrolled to comes back to its size: "browsed" (its window
    // just closed), "seen" (the top bar's count), see flash.js
    flash: { type: String, default: "" },
    // contributors: medias can be resized
    can_edit: { type: Boolean, default: false },
  },
  data() {
    return {
      MAX_WAVES,
      // days shown as their label only: { "2026-11-18": true }, kept in
      // this browser for each cahier
      folded_days: this.readFoldedDays(),
      // how many squares fit in a column, from the timeline's height
      rows: 1,
      // the media being resized: { path, w, h }
      resizing: null,
      // sizes sent, until the server answers: { path: { w, h, id } }
      pending_sizes: {},
      // medias whose new size the server refused: shaken, outlined in red
      // for a moment ({ path: true })
      failed_sizes: {},
      // the height of a day's parts, in rem
      segment_height: 0,
      // the day whose label is stuck to the left edge, if any
      stuck_day: null,
    };
  },
  computed: {
    ...mapState(useUnseenStore, ["isUnseen"]),
    sizes() {
      return {
        "--unit": `${UNIT}rem`,
        "--gap": `${GAP}rem`,
        "--staff-step": `${STEP}rem`,
      };
    },
    // medias by day: { "2026-11-18": [media…] }
    medias_by_day() {
      const by_day = {};
      for (const media of sortByDate(this.files)) {
        const key = dayKey(dateOf(media));
        if (!key) continue;
        (by_day[key] ||= []).push(media);
      }
      return by_day;
    },
    // every day from the first to the last: days with medias, and runs of
    // empty days
    columns() {
      const media_days = Object.entries(this.medias_by_day)
        .map(([key, medias]) => ({
          key,
          medias,
          n: dayNumber(dateOf(medias[0])),
        }))
        .sort((a, b) => a.n - b.n);
      if (!media_days.length) return [];
      const bounds = [this.start, this.end]
        .map((date) => this.localDay(date))
        .filter((day) => !isNaN(day))
        .map(dayNumber);
      const numbers = [...media_days.map(({ n }) => n), ...bounds];
      const first = Math.min(...numbers);
      const last = Math.max(...numbers);

      const columns = [];
      // the days from "from" to "to", both included, if any
      const pushEmptyRun = (from, to) => {
        if (to < from) return;
        const count = to - from + 1;
        const first_label = formatDay(dayOfNumber(from));
        columns.push({
          kind: "empty",
          key: `empty-${dayKey(dayOfNumber(from))}`,
          count,
          title:
            count === 1
              ? `${first_label} : ${this.$t("no_media")}`
              : `${first_label} → ${formatDay(dayOfNumber(to))} : ${this.$t(
                  "empty_days",
                  { count }
                )}`,
        });
      };

      // the first day not placed yet
      let next = first;
      for (const { key, medias, n } of media_days) {
        pushEmptyRun(next, n - 1);
        columns.push({
          kind: "day",
          key,
          label: formatDay(dayOfNumber(n)),
          count: medias.length,
          segments: this.segmentsOf(medias),
        });
        next = n + 1;
      }
      pushEmptyRun(next, last);
      return columns;
    },
  },
  watch: {
    // the media comes with the room's fileCreated event, after its creation
    // was answered: wait for its tile
    scroll_to: "scrollToMedia",
    // another cahier, in the same timeline
    path_to_folder() {
      this.folded_days = this.readFoldedDays();
    },
    files() {
      this.scrollToMedia();
      // the first day may only just have appeared; days may have moved
      this.$nextTick(() => {
        this.measureRows();
        this.updateStuckDay();
      });
    },
  },
  async mounted() {
    this.resize_observer = new ResizeObserver(() => this.measureRows());
    this.resize_observer.observe(this.$refs.scroller);
    this.measureRows();
    // the latest medias first, as in v2
    await this.$nextTick();
    const scroller = this.$refs.scroller;
    scroller.scrollLeft = scroller.scrollWidth;
  },
  beforeUnmount() {
    this.resize_observer.disconnect();
    cancelAnimationFrame(this.stuck_frame);
  },
  methods: {
    ...mapActions(useContentStore, ["updateFile"]),
    ...mapActions(useNotificationsStore, ["notify"]),
    dateOf,
    formatTime,
    // a date field ("2026-11-17") at local midnight
    localDay(date) {
      if (!date) return NaN;
      const [y, m, d] = date.slice(0, 10).split("-").map(Number);
      return new Date(y, m - 1, d);
    },
    // a day's medias, split at each repère: [{ marker?, medias }]
    segmentsOf(medias) {
      const segments = [{ medias: [] }];
      for (const media of medias) {
        if (media.$type === "marker")
          segments.push({ marker: media, medias: [] });
        else segments.at(-1).medias.push(media);
      }
      if (!segments[0].medias.length) segments.shift();
      return segments;
    },
    // A part's medias fill a column from top to bottom, then the next one,
    // filling the gaps (dense). The rows are counted here, not left to the
    // grid (auto-fill): its width would be reckoned before its height,
    // leaving a wide empty space. Centered in the day's height, but on the
    // staff lines: the space above is a whole number of lines
    gridOf(medias) {
      const needed = medias.reduce((sum, media) => sum + this.spanH(media), 0);
      const rows = Math.max(1, Math.min(this.rows, needed));
      const block = rows * STEP - GAP;
      const centered = Math.max(0, (this.segment_height - block) / 2);
      return {
        gridTemplateRows: `repeat(${rows}, var(--unit))`,
        paddingTop: `${Math.floor(centered / STEP) * STEP}rem`,
      };
    },
    // w × h squares: while resized, then as sent, then as saved
    sizeOf(media) {
      if (this.resizing?.path === media.$path) return this.resizing;
      const pending = this.pending_sizes[media.$path];
      if (pending) return pending;
      const valid = (n) =>
        Number.isInteger(n) && n >= MIN_SIZE ? n : DEFAULT_SIZE;
      return { w: valid(media.w), h: valid(media.h) };
    },
    // never taller than the timeline
    spanH(media) {
      return Math.min(this.sizeOf(media).h, this.rows);
    },
    spanOf(media) {
      return {
        gridColumn: `span ${this.sizeOf(media).w}`,
        gridRow: `span ${this.spanH(media)}`,
      };
    },
    // dragging a handle: the size follows by whole squares, and is saved
    // when let go
    startResize(event, media, edge) {
      const handle = event.currentTarget;
      handle.setPointerCapture(event.pointerId);
      const rem = parseFloat(
        getComputedStyle(document.documentElement).fontSize
      );
      const step = STEP * rem;
      const start = {
        x: event.clientX,
        y: event.clientY,
        ...this.sizeOf(media),
      };
      start.h = Math.min(start.h, this.rows);
      this.resizing = { path: media.$path, w: start.w, h: start.h };
      const clamp = (n, max) => Math.max(MIN_SIZE, Math.min(max, n));

      const move = (e) => {
        if (edge !== "bottom")
          this.resizing.w = clamp(
            start.w + Math.round((e.clientX - start.x) / step),
            MAX_W
          );
        if (edge !== "right")
          this.resizing.h = clamp(
            start.h + Math.round((e.clientY - start.y) / step),
            Math.max(MIN_SIZE, this.rows)
          );
      };
      const end = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", end);
        handle.removeEventListener("pointercancel", end);
        const { w, h } = this.resizing;
        this.resizing = null;
        if (w === start.w && h === start.h) return;
        this.saveSize(media.$path, w, h);
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", end);
      handle.addEventListener("pointercancel", end);
    },
    // Optimistic: the new size shows at once, until the server answers.
    // Then the tile follows the store, which holds what the server answered
    // (updateFile): the saved size, or, if refused, the size it had. Only
    // the latest resize of a media clears its pending size.
    async saveSize(path, w, h) {
      const id = (this.pending_sizes[path]?.id || 0) + 1;
      this.pending_sizes[path] = { w, h, id };
      try {
        await this.updateFile(path, { w, h });
      } catch (err) {
        this.sizeFailed(path, err);
      } finally {
        if (this.pending_sizes[path]?.id === id)
          delete this.pending_sizes[path];
      }
    },
    // a notification, and the tile shakes back to its size
    sizeFailed(path, err) {
      this.notify(
        this.$t("size_not_saved", { code: err.code || err.message }),
        { type: "error" }
      );
      this.failed_sizes[path] = true;
      setTimeout(() => delete this.failed_sizes[path], 1200);
    },
    // the height of a day's parts, the same for every day
    measureRows() {
      const segment = this.$el.querySelector?.(".m_tl--segment");
      if (!segment) return;
      const rem = parseFloat(
        getComputedStyle(document.documentElement).fontSize
      );
      const rows = Math.floor(
        (segment.clientHeight + GAP * rem) / (STEP * rem)
      );
      this.rows = Math.max(1, rows);
      this.segment_height = segment.clientHeight / rem;
    },
    storageKey() {
      return `cahiers.folded_days.${this.path_to_folder}`;
    },
    // stored as a list: ["2026-11-18"]
    readFoldedDays() {
      const days = readJSON(this.storageKey());
      return Object.fromEntries(
        (Array.isArray(days) ? days : []).map((day) => [day, true])
      );
    },
    // after more than MAX_WAVES empty days, as in v2: "2 semaines plus
    // tard…", "3 mois plus tard…", "2 ans plus tard…". From the last day
    // with medias to the next one: one more than the empty days
    laterLabel(empty_days) {
      const days = empty_days + 1;
      if (days / 7 < 4.5)
        return this.$t("weeks_later", Math.max(1, Math.round(days / 7)));
      if (days < 365)
        return this.$t("months_later", Math.max(1, Math.round(days / 30.44)));
      return this.$t("years_later", Math.max(1, Math.round(days / 365.25)));
    },
    // the colour of who added a repère: their account, or the name they
    // gave without one
    markerColor(marker) {
      return authorColor(marker.$authors?.[0] || marker.$credits);
    },
    // a folded day holding medias not seen yet: its count is outlined
    dayHasUnseen(column) {
      return column.segments.some((segment) =>
        segment.medias.some((media) => this.isUnseen(media.$path))
      );
    },
    toggleDay(key) {
      if (this.folded_days[key]) delete this.folded_days[key];
      else this.folded_days[key] = true;
      const days = Object.keys(this.folded_days);
      writeJSON(this.storageKey(), days.length ? days : undefined);
      // the unfolded day may be the first with medias; the days after it
      // have moved
      this.$nextTick(() => {
        this.measureRows();
        this.updateStuckDay();
      });
    },
    // once per frame at most
    onScroll() {
      if (this.stuck_frame) return;
      this.stuck_frame = requestAnimationFrame(() => {
        this.stuck_frame = null;
        this.updateStuckDay();
      });
    },
    // A day's label is stuck to the left edge once its day has begun to
    // pass under it: the day overlapping that edge. CSS can tell
    // (scroll-state queries) in Chromium only
    updateStuckDay() {
      const scroller = this.$refs.scroller;
      if (!scroller) return;
      const edge = scroller.scrollLeft;
      let stuck = null;
      for (const day of scroller.querySelectorAll(".m_tl--day")) {
        if (day.offsetLeft >= edge) break;
        if (day.offsetLeft + day.offsetWidth > edge) stuck = day.dataset.day;
      }
      this.stuck_day = stuck;
    },
    // the mouse wheel scrolls along the timeline
    onWheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY))
        return;
      // a gesture that began scrolling the timeline goes on scrolling it,
      // as long as its wheel events follow each other (a trackpad's
      // inertia included), even once a text comes under the pointer
      const latched = event.timeStamp < this.wheel_latched_until;
      // otherwise, over a text longer than its tile: only the text
      // scrolls, never the timeline, even at its top or bottom
      const text = !latched && event.target.closest?.(".m_tile--text");
      if (text && text.scrollHeight > text.clientHeight + 1) return;
      this.wheel_latched_until = event.timeStamp + WHEEL_LATCH_MS;
      // deltaMode 1: in lines
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      this.$refs.scroller.scrollLeft += delta;
      event.preventDefault();
    },
    async scrollToMedia() {
      if (!this.scroll_to) return;
      // its day may be folded
      const day = dayKey(
        dateOf(this.files.find((f) => f.$path === this.scroll_to) || {})
      );
      if (this.folded_days[day]) this.toggleDay(day);
      await this.$nextTick();
      const el = this.$el.querySelector(
        `[data-path="${CSS.escape(this.scroll_to)}"]`
      );
      el?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
      if (this.flash) closeTile(el, { as: this.flash });
    },
  },
};
</script>

<style lang="scss" scoped>
// v2's colours: grey rules on the page's light grey
.m_tl {
  --rule-color: rgb(210 210 210);
  --staff-color: rgb(232 232 232);

  // everything positioned inside stays inside, clipped by its scrolling:
  // without it, the empty days' hidden text (.visually-hidden) was placed
  // in the page, made it wider, and the page scrolled sideways
  position: relative;
  display: flex;
  height: 100%;
  padding: var(--spacing-small) 0;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  user-select: none;

  // room before the first day: a spacer and not a padding, so that the
  // days' labels stick to the very edge (.m_tl--dayLabel)
  &::before {
    content: "";
    flex: 0 0 5vw;
  }
  // room for the + button, after the last day
  &::after {
    content: "";
    flex: 0 0 calc(64px + 14vw + var(--spacing-small));
  }
}

.m_tl--empty {
  margin: var(--spacing-medium);
  color: var(--c-gris_fonce);
}

.m_tl--day {
  flex: 0 0 auto;
  display: flex;
  height: 100%;
  margin: 0 20px 0 10px;
}

// the date, written from bottom to top on a grey rule the height of the
// day, with the number of medias in a black dot. A click folds the day to
// this label (a pill on a black rule), or unfolds it.
// It sticks to the left edge while its day goes by, a reminder of the day
// being looked at, until the next day pushes it away: the medias slide
// under it, hidden by a band of the page's colour, faded on its right. The
// band shows only once stuck (.is--stuck, see updateStuckDay): in place, it
// would cut the repère's label that overlaps the day's label
.m_tl--dayLabel {
  position: sticky;
  left: 0;
  z-index: 3;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 var(--spacing-medium);
  font-size: inherit;

  // under the rule and the date
  &::after {
    content: "";
    position: absolute;
    z-index: -1;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    background: linear-gradient(
      to left,
      transparent,
      var(--c-bg) var(--spacing-large)
    );
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s;
  }
  &.is--stuck::after {
    opacity: 1;
  }

  &::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    border-left: 1px solid var(--rule-color);
  }

  // folded: a black rule, and room for the « Déplier » tab
  &:has(.is--folded) {
    margin-right: calc(2rem - var(--spacing-medium));

    &::before {
      // border-left-color: var(--c-noir);
    }
  }
}

.m_tl--dayToggle {
  position: relative;
  display: block;
  padding: 0;
  border-radius: 999px;

  &:focus-visible {
    outline-offset: 2px;
  }
}

.m_tl--dayLabel--text {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75em;
  padding: 12px 6px;
  // light while unfolded, as a pill once folded
  border: 1px solid transparent;
  border-radius: 999px;
  background-color: var(--c-bg);
  white-space: nowrap;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  transition:
    border-color 0.2s,
    background-color 0.2s;

  .is--folded & {
    border-color: var(--c-noir);
  }
  .is--folded:hover & {
    background-color: white;
  }
}

// on the right of the pill, discreet: "Déplier" on folded days, "Replier"
// on hover only (not shown on touch screens: found by tapping the date)
.m_tl--dayLabel--tab {
  position: absolute;
  top: 50%;
  left: 100%;
  padding: 6px 3px;
  color: var(--c-gris);
  font-size: var(--font-size-verysmall);
  white-space: nowrap;
  writing-mode: vertical-rl;
  transform: translateY(-50%) rotate(180deg);
  opacity: 0;
  transition:
    opacity 0.15s,
    color 0.15s;

  .m_tl--dayToggle:hover &,
  .m_tl--dayToggle:focus-visible &,
  .is--folded & {
    opacity: 1;
  }
  .m_tl--dayToggle:hover & {
    color: var(--c-noir);
  }
}

.m_tl--dayLabel--count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2em;
  height: 2em;
  border-radius: 50%;
  background-color: var(--c-noir);
  color: white;
  font-size: 0.7em;
  font-weight: bold;
  // upright, in the label turned upside down
  writing-mode: horizontal-tb;
  transform: rotate(180deg);

  // a folded day holding medias not seen yet: a green dot on its top
  // right, as on the tiles (turned with the label: bottom left here)
  &.has--unseen {
    position: relative;

    &::after {
      content: "";
      position: absolute;
      bottom: -1px;
      left: -1px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background-color: var(--c-vert_vif);
      box-shadow: 0 0 0 2px var(--c-bg);
    }
  }
}

// the medias of a day, on staff lines
.m_tl--segments {
  flex: 0 0 auto;
  display: flex;
  height: 100%;
  background-image: repeating-linear-gradient(
    to bottom,
    var(--staff-color) 0 1px,
    transparent 1px var(--staff-step)
  );
  background-position-y: calc(var(--gap) / -2);
}

.m_tl--segment {
  flex: 0 0 auto;
  display: flex;
  height: 100%;

  // room for the repère's label, even without medias after it
  &.has--marker {
    min-width: 11rem;
  }
}

// a repère, as in v2 (TimelineView.vue): a label tilted at mid-height, over
// the medias that follow it. Its own width is taken back (negative margin),
// but the part keeps room for it (.m_tl--segment.has--marker)
.m_tl--marker {
  position: relative;
  z-index: 1;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  width: 25ch;
  height: 100%;
  margin-right: -25ch;
  pointer-events: none;
}

.m_tl--markerLabel {
  display: flex;
  flex-flow: column nowrap;
  align-items: flex-start;
  max-width: 100%;
  padding: 4px 8px;
  background-color: var(--c-noir);
  color: white;
  box-shadow: -0.1em 0.2em 1em rgb(0 0 0 / 20%);
  line-height: 1.4;
  cursor: pointer;
  pointer-events: auto;
  transform: rotate(-15deg) translateX(-20px);
  transform-origin: left center;
  transition:
    transform 0.8s cubic-bezier(0.25, 0.8, 0.25, 1),
    box-shadow 0.4s;

  &:hover {
    transform: rotate(-15deg) translateX(-20px) scale(1.05);
  }
  &:focus-visible {
    outline: 2px solid var(--c-gris);
    outline-offset: 2px;
  }
}

.m_tl--markerTime {
  display: flex;
  align-items: center;
  gap: 0.6em;
  font-size: 1.1em;
  font-variant-numeric: tabular-nums;
}

.m_tl--markerDot {
  width: 0.55em;
  height: 0.55em;
  border-radius: 50%;
  background-color: var(--author-color);
}

.m_tl--markerCaption {
  max-width: 22ch;
  font-size: var(--font-size-small);
  font-style: italic;
  overflow-wrap: anywhere;
}

// filled from top to bottom, then left to right, on squares
.m_tl--medias {
  // rows: gridOf(); each media's span: spanOf()
  display: grid;
  grid-auto-flow: column dense;
  grid-auto-columns: var(--unit);
  align-content: start;
  gap: var(--gap);
  height: 100%;
  margin: 0;
  padding: 0 var(--gap);
  list-style: none;

  // while resizing, the squares show: vertical lines too
  .is--resizing & {
    // --staff-color: var(--rule-color);
    background-image: repeating-linear-gradient(
      to right,
      var(--staff-color) 0 1px,
      transparent 1px var(--staff-step)
    );
    background-origin: content-box;
    background-clip: content-box;
  }
}

.m_tl--item {
  position: relative;
  // its own layer: the tile, its play button and the handles inside it,
  // lifted above its neighbours on hover
  z-index: 0;
  display: flex;
  min-width: 0;
  min-height: 0;

  &:hover,
  &.is--resizing {
    z-index: 1;
  }

  // its new size was refused: a red outline, and a short shake back
  &.is--failed > :first-child {
    box-shadow: 0 0 0 3px var(--c-rouge);
    animation: m_tl-shake 0.4s ease-in-out;

    @media (prefers-reduced-motion: reduce) {
      animation: none;
    }
  }

  // the tile fills its squares. Not a layer of its own: its play button
  // stays above the handles (2, the corner's 3)
  > :first-child {
    flex: 1 1 auto;
    --tile-ratio: auto;
    --tile-hover-z: auto;
    --tile-play-z: 4;
  }
}

// slight movements: medias moving aside, new ones fading in
.m_tl-tile-move {
  transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}
.m_tl-tile-enter-active {
  transition:
    opacity 0.3s,
    transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}
.m_tl-tile-enter-from {
  opacity: 0;
  transform: scale(0.96);
}
@media (prefers-reduced-motion: reduce) {
  .m_tl-tile-move,
  .m_tl-tile-enter-active {
    transition: none;
  }
}

@keyframes m_tl-shake {
  20%,
  60% {
    transform: translateX(-4px);
  }
  40%,
  80% {
    transform: translateX(4px);
  }
}

// v2's handles (MediaBlock.vue), on hover: white pills inside the tile,
// along the right edge, the bottom edge and in the corner. Each one is
// grabbed anywhere along its edge, in a strip as long as the edge (the
// pill stays at its middle), the corner's square above both
.m_tl--handle {
  --pill-long: 24px;
  --pill-short: 5px;
  --strip: 16px;
  --corner: 19px;

  position: absolute;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  // hidden handles let the pointer through: no resizing on touch screens
  opacity: 0;
  pointer-events: none;
  touch-action: none;
  transition: opacity 0.15s;

  &::after {
    content: "";
    width: var(--pill-short);
    height: var(--pill-short);
    border-radius: var(--pill-long);
    background-color: var(--c-noir);
    box-shadow: 0 0 4px 2px rgb(255 255 255 / 85%);
    transition:
      background-color 0.15s,
      transform 0.15s;
  }
  &:hover::after,
  .m_tl--item.is--resizing &::after {
    transform: scale(1.2);
  }

  .m_tl--item:hover &,
  .m_tl--item.is--resizing & {
    opacity: 1;
    pointer-events: auto;
  }

  &.is--right {
    top: 0;
    right: 0;
    bottom: 0;
    width: var(--strip);
    cursor: ew-resize;

    &::after {
      height: var(--pill-long);
    }
  }
  &.is--bottom {
    right: 0;
    bottom: 0;
    left: 0;
    height: var(--strip);
    cursor: ns-resize;

    &::after {
      width: var(--pill-long);
    }
  }
  &.is--corner {
    z-index: 3;
    right: 0;
    bottom: 0;
    width: var(--corner);
    height: var(--corner);
    cursor: nwse-resize;

    &::after {
      width: calc(var(--pill-short) + 3px);
      height: calc(var(--pill-short) + 3px);
    }
  }
}

// empty days: a grey wave, one half circle a day, up then down
.m_tl--emptyDays {
  position: relative;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 4px;
}

.m_tl--wave {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  border: 1px solid transparent;
  border-top-color: var(--rule-color);
  border-left-color: var(--rule-color);
  border-radius: 50%;
  transform: rotate(45deg);

  &:nth-child(2n) {
    transform: rotate(225deg);
  }
}

.m_tl--emptyLabel {
  padding: 0 var(--spacing-small);
  color: var(--c-gris);
  font-size: var(--font-size-small);
  font-style: italic;
  white-space: nowrap;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
