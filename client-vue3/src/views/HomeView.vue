<template>
  <!-- v2's ListView.vue and Folder.vue -->
  <main class="m_home">
    <header class="m_home--header">
      <div class="m_home--topbar">
        <FeedbackButtons @feedback="$emit('feedback')" />
        <LiveStatus
          class="m_home--live"
          :explanation="$t('live_explanation_home')"
        />
      </div>
      <div class="m_home--header--content limited-width">
        <div class="m_home--header--title">
          <svg class="stvlogo" viewBox="0 0 40.5 26.1" aria-hidden="true">
            <path
              d="M37.2,7.1c-0.7,6.7-7,16-13.2,16c-1.9,0-3.2-2.5-3.2-6c0-7.8,5.5-11.8,5.5-15.4c0-1-0.7-1.7-1.7-1.7 c-1.3,0-2.4,0.5-5,1.9L15,4.3l1.1,2.3L23.1,3c-4,5.7-5.5,10.4-5.5,14.3c0,3.2,1.2,8.8,5.8,8.8c8.4,0,17.1-12.1,17.1-21.3 c0-3.3-1.5-4.8-3.6-4.8c-2,0-3.5,1.5-3.5,3.5C33.4,5.8,35.2,7.1,37.2,7.1 M0,21.4c0,2.8,2,4.7,4.6,4.7c2.6,0,4.8-1.9,4.8-4.7 c0-2.7-2.1-4.7-4.8-4.7C2,16.6,0,18.7,0,21.4"
            />
          </svg>
          <div>
            <h1 class="font-large">
              › <i>{{ instance_name }}</i>
            </h1>
            <div class="font-small">v{{ app_infos.version }}</div>
          </div>
        </div>

        <div class="m_home--header--presentation text-formatting">
          <p class="m_home--tagline">
            {{ $t("tagline") }}
            <button
              type="button"
              class="textLink"
              :aria-expanded="show_more_infos"
              @click="show_more_infos = !show_more_infos"
            >
              {{ show_more_infos ? $t("less_infos") : $t("more_infos") }}
            </button>
          </p>
          <template v-if="show_more_infos">
            <p v-for="(paragraph, i) in presentation" :key="i">
              {{ paragraph }}
            </p>
            <div class="m_home--newVersion border-top-dashed">
              <p>{{ $t("new_version_notice") }}</p>
              <p>{{ $t("new_version_partners") }}</p>
              <ul>
                <li v-for="partner in partners" :key="partner.name">
                  <a
                    v-if="partner.url"
                    :href="partner.url"
                    target="_blank"
                    rel="noopener"
                    >{{ partner.name }}</a
                  >
                  <template v-else>{{ partner.name }}</template>
                </li>
              </ul>
            </div>
            <div class="border-top-dashed">
              <i18n-t keypath="more_information" tag="p" scope="global">
                <template #documentation>
                  <a :href="documentation_url" target="_blank" rel="noopener">{{
                    $t("documentation")
                  }}</a>
                </template>
                <template #contact>
                  <a :href="contact_url">{{ $t("contact") }}</a>
                </template>
              </i18n-t>
            </div>
          </template>
        </div>
      </div>
    </header>

    <section class="m_home--list limited-width">
      <div class="m_home--author">
        •
        <template v-if="is_logged_in">
          {{ $t("connected_as") }}
          <button type="button" class="textLink" @click="$emit('login')">
            {{ author_name }}
          </button>
          <button type="button" class="textLink font-small" @click="logout">
            ({{ $t("logout") }})
          </button>
        </template>
        <button v-else type="button" class="textLink" @click="$emit('login')">
          {{ $t("login") }}
        </button>
      </div>

      <div class="m_home--listTitle border-bottom-dashed">
        <div>{{ $t("list_of_cahiers") }}</div>
        <button
          type="button"
          class="m_home--searchButton"
          :class="{ 'is--active': show_search }"
          @click="toggleSearch"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="9.5" cy="6.5" r="4.5" />
            <line x1="6.3" y1="9.7" x2="1.5" y2="14.5" />
          </svg>
          {{ $t("search_by_name") }}
        </button>
      </div>
      <div v-if="show_search" class="m_home--searchField">
        <label for="search_cahier">{{ $t("name_to_find") }}</label>
        <input
          id="search_cahier"
          ref="search"
          v-model="search"
          type="text"
          @keydown.esc="toggleSearch"
        />
      </div>

      <p v-if="error" class="form-error m_home--message">{{ error }}</p>
      <p v-else-if="!cahiers" class="m_home--message">{{ $t("loading") }}</p>

      <TransitionGroup v-else tag="div" name="list" class="m_home--folders">
        <!-- any account creates cahiers ($can_be_created_by: "logged-in"):
        shown to everyone, logging in first (openCreateModal) -->
        <button
          v-if="!search"
          key="create"
          type="button"
          class="m_home--folders--card m_home--folders--card_createButton"
          @click="openCreateModal"
        >
          <svg viewBox="0 0 46.99 46.99" aria-hidden="true">
            <circle cx="23.5" cy="23.5" r="23" />
            <line x1="23.5" y1="8.86" x2="23.5" y2="38.13" />
            <line x1="8.86" y1="23.5" x2="38.13" y2="23.5" />
          </svg>
          <span>{{ $t("create_cahier") }}</span>
        </button>

        <article
          v-for="cahier in filtered_cahiers"
          :key="cahier.$path"
          class="m_home--folders--card m_folder"
          :class="{ 'is--locked': !canOpenFolder(cahier, token_path) }"
        >
          <div class="m_folder--main">
            <h2 class="m_folder--title">
              <!-- stretched over the whole card (::after) -->
              <RouterLink
                v-if="canOpenFolder(cahier, token_path)"
                :to="{
                  name: 'cahier',
                  params: { slug: cahier.$path.split('/').pop() },
                }"
                class="m_folder--link"
              >
                {{ cahier.title || cahier.$path.split("/").pop() }}
              </RouterLink>
              <template v-else>
                {{ cahier.title || cahier.$path.split("/").pop() }}
              </template>
            </h2>
            <div v-if="period(cahier)" class="m_folder--period">
              {{ period(cahier) }}
            </div>
            <p v-if="cahier.description" class="m_folder--description">
              {{ cahier.description }}
            </p>
            <div
              v-if="
                cahier.$status === 'private' ||
                cahier.$contributors === 'everyone'
              "
              class="m_folder--tags"
            >
              <span v-if="cahier.$status === 'private'" class="m_folder--tag">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <rect x="3.5" y="7.5" width="9" height="7" />
                  <path d="M5.5,7.5v-2a2.5,2.5,0,0,1,5,0v2" />
                </svg>
                {{ $t("private_timeline") }}
              </span>
              <span
                v-if="cahier.$contributors === 'everyone'"
                class="m_folder--tag m_folder--tag_open"
              >
                {{ $t("open_to_everyone") }}
              </span>
            </div>
          </div>

          <div class="m_folder--foot">
            <!-- kept up to date by adc-core on every media added or
            removed; missing until the first one -->
            <span class="m_folder--count">
              {{ $t("files_count", cahier.$files_count ?? 0) }}
            </span>
            <span v-if="lastDate(cahier)" class="m_folder--date">
              {{ lastDate(cahier) }}
            </span>
          </div>

          <!-- private: listed, but only its contributors open it. Logged
          out, the card logs in: it opens if the account can -->
          <footer
            v-if="!canOpenFolder(cahier, token_path)"
            class="m_folder--locked"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <rect x="3.5" y="7.5" width="9" height="7" />
              <path d="M5.5,7.5v-2a2.5,2.5,0,0,1,5,0v2" />
            </svg>
            <button
              v-if="!is_logged_in"
              type="button"
              class="textLink m_folder--link"
              @click="$emit('login')"
            >
              {{ $t("login") }}
            </button>
            <span v-else>{{ $t("contributors_only") }}</span>
          </footer>
        </article>
      </TransitionGroup>

      <p
        v-if="cahiers && search && filtered_cahiers.length === 0"
        class="m_home--message"
      >
        {{ $t("no_cahier_found") }}
      </p>
    </section>

    <CreateCahierModal
      v-if="show_create_modal"
      @close="show_create_modal = false"
      @created="openCahier"
    />
  </main>
