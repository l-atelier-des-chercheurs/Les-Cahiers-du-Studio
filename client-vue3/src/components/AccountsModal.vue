<template>
  <!-- For the instance's admins: every account, with what it did (medias,
  timelines it administers or contributes to, last contribution), to find
  the inactive ones and the near-duplicates (after a v2 migration). Each
  can be given a new password, made admin of the instance or not, merged
  into another account, or removed. Opened from the top bars
  (FeedbackButtons.vue). Everything goes through adc-core's routes: the
  server checks the rights. -->
  <BaseModal wide @close="$emit('close')" @submit="$emit('close')">
    <template #header>
      {{ $t("accounts") }}
      <template v-if="authors.length"> · {{ authors.length }}</template>
    </template>

    <div v-if="authors.length" class="m_modal--field m_accounts--tools">
      <!-- Enter would submit the window's form, and close it -->
      <input
        v-model="query"
        type="search"
        @keydown.enter.prevent
        :placeholder="$t('accounts_search')"
        :aria-label="$t('accounts_search')"
      />
      <select v-model="sort" :aria-label="$t('accounts_sort')">
        <option v-for="s in SORTS" :key="s" :value="s">
          {{ $t(`accounts_sort_${s}`) }}
        </option>
      </select>
    </div>

    <p v-if="is_loading && !authors.length" class="m_modal--field">
      {{ $t("loading") }}
    </p>
    <p v-else-if="load_error" class="m_modal--field form-error">
      {{ $t("error_with_code", { code: load_error }) }}
    </p>

    <!-- medias credited to accounts that no longer exist -->
    <p v-if="orphans.length" class="m_modal--field m_accounts--orphans">
      {{
        $t("accounts_orphans", {
          list: orphans.map(([p, n]) => `${slugOf(p)} (${n})`).join(", "),
        })
      }}
    </p>

    <p v-if="authors.length && !rows.length" class="m_modal--field">
      {{ $t("accounts_none_found") }}
    </p>

    <article
      v-for="author in rows"
      :key="author.$path"
      class="m_modal--field m_accounts--item"
      :class="{ 'is--open': open_path === author.$path }"
    >
      <header class="m_accounts--head">
        <span
          class="m_accounts--dot"
          :style="{ '--author-color': authorColor(author.$path) }"
          aria-hidden="true"
        />
        <strong class="m_accounts--name">{{ nameOf(author) }}</strong>
        <span v-if="nameOf(author) !== slugOf(author.$path)" class="is--dim">
          {{ slugOf(author.$path) }}
        </span>
        <span v-if="isAdmin(author)" class="m_accounts--badge">
          {{ $t("accounts_instance_admin") }}
        </span>
        <span v-if="author.$path === token_path" class="m_accounts--badge">
          {{ $t("accounts_you") }}
        </span>
        <button
          type="button"
          class="textLink m_accounts--manage"
          :aria-expanded="open_path === author.$path"
          @click="toggle(author)"
        >
          {{ open_path === author.$path ? $t("close") : $t("accounts_manage") }}
        </button>
      </header>

      <p class="m_accounts--stats">
        <span>{{ $t("files_count", statsOf(author).medias) }}</span>
        <span>
          {{
            statsOf(author).last
              ? $t("accounts_last_contribution", {
                  date: formatDate(statsOf(author).last),
                })
              : $t("accounts_never_contributed")
          }}
        </span>
        <span v-if="author.$date_created">
          {{
            $t("accounts_created", { date: formatDate(author.$date_created) })
          }}
        </span>
        <a v-if="author.email" :href="`mailto:${author.email}`">
          {{ author.email }}
        </a>
      </p>

      <ul v-if="statsOf(author).roles.length" class="m_accounts--roles">
        <li v-for="r in statsOf(author).roles" :key="r.path">
          {{ r.title }}
          <span class="is--dim">
            ·
            {{
              $t(
                r.role === "admin"
                  ? "accounts_role_admin"
                  : "accounts_role_contributor"
              )
            }}
          </span>
        </li>
      </ul>

      <!-- MANAGE -->
      <div v-if="open_path === author.$path" class="m_accounts--manageBox">
        <!-- not a form: the window is one already -->
        <div class="m_accounts--action">
          <label :for="`accounts_password_${slugOf(author.$path)}`">
            {{ $t("accounts_new_password") }}
          </label>
          <div class="m_accounts--row">
            <input
              :id="`accounts_password_${slugOf(author.$path)}`"
              v-model="new_password"
              type="text"
              autocomplete="off"
              @keydown.enter.prevent="setPassword(author)"
            />
            <button
              type="button"
              class="m_accounts--choice"
              :disabled="busy || new_password.length < MIN_PASSWORD_LENGTH"
            >
              @click="setPassword(author)" >
              {{ $t("save") }}
            </button>
          </div>
          <small>
            {{ $t("password_min_length", { n: MIN_PASSWORD_LENGTH }) }}
            {{ $t("accounts_new_password_instructions") }}
          </small>
        </div>

        <div v-if="author.$path !== token_path" class="m_accounts--action">
          <label class="m_modal--check">
            <input
              type="checkbox"
              :checked="isAdmin(author)"
              :disabled="busy"
              @change="setAdmin(author, $event.target)"
            />
            {{ $t("accounts_instance_admin") }}
          </label>
          <small>{{ $t("accounts_instance_admin_instructions") }}</small>
        </div>

        <div v-if="author.$path !== token_path" class="m_accounts--action">
          <label :for="`accounts_merge_${slugOf(author.$path)}`">
            {{ $t("accounts_merge") }}
          </label>
          <div class="m_accounts--row">
            <select
              :id="`accounts_merge_${slugOf(author.$path)}`"
              v-model="merge_into"
              :disabled="busy"
            >
              <option value="" disabled>
                {{ $t("accounts_merge_choose") }}
              </option>
              <option
                v-for="other in mergeTargets(author)"
                :key="other.$path"
                :value="other.$path"
              >
                {{ nameOf(other) }} ({{ slugOf(other.$path) }})
              </option>
            </select>
          </div>
          <small>{{ $t("accounts_merge_instructions") }}</small>
          <div v-if="merge_into" class="m_accounts--confirm">
            <p>
              {{
                $t("accounts_merge_sure", {
                  from: nameOf(author),
                  into: nameOf(byPath[merge_into]),
                  n: statsOf(author).medias,
                })
              }}
            </p>
            <button
              type="button"
              class="m_accounts--choice"
              :disabled="busy"
              @click="merge_into = ''"
            >
              {{ $t("cancel") }}
            </button>
            <button
              type="button"
              class="m_accounts--choice is--danger is--active"
              :disabled="busy"
              @click="merge(author, merge_into)"
            >
              {{ $t("accounts_merge_confirm") }}
            </button>
          </div>
        </div>

        <div v-if="author.$path !== token_path" class="m_accounts--action">
          <div>
            <button
              type="button"
              class="m_accounts--choice is--danger"
              :class="{ 'is--active': confirm_remove }"
              :aria-expanded="confirm_remove"
              :disabled="busy"
              @click="confirm_remove = !confirm_remove"
            >
              {{ $t("accounts_remove") }}
            </button>
          </div>
          <div v-if="confirm_remove" class="m_accounts--confirm">
            <p>
              {{ $t("accounts_remove_sure", { name: nameOf(author) }) }}
              <template v-if="statsOf(author).medias">
                {{ $t("accounts_remove_medias", statsOf(author).medias) }}
              </template>
            </p>
            <button
              type="button"
              class="m_accounts--choice"
              :disabled="busy"
              @click="confirm_remove = false"
            >
              {{ $t("cancel") }}
            </button>
            <button
              type="button"
              class="m_accounts--choice is--danger is--active"
              :disabled="busy"
              @click="remove(author)"
            >
              {{ $t("remove") }}
            </button>
          </div>
        </div>

        <p v-if="progress" class="m_accounts--progress" role="status">
          {{ progress }}
        </p>
        <p v-if="action_error" class="form-error">{{ action_error }}</p>
      </div>
    </article>

    <template #submit_button>{{ $t("close") }}</template>
  </BaseModal>
</template>

<script>
import { mapActions, mapState } from "pinia";
import * as api from "@/adc/api";
import { i18n } from "@/i18n";
import { authorColor } from "@/medias";
import { useNotificationsStore } from "@/stores/notifications";
import { useSessionStore } from "@/stores/session";
import BaseModal from "./BaseModal.vue";

const SORTS = ["name", "recent", "medias"];
// as when creating an account (LoginModal.vue)
const MIN_PASSWORD_LENGTH = 6;

// "Élise" and "elise" match
const normalize = (text) =>
  String(text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const asList = (value) => (Array.isArray(value) ? value : []);

// a list of accounts with one replaced by another, once
const replaced = (list, from, into) => [
  ...new Set(list.map((p) => (p === from ? into : p))),
];

export default {
  components: { BaseModal },
  emits: ["close"],
  data() {
    return {
      SORTS,
      MIN_PASSWORD_LENGTH,
      authors: [],
      // every timeline, with its $files
      cahiers: [],
      // the instance's, as changed here (window.app_infos is read once)
      instance_admins: asList(window.app_infos?.instance_meta?.$admins),
      is_loading: false,
      load_error: "",
      query: "",
      sort: "name",
      // the account whose actions are shown
      open_path: "",
      new_password: "",
      merge_into: "",
      confirm_remove: false,
      busy: false,
      progress: "",
      action_error: "",
    };
  },
  computed: {
    ...mapState(useSessionStore, ["token_path"]),
    byPath() {
      return Object.fromEntries(this.authors.map((a) => [a.$path, a]));
    },
    // by account: medias credited, the last one's date, and its roles
    stats() {
      const stats = {};
      const of = (path) => (stats[path] ??= { medias: 0, last: "", roles: [] });
      for (const cahier of this.cahiers) {
        const title = cahier.title || this.slugOf(cahier.$path);
        for (const path of asList(cahier.$admins))
          of(path).roles.push({ path: cahier.$path, title, role: "admin" });
        for (const path of asList(cahier.$contributors))
          if (!asList(cahier.$admins).includes(path))
            of(path).roles.push({ path: cahier.$path, title, role: "contrib" });
        for (const file of asList(cahier.$files)) {
          const date = String(file.$date_created || file.$date_uploaded || "");
          for (const path of asList(file.$authors)) {
            const s = of(path);
            s.medias++;
            if (date > s.last) s.last = date;
          }
        }
      }
      return stats;
    },
    // [path, count] of medias credited to accounts that don't exist
    orphans() {
      return Object.entries(this.stats)
        .filter(([path, s]) => s.medias && !this.byPath[path])
        .map(([path, s]) => [path, s.medias]);
    },
    rows() {
      const q = normalize(this.query.trim());
      const list = this.authors.filter(
        (a) =>
          !q ||
          [this.nameOf(a), this.slugOf(a.$path), a.email].some((t) =>
            normalize(t).includes(q)
          )
      );
      const byName = (a, b) =>
        normalize(this.nameOf(a)).localeCompare(normalize(this.nameOf(b)));
      const compare = {
        name: byName,
        recent: (a, b) =>
          this.statsOf(b).last.localeCompare(this.statsOf(a).last) ||
          byName(a, b),
        medias: (a, b) =>
          this.statsOf(b).medias - this.statsOf(a).medias || byName(a, b),
      }[this.sort];
      return [...list].sort(compare);
    },
  },
  created() {
    this.load();
  },
  methods: {
    ...mapActions(useNotificationsStore, ["notify"]),
    authorColor,
    slugOf(path) {
      return String(path).split("/").pop();
    },
    nameOf(author) {
      return author?.name || this.slugOf(author?.$path ?? "");
    },
    statsOf(author) {
      return this.stats[author.$path] ?? { medias: 0, last: "", roles: [] };
    },
    isAdmin(author) {
      return this.instance_admins.includes(author.$path);
    },
    mergeTargets(author) {
      return this.authors
        .filter((a) => a.$path !== author.$path)
        .sort((a, b) =>
          normalize(this.nameOf(a)).localeCompare(normalize(this.nameOf(b)))
        );
    },
    toggle(author) {
      this.open_path = this.open_path === author.$path ? "" : author.$path;
      this.new_password = "";
      this.merge_into = "";
      this.confirm_remove = false;
      this.progress = "";
      this.action_error = "";
    },

    // the accounts, and every timeline with its medias: an instance admin
    // can open the private ones too
    async load() {
      this.is_loading = true;
      this.load_error = "";
      try {
        const [authors, cahiers] = await Promise.all([
          api.getFolders("authors"),
          api.getFolders("cahiers"),
        ]);
        this.cahiers = await Promise.all(
          asList(cahiers).map((c) => api.getFolder(c.$path))
        );
        this.authors = asList(authors);
      } catch (err) {
        this.load_error = err.code || err.message || "error";
      } finally {
        this.is_loading = false;
      }
    },

    // runs an action, says how it ended, then loads everything again
    async run(action, success) {
      if (this.busy) return;
      this.busy = true;
      this.action_error = "";
      try {
        await action();
        this.notify(success);
      } catch (err) {
        this.action_error = this.$t("error_with_code", {
          code: err.code || err.message,
        });
      } finally {
        this.busy = false;
        this.progress = "";
        await this.load();
      }
    },

    setPassword(author) {
      const password = this.new_password;
      if (password.length < MIN_PASSWORD_LENGTH) return;
      return this.run(
        async () => {
          await api.updateFolder(author.$path, { $password: password });
          this.new_password = "";
        },
        this.$t("accounts_password_changed", { name: this.nameOf(author) })
      );
    },

    async saveInstanceAdmins(list) {
      await api.updateFolder("", { $admins: list });
      this.instance_admins = list;
      if (window.app_infos?.instance_meta)
        window.app_infos.instance_meta.$admins = list;
    },

    // the box shows the saved state after, refused or not
    async setAdmin(author, checkbox) {
      const is_admin = checkbox.checked;
      const list = is_admin
        ? [...new Set([...this.instance_admins, author.$path])]
        : this.instance_admins.filter((p) => p !== author.$path);
      await this.run(
        () => this.saveInstanceAdmins(list),
        this.$t(is_admin ? "accounts_admin_added" : "accounts_admin_removed", {
          name: this.nameOf(author),
        })
      );
      checkbox.checked = this.isAdmin(author);
    },

    // the timelines' lists ($admins, $contributors) and the instance's
    // admins, with `from` replaced by `into`, or taken out without `into`
    async replaceInLists(from, into) {
      const change = (list) =>
        into ? replaced(list, from, into) : list.filter((p) => p !== from);
      for (const cahier of this.cahiers) {
        const data = {};
        for (const field of ["$admins", "$contributors"])
          if (asList(cahier[field]).includes(from))
            data[field] = change(cahier[field]);
        if (Object.keys(data).length)
          await api.updateFolder(cahier.$path, data);
      }
      if (this.instance_admins.includes(from))
        await this.saveInstanceAdmins(change(this.instance_admins));
    },

    // its medias credited to the other account, its places in the
    // timelines given to it, then the account removed. Stopped by an
    // error: what's done stays done, merging again finishes it
    merge(author, into) {
      const from = author.$path;
      const files = this.cahiers.flatMap((c) =>
        asList(c.$files).filter((f) => asList(f.$authors).includes(from))
      );
      const name = this.nameOf(author);
      const into_name = this.nameOf(this.byPath[into]);
      return this.run(
        async () => {
          for (const [i, file] of files.entries()) {
            this.progress = this.$t("accounts_merge_progress", {
              n: i + 1,
              total: files.length,
            });
            await api.updateFile(file.$path, {
              $authors: replaced(file.$authors, from, into),
            });
          }
          await this.replaceInLists(from, into);
          await api.removeFolder(from);
          this.open_path = "";
        },
        this.$t("accounts_merged", { from: name, into: into_name })
      );
    },

    // taken out of the timelines' lists first; its medias stay credited
    // to it
    remove(author) {
      const name = this.nameOf(author);
      return this.run(
        async () => {
          await this.replaceInLists(author.$path);
          await api.removeFolder(author.$path);
          this.open_path = "";
        },
        this.$t("accounts_removed", { name })
      );
    },

    formatDate(date) {
      const d = new Date(date);
      if (isNaN(d)) return date;
      return d.toLocaleDateString(i18n.global.locale.value, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.m_accounts--tools {
  display: flex;
  gap: var(--spacing-verysmall);

  input {
    flex: 1 1 auto;
  }
  select {
    flex: 0 0 auto;
    width: auto;
  }
}

.m_accounts--orphans {
  font-size: var(--font-size-small);
  color: var(--c-gris_clair);
}

.m_accounts--item {
  padding: var(--spacing-small);
  border-radius: var(--radius-button);
  background-color: rgb(255 255 255 / 6%);

  &.is--open {
    background-color: rgb(255 255 255 / 10%);
  }
}

.m_accounts--head {
  display: flex;
  flex-flow: row wrap;
  align-items: center;
  gap: var(--spacing-verysmall);
}

.m_accounts--dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: var(--author-color);
  box-shadow: 0 0 0 1.5px white;
}

.m_accounts--name {
  overflow-wrap: anywhere;
}

.is--dim {
  color: var(--c-gris_clair);
  font-size: var(--font-size-small);
}

.m_accounts--badge {
  padding: 0.1rem 0.5rem;
  border: 1px solid currentColor;
  border-radius: 2em;
  font-size: var(--font-size-small);
}

.m_accounts--manage {
  margin-left: auto;
  font-size: var(--font-size-small);
}

.m_accounts--stats {
  display: flex;
  flex-flow: row wrap;
  gap: 0.15rem var(--spacing-small);
  margin: var(--spacing-verysmall) 0 0;
  font-size: var(--font-size-small);
  color: var(--c-gris_clair);

  a {
    color: var(--c-jaune);
    overflow-wrap: anywhere;
  }
}

.m_accounts--roles {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-verysmall);
  margin: var(--spacing-verysmall) 0 0;
  padding: 0;
  list-style: none;

  li {
    padding: 0.1rem 0.6rem;
    border-radius: 999px;
    background-color: var(--c-noir);
    font-size: var(--font-size-small);
  }
}

.m_accounts--manageBox {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-small);
  margin-top: var(--spacing-small);
  padding-top: var(--spacing-small);
  border-top: 1px solid rgb(255 255 255 / 15%);
}

.m_accounts--action {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;

  small {
    color: var(--c-gris_clair);
  }
}

.m_accounts--row {
  display: flex;
  gap: var(--spacing-verysmall);

  input,
  select {
    flex: 1 1 auto;
  }
}

.m_accounts--confirm {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-verysmall);

  p {
    flex: 1 0 100%;
    margin: 0;
  }
}

.m_accounts--progress {
  margin: 0;
  font-size: var(--font-size-small);
}

// as the timeline settings' choices
.m_accounts--choice {
  margin: 0;
  padding: 0.25rem 0.6rem;
  border: 1px solid var(--c-gris_fonce);
  border-radius: var(--radius-button);
  font-size: var(--font-size-small);
  line-height: 1.25;
  color: white;

  &:hover {
    border-color: var(--c-gris_clair);
  }
  &:disabled {
    opacity: 0.5;
  }
  &.is--danger {
    border-color: var(--c-rouge);
  }
  &.is--danger.is--active {
    background-color: var(--c-rouge);
    color: white;
  }
}
</style>