</template>

<script>
import { mapActions, mapState } from "pinia";
import * as api from "@/adc/api";
import { canOpenFolder } from "@/adc/rights";
import { i18n } from "@/i18n";
import { useContentStore } from "@/stores/content";
import { useSessionStore } from "@/stores/session";
import CreateCahierModal from "@/components/CreateCahierModal.vue";
import LiveStatus from "@/components/LiveStatus.vue";
import FeedbackButtons from "@/components/FeedbackButtons.vue";

// "Élise" and "elise" match
const normalize = (text) =>
  String(text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// "2026-11-03", a day without time: that day here, not at midnight UTC
const toDate = (date) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) return new Date(date);
  const [year, month, day] = String(date).split("-").map(Number);
  return new Date(year, month - 1, day);
};

export default {
  components: { CreateCahierModal, LiveStatus, FeedbackButtons },
  emits: ["login", "feedback"],
  data() {
    return {
      // set by adc-core's index.pug
      app_infos: window.app_infos,
      documentation_url:
        "https://latelier-des-chercheurs.fr/docs/manuel-les-cahiers-du-studio",
      contact_url:
        "mailto:info@latelier-des-chercheurs.fr?subject=Les Cahiers du Studio",
      // partners of the v3, shown on every instance
      partners: [
        { name: "Fabien Pinaroli et l’association Ainsi Parlait" },
        {
          name: "la Fédération APCP",
          url: "https://www.federation-apcp.org/",
        },
        { name: "la Métropole de Lyon", url: "https://www.grandlyon.com" },
        {
          name: "le FDVA innovation de la région",
        },
        { name: "le CDN de Tours", url: "https://cdntours.fr" },
        {
          name: "la Manufacture à Lausanne",
          url: "https://www.manufacture.ch",
        },
      ],
      error: "",
      show_create_modal: false,
      // to open the create modal once logged in
      create_after_login: false,
      author_name: "",
      show_search: false,
      // presentation, partners and links, folded by default
      show_more_infos: false,
      search: "",
    };
  },
  computed: {
    ...mapState(useSessionStore, ["is_logged_in", "token_path", "author_slug"]),
    ...mapState(useContentStore, ["getFolders"]),
    instance_name() {
      return (
        this.app_infos.instance_meta?.name || this.app_infos.product_name || ""
      );
    },
    // the instance's own presentation, or the app's
    presentation() {
      const text =
        this.app_infos.instance_meta?.presentation ||
        this.$t("default_presentation");
      return String(text)
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);
    },
    // kept up to date by the "cahiers" room (stores/content.js)
    cahiers() {
      return this.getFolders("cahiers");
    },
    filtered_cahiers() {
      const search = normalize(this.search.trim());
      return this.cahiers
        .filter(
          (cahier) =>
            !search || normalize(cahier.title ?? cahier.$path).includes(search)
        )
        .sort((a, b) =>
          String(b.$date_created ?? "").localeCompare(
            String(a.$date_created ?? "")
          )
        );
    },
  },
  watch: {
    // what the server lists depends on who is logged in
    token_path: {
      handler() {
        this.loadAuthorName();
        this.load(this.loadFolders);
        if (this.is_logged_in && this.create_after_login)
          this.show_create_modal = true;
        this.create_after_login = false;
      },
    },
  },
  created() {
    this.load(this.openFolders);
    this.loadAuthorName();
  },
  beforeUnmount() {
    this.closeFolders("cahiers");
  },
  methods: {
    ...mapActions(useContentStore, [
      "openFolders",
      "loadFolders",
      "closeFolders",
    ]),
    ...mapActions(useSessionStore, ["logout"]),
    canOpenFolder,
    async load(action) {
      this.error = "";
      try {
        await action("cahiers");
      } catch (err) {
        this.error = this.$t("error_with_code", {
          code: err.code || err.message,
        });
      }
    },
    async loadAuthorName() {
      this.author_name = this.author_slug ?? "";
      if (!this.token_path) return;
      const author = await api.getFolder(this.token_path).catch(() => {});
      if (author?.name) this.author_name = author.name;
    },
    // creating a cahier needs an author: log in first
    openCreateModal() {
      if (this.is_logged_in) return (this.show_create_modal = true);
      this.create_after_login = true;
      this.$emit("login");
    },
    // e.g. "cahiers/mon-cahier", once created
    openCahier(path_to_folder) {
      this.show_create_modal = false;
      this.$router.push({
        name: "cahier",
        params: { slug: path_to_folder.split("/").pop() },
      });
    },
    toggleSearch() {
      this.show_search = !this.show_search;
      if (this.show_search) this.$nextTick(() => this.$refs.search?.focus());
      else this.search = "";
    },
    formatDate(date, dateStyle = "long") {
      return toDate(date).toLocaleDateString(i18n.global.locale.value, {
        dateStyle,
      });
    },
    // the timeline's start and end, from its settings: "3–12 nov. 2026"
    period({ start, end }) {
      const [from, to] = [start, end].map(toDate);
      const has_from = start && !isNaN(from);
      const has_to = end && !isNaN(to);
      const locale = i18n.global.locale.value;
      if (has_from && has_to)
        return new Intl.DateTimeFormat(locale, {
          dateStyle: "medium",
        }).formatRange(...(from <= to ? [from, to] : [to, from]));
      if (has_from)
        return this.$t("from_date", { date: this.formatDate(start) });
      if (has_to) return this.$t("until_date", { date: this.formatDate(end) });
      return "";
    },
    // its last change, or its creation if never changed since that day
    lastDate({ $date_created, $date_modified }) {
      const created = $date_created && this.formatDate($date_created, "medium");
      const modified =
        $date_modified && this.formatDate($date_modified, "medium");
      if (modified && modified !== created)
        return this.$t("modified_on", { date: modified });
      if (created) return this.$t("created_on", { date: created });
      return "";
    },
  },
};
</script>

<style lang="scss" scoped>
/* HEADER */

.m_home--header {
  padding: var(--spacing-medium) 0;
  background-color: var(--c-noir);
  color: white;
}

// the prototype's message centred above the title, the live status on
// the right
.m_home--topbar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  padding: 0 var(--spacing-small);

  > :first-child {
    grid-column: 2;
  }
}

.m_home--live {
  justify-self: end;
}

.m_home--header--content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.m_home--header--title {
  display: flex;
  flex: 1 1 40%;
  flex-wrap: wrap;
  align-items: center;
  padding: var(--spacing-medium);

  h1 {
    letter-spacing: 0.05em;
  }
}

.stvlogo {
  flex: 0 0 auto;
  width: 75px;
  height: 50px;
  margin-right: var(--spacing-medium);
  fill: white;
}

.m_home--header--presentation {
  flex: 1 1 60%;
  padding: var(--spacing-small);
  line-height: 1.6;

  a {
    color: inherit;
  }
}

.m_home--newVersion ul {
  margin: 0 0 1em;
  padding-left: 1.2em;
}

@media screen and (max-width: 50rem) {
  .m_home--header--title,
  .m_home--header--presentation {
    flex-basis: 100%;
  }
}

/* LIST */

.m_home--list {
  padding: var(--spacing-small) 0;
}

.m_home--author,
.m_home--listTitle,
.m_home--searchField,
.m_home--message {
  margin: 0 var(--spacing-small);
}

.m_home--author {
  padding: var(--spacing-small) 0 var(--spacing-verysmall);
}

.m_home--listTitle {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--spacing-small);
  padding: var(--spacing-verysmall) 0 var(--spacing-small);
}

.m_home--searchButton {
  display: flex;
  align-items: center;
  gap: 0.2em;
  padding: 0;

  svg {
    width: 0.9em;
    height: 0.9em;
    fill: none;
    stroke: currentColor;
    stroke-width: 2px;
  }

  &.is--active {
    text-decoration: underline;
  }
}

.m_home--searchField {
  max-width: 320px;
  margin-top: var(--spacing-small);
  margin-left: auto;
}

.m_home--message {
  padding: var(--spacing-small) 0;
}

/* CARDS */

.m_home--folders {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
  gap: var(--spacing-medium);
  margin: var(--spacing-medium) var(--spacing-small);
}

.m_home--folders--card {
  min-height: 200px;
  border-radius: var(--radius-button);
}

.m_home--folders--card_createButton {
  display: flex;
  flex-flow: column nowrap;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-small);
  padding: var(--spacing-medium);
  border: 1px dashed var(--c-gris);
  background-color: transparent;
  color: var(--c-noir);
  transition:
    background-color 0.2s,
    border-color 0.2s;

  svg {
    width: 40px;
    height: 40px;
    fill: none;
    stroke: currentColor;
    stroke-miterlimit: 10;
    transition: transform 0.2s;
  }

  &:hover,
  &:focus-visible {
    border-color: var(--c-noir);
    background-color: white;

    svg {
      transform: rotate(90deg);
    }
  }
}

.m_folder {
  position: relative;
  display: flex;
  flex-flow: column nowrap;
  border-top: 4px solid var(--c-noir);
  background-color: white;
  box-shadow: 0 1px 2px rgb(0 0 0 / 8%);
  transition:
    transform 0.2s,
    box-shadow 0.2s;

  // the whole card opens the timeline
  &:has(.m_folder--link:hover) {
    transform: translateY(-2px);
    box-shadow: 0 6px 18px rgb(0 0 0 / 12%);
  }
}

.m_folder--main {
  display: flex;
  flex: 1 1 auto;
  flex-flow: column nowrap;
  gap: var(--spacing-small);
  padding: var(--spacing-medium) var(--spacing-medium) var(--spacing-small);
}

.m_folder--title {
  font-size: 1.35rem;
  line-height: 1.15;
  overflow-wrap: anywhere;
}

.m_folder--link {
  color: inherit;
  text-decoration: none;

  &::after {
    content: "";
    position: absolute;
    inset: -4px 0 0;
    z-index: 1;
  }

  &:focus {
    outline: 0;
  }
  &:focus-visible::after {
    outline: 2px solid var(--c-gris);
    outline-offset: 2px;
  }
}

// right under the title
.m_folder--period {
  margin-top: calc(var(--spacing-small) * -0.5);
  color: var(--c-gris_fonce);
  font-size: var(--font-size-small);
}

.m_folder--description {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  font-size: var(--font-size-small);
  line-height: 1.35;
  white-space: pre-line;
}

.m_folder--tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-verysmall);
}

.m_folder--tag {
  display: inline-flex;
  align-items: center;
  gap: 0.3em;
  padding: 0.1em 0.6em;
  border-radius: 1em;
  background-color: var(--c-gris_tresclair);
  font-size: var(--font-size-small);

  svg {
    width: 0.9em;
    height: 0.9em;
  }
}

.m_folder--tag_open {
  background-color: var(--c-jaune);
}

// the number of medias, and the last change
.m_folder--foot {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0 var(--spacing-small);
  margin: 0 var(--spacing-medium);
  padding: var(--spacing-small) 0;
  border-top: 1px solid var(--c-border);
  font-size: var(--font-size-small);
}

.m_folder--date {
  color: var(--c-gris_fonce);
}

.m_folder svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.3px;
}

// seen by everyone, opened only by its contributors
.m_folder--locked {
  display: flex;
  align-items: center;
  gap: 0.4em;
  padding: var(--spacing-small) var(--spacing-medium);
  background-color: var(--c-gris_tresclair);
  color: var(--c-gris_fonce);
  font-size: var(--font-size-small);

  svg {
    width: 1em;
    height: 1em;
  }

  // logs in, from anywhere on the card
  .m_folder--link {
    text-decoration: underline;
  }
}

.m_folder.is--locked {
  border-top-color: var(--c-gris);
  box-shadow: none;

  .m_folder--main {
    color: var(--c-gris_fonce);
  }
}

// new cahiers fade in
.list-enter-active {
  transition:
    opacity 0.6s,
    transform 0.6s;
}
.list-enter-from {
  opacity: 0;
  transform: translateY(0.5rem);
}
</style>
