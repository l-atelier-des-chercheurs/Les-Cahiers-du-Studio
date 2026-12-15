# Migration v2 → v3

État au 15 décembre 2026. Trois instances v2, lues en lecture seule par leur API socket.io, avec un compte admin : toutes les timelines, privées comprises, sont comptées.

## Périmètre

- **La Manufacture : migrée.** 8 timelines sur 9 ont reçu des médias depuis 2025, dont 914 en 2026. Le dernier import date du 24 novembre 2026. C'est aussi le cas le plus simple : elle n'utilise ni mot de passe de timeline pour modifier, ni média public dans une timeline privée, ni l'ancien format d'auteur, et ses discussions sont vides.
- **Studio-Théâtre de Vitry : pas migré.** La structure n'utilise plus les cahiers : 3 timelines actives depuis 2025, et presque plus d'imports depuis 2024.
- **L'Atelier des Chercheurs : archivé.** Aucune timeline ne justifie une migration, y compris « Expérimentation Archive Vivante / ainsi parlait / fédération APCP », pourtant active jusqu'au 14 décembre 2026. La v2 passe en lecture seule, avec un message qui invite à passer à la v3.

- **Utilisateurs de la v2 Electron** : un assistant d'import dans l'application v3 Electron, avec le même moteur (voir « Utilisateurs Electron »).

Archiver une instance : garder une copie complète de son dossier de contenu, et laisser la v2 en ligne en lecture seule tant qu'on en a besoin.

## Décisions prises (15 décembre 2026)

- **Compte-rendus** : migrés en médias texte, à leur date, avec leur titre en tête.
- **Mot de passe de timeline** : un compte partagé joue ce rôle en v3. Pas de mot de passe par cahier pour l'instant. Rien à faire pour la Manufacture : aucune de ses timelines ne demande de mot de passe pour être modifiée.
- **Ancien format d'auteur** (`[{name}]`, 2019-2021) : abandonné. Absent de la Manufacture.
- **Médias publics dans une timeline privée** : fonctionnalité laissée de côté. Aucun cas à la Manufacture.
- **Couleur des repères** : à ajouter en v3 (voir `TODO.md`) et reprise par la migration.
- **Mots de passe des comptes** : reprise des hachages v2, vérifiés à la connexion puis réenregistrés en scrypt (voir « Mots de passe des comptes »).
- **Taille des tuiles** : `w` et `h` sont copiés tels quels, sans conversion. La v2 et la v3 utilisent la même grille : en v2, une case de 40 px plus 4 px d'espace ; en v3, 36 px plus 4 px. Les valeurs de la Manufacture vont de 2 à 12, ce que la v3 accepte (de 2 à 16 en largeur). Les médias sans taille (tous ceux de `sarah-calcine`) prennent la taille par défaut de la v3, 4 × 4.
- **Tri** : on migre tout, comptes inactifs compris.
- **Fuseau horaire** : les dates v2 sont à l'heure de Zurich, heure d'été comprise. Vérifié en comparant la date d'import de 3 médias avec l'horodatage UTC de leur vignette (`?v=`). Le script les convertit en ISO UTC avec le fuseau `Europe/Zurich`.
- **Adresses** : une timeline v2 est à `https://<domaine>/<slug>`, et un cahier v3 aussi. En gardant le domaine et les slugs, les liens déjà partagés continuent de marcher.
- **Comptes presque homonymes** : rien à faire, adc-core compare les noms à l'identique.

## État des lieux

|                                      | La Manufacture                     | Studio-Théâtre de Vitry      | L'Atelier des Chercheurs               |
| ------------------------------------ | ---------------------------------- | ---------------------------- | -------------------------------------- |
| Adresse                              | lescahiersdelamanufacture.ch       | les-cahiers.studiotheatre.fr | les-cahiers.latelier-des-chercheurs.fr |
| Version                              | 2.5.10-dev                         | 2.5.9-dev                    | 2.5.10-dev                             |
| Timelines                            | 9, dont 5 privées                  | 50, dont 18 privées          | 58, dont 24 privées                    |
| Timelines actives depuis 2025        | 8                                  | 3                            | 6                                      |
| Médias                               | 1 662                              | 6 185                        | 3 232                                  |
| Comptes                              | 61 (3 admins)                      | 202 (2 admins)               | 55 (1 admin)                           |
| Comptes sans aucun média ni timeline | 18                                 | 105                          | 19                                     |
| Discussions (messages)               | 34 (0)                             | 85 (4)                       | 138 (25)                               |
| Stop-motions (images)                | 0                                  | 1 (3)                        | 4 (23)                                 |
| Années d'import                      | 2021-2026, dont 914 médias en 2026 | 2018-2026, surtout 2019-2023 | 2018-2026, surtout 2019-2022           |

Types de médias :

| Type v2                  | Manufacture | Studio-Théâtre | Atelier |
| ------------------------ | ----------- | -------------- | ------- |
| image                    | 1 043       | 2 530          | 1 932   |
| texte                    | 140         | 2 892          | 789     |
| repère                   | 80          | 205            | 298     |
| son                      | 226         | 107            | 16      |
| vidéo                    | 52          | 116            | 36      |
| PDF (`document`)         | 82          | 143            | 55      |
| lien (`embed`)           | 16          | 67             | 50      |
| autre fichier            | 16          | 84             | 30      |
| introduction             | 5           | 14             | 10      |
| compte-rendu (`writeup`) | 2           | 27             | 16      |

Extensions rencontrées, en plus des images, sons et vidéos courants : tif/tiff, webp, gif, svg, heic, webm, amr, docx/doc/odt, xlsx, pages, key, indd, ai, zip, stl, ics.

## Fonctionnalités utilisées de facto

Chiffres dans l'ordre : Manufacture ; Studio-Théâtre ; Atelier.

| Fonctionnalité v2                                                                  | Usage                                                   | En v3                               | Pour la migration                                                  |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------ |
| Date sur la timeline différente de la date de création                             | 1 451 ; 3 378 ; 2 115 médias                            | Oui (`date_timeline`)               | Reprise.                                                           |
| Taille des tuiles (`w`, `h`)                                                       | 759 ; 4 514 ; 2 515 médias                              | Oui, autre échelle                  | Reprise telle quelle : même grille.                                |
| Légende                                                                            | 571 ; 1 563 ; 779 médias                                | Oui                                 | Reprise.                                                           |
| Auteurs d'un média                                                                 | 534 ; 3 799 ; 1 469 médias                              | Oui (`$authors`)                    | Reprise. L'ancien format (`[{name}]`) est abandonné.               |
| Mots-clés                                                                          | 440 ; 447 ; 216 médias ; 40, 80, 55 mots-clés distincts | Oui, sans filtre                    | Reprise. Le filtre par mot-clé de la v2 n'existe pas encore en v3. |
| Repères avec libellé                                                               | 73/80 ; 90/205 ; 169/298                                | Oui                                 | Reprise.                                                           |
| Couleur des repères                                                                | 6 ; 49 ; 87 (rouge, jaune, orange, bleu, violet, vert)  | Dans le schéma, pas encore utilisée | Reprise. À ajouter en v3 (`TODO.md`).                              |
| Repère « replié » (`collapsed`)                                                    | 0 ; 61 ; 115                                            | Non                                 | Rien à faire pour la Manufacture.                                  |
| Introduction de la timeline                                                        | 5 ; 14 ; 10, souvent vides                              | `description` du cahier             | Reprise quand elle a du texte.                                     |
| Compte-rendu (`writeup`)                                                           | 2 (vides) ; 27 ; 16                                     | Non                                 | Migré en média texte.                                              |
| Timeline privée                                                                    | 5 ; 18 ; 24                                             | Oui (`$status: private`)            | Reprise.                                                           |
| Média public dans une timeline privée                                              | 0 ; 50 ; 15                                             | Non                                 | Laissé de côté.                                                    |
| Modification protégée par un mot de passe de timeline                              | 0 ; 15 ; 22 timelines                                   | Non                                 | Un compte partagé joue ce rôle. Rien à faire pour la Manufacture.  |
| Modification réservée aux auteurs de la timeline                                   | 8 ; 5 ; 4                                               | Oui (`$admins`, `$contributors`)    | Reprise.                                                           |
| Ouverte à tous                                                                     | 1 ; 30 ; 32                                             | Oui (`$contributors: "everyone"`)   | Reprise.                                                           |
| Dates de début et de fin de timeline                                               | début partout ; fin : 0, 1, 1                           | Oui                                 | Reprise.                                                           |
| Lien qui ouvre une page externe au clic                                            | 0 ; 0 ; 7                                               | Non                                 | Rien à faire pour la Manufacture.                                  |
| Lien sous forme de code d'intégration (`<iframe>`)                                 | 1 ; 0 ; 7                                               | Non, la v3 attend une URL           | Extraire l'URL du code.                                            |
| Discussions                                                                        | 0 ; 4 ; 25 messages                                     | Hors périmètre                      | Rien à faire pour la Manufacture : ses 34 discussions sont vides.  |
| Stop-motions                                                                       | 0 ; 1 ; 4                                               | Hors périmètre                      | Rien à faire pour la Manufacture.                                  |
| Couleur choisie pour un compte                                                     | 57/61 ; 171/202 ; 40/55                                 | Non : la couleur vient du nom       | Abandonnée.                                                        |
| Infos sur l'appareil, position verticale libre (`y`), ancienne position (`t`, `l`) | —                                                       | Non                                 | Abandonnées.                                                       |
| Case « public » sur un média                                                       | 393 ; 81 ; 68                                           | Non                                 | Abandonnée.                                                        |
| E-mail sur les comptes                                                             | aucun                                                   | Facultatif                          | Rien à reprendre.                                                  |

Mise en forme des textes : paragraphes, retours à la ligne, listes, italique, souligné, titres h1 à h5, liens, gras. Aucune image. La v3 garde le HTML (éditeur Quill, comme la v2) : vérifier qu'elle affiche et conserve le souligné et les titres h4 et h5.

## Où sont les textes en v2

Le texte d'un média texte, d'un repère, d'un lien, d'une introduction ou d'un compte-rendu n'est jamais dans sa fiche (`<fichier>.txt`). Il est dans le fichier du média, un `.md`, à côté de la fiche. L'éditeur collaboratif (ShareDB) ne garde rien de son côté : il tient le texte en mémoire pendant qu'on écrit, puis le client l'enregistre dans ce fichier.

Les anciennes introductions du Studio-Théâtre ont un fichier sans extension. L'API ne renvoie pas leur texte, mais il est très probablement dans ce fichier. Seule une copie du disque permet de le vérifier. Le Studio-Théâtre n'étant pas migré, la question ne se pose pas. À la Manufacture, les 5 introductions sont des `.md` et l'API renvoie bien leur texte : rien ne se perd.

## La Manufacture en détail

| Timeline (slug)                                   | Médias | Visible par | Modifiable par     | Dernier import |
| ------------------------------------------------- | ------ | ----------- | ------------------ | -------------- |
| Rêver sous l'Urgence Climatique (`sarah-calcine`) | 790    | tous        | tous, aucun auteur | 13/11/2026     |
| une danse ancienne - Lausanne                     | 505    | tous        | 7 auteurs          | 24/11/2026     |
| Diversity in Higher Dance Education               | 160    | tous        | 17 auteurs         | 02/07/2025     |
| Paysage vocal en mouvement                        | 72     | ses auteurs | 1 auteur           | 03/07/2026     |
| Mouvements engagés                                | 71     | tous        | 5 auteurs          | 17/11/2025     |
| Les voix du mouvement dansé                       | 38     | ses auteurs | 3 auteurs          | 26/11/2024     |
| Test                                              | 21     | ses auteurs | 4 auteurs          | 10/02/2026     |
| Danser pour demain                                | 4      | ses auteurs | 7 auteurs          | 17/11/2025     |
| Dire la terre                                     | 1      | ses auteurs | 4 auteurs          | 03/07/2025     |

À la Manufacture, il y a aussi :

- **5 introductions**, dont 2 avec du texte : `sarah-calcine` (environ 1 450 caractères) et `test` (environ 1 300).
- **2 compte-rendus**, tous deux vides : ne pas les migrer.
- **1 lien** enregistré sous forme de code d'intégration.
- **80 repères**, dont 6 rouges.
- **61 comptes**, dont 3 admins. 15 ont ajouté au moins un média ; 18 n'ont ni média ni timeline.
- **2 comptes presque au même nom** (`delia` « délia Krayenbühl » et `delia-krayenbuhl` « Délia Krayenbuhl ») : acceptés tous les deux en v3, qui compare les noms à l'identique.
- **1 média** rattaché à un compte supprimé (`ana`) : mettre le nom en `$credits`.
- **Une timeline `une-danse-ancienne`** qui a un mot de passe, sans effet puisqu'elle est déjà réservée à ses auteurs : le mot de passe est abandonné.

## Méthode

Le script travaille sur **une copie du dossier de contenu v2**, prise sur le serveur (par exemple avec rsync), et pas par l'API : l'API ne donne pas les fichiers. Il écrit dans un dossier de contenu v3 neuf, sans jamais modifier la copie v2.

Format v2, sur disque :

- `<slug>/meta.txt` : la fiche de la timeline.
- `<slug>/<fichier>` et `<slug>/<fichier>.txt` : un média et sa fiche.
- Textes, repères, liens, introductions et compte-rendus : un fichier `.md` qui contient leur texte (du HTML, l'URL ou le code d'intégration pour un lien).
- `_authors/<slug>/meta.txt` : les comptes. `_chats/` : les discussions.
- Format des fiches : Kirby (`Champ: valeur`, blocs séparés par `----`), lu par `parsedown`.

Format v3 : `cahiers/<slug>/meta.txt`, puis `<fichier>` et `<fichier>.meta.txt` en TOML. Voir un cahier existant d'adc-core.

## Correspondance des champs

### Timeline → cahier (`cahiers/<slug>/meta.txt`)

| v2                             | v3                                | Remarque                                                                                                                                             |
| ------------------------------ | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| dossier `<slug>`               | dossier `<slug>`                  | Garder le même slug, pour que les adresses restent les mêmes. Vérifier qu'aucun slug n'est réservé en v3 (`test` ?).                                 |
| `name`                         | `title`                           | Doit être unique en v3. C'est le cas.                                                                                                                |
| média `introduction`           | `description`                     | Du HTML : à convertir selon ce que la v3 affiche. Ignorer les introductions vides.                                                                   |
| `start`                        | `start`                           | Date seule en v3 (type `date`).                                                                                                                      |
| `end`                          | `end`                             |                                                                                                                                                      |
| `created`                      | `$date_created`                   |                                                                                                                                                      |
| `date_modified`                | `$date_modified`                  |                                                                                                                                                      |
| `authors` `[{slugFolderName}]` | `$admins` `["authors/<slug>"]`    | En v2, les auteurs ont tous les droits sur la timeline. Voir les décisions ouvertes.                                                                 |
| `viewing_limited_to`           | `$status`                         | `everybody` → `public` ; vide ou `only_authors` → `private`.                                                                                         |
| `editing_limited_to`           | `$contributors`                   | `everybody` → `"everyone"`, avec un admin de l'instance dans `$admins`, car un cahier en garde toujours un (`sarah-calcine`). `only_authors` → `[]`. |
| `password`                     | —                                 | Abandonné.                                                                                                                                           |
| —                              | `$files_count`, `$date_last_file` | À calculer, ou à laisser recalculer par adc-core. À vérifier.                                                                                        |

### Médias, selon le type

| Type v2                               | Type v3 (`$type`) | Fichier v3                                                                                                                       |
| ------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `image`                               | `image`           | Copié tel quel. Vérifier les vignettes des tiff et du heic.                                                                      |
| `video`                               | `video`           | Copié.                                                                                                                           |
| `audio`                               | `audio`           | Copié.                                                                                                                           |
| `document` (pdf)                      | `pdf`             | Copié.                                                                                                                           |
| `other`                               | `other`           | Copié.                                                                                                                           |
| `text` (`.md` contenant du HTML)      | `text`            | `.md` copié tel quel : la v3 stocke aussi du HTML dans un `.md`.                                                                 |
| `writeup` (`.md` contenant du HTML)   | `text`            | `.md` copié, avec son titre (`name`) en tête, en `<h1>`. Ignorer les compte-rendus vides.                                        |
| `embed`                               | `url`             | Un `.txt` contenant l'URL, comme `createEmbed`. Pour un code d'intégration, en extraire l'URL. L'aperçu est refait par adc-core. |
| `marker` (`.md` contenant le libellé) | `marker`          | Pas de fichier, seulement un `.meta.txt`. Le libellé va dans `caption`.                                                          |
| `introduction`                        | —                 | Va dans la `description` du cahier.                                                                                              |
| fiche sans fichier (`_isAbsent`)      | —                 | Ignorée.                                                                                                                         |

### Médias, champs (`<fichier>.meta.txt`)

| v2                                                                                                                                 | v3                              | Remarque                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------- |
| `date_timeline`                                                                                                                    | `date_timeline`                 |                                                                            |
| `date_created`                                                                                                                     | `$date_created`                 |                                                                            |
| `date_upload`                                                                                                                      | `$date_uploaded`                |                                                                            |
| `date_modified`                                                                                                                    | `$date_modified`                |                                                                            |
| `media_filename`                                                                                                                   | `$media_filename`               |                                                                            |
| `type`                                                                                                                             | `$type`                         | Voir le tableau précédent.                                                 |
| `caption`                                                                                                                          | `caption`                       |                                                                            |
| `keywords` `[{title: "…"}]`                                                                                                        | `keywords` `["…"]`              | Ignorer les mots-clés vides et les valeurs qui ne sont pas des listes.     |
| `authors` `[{slugFolderName}]`                                                                                                     | `$authors` `["authors/<slug>"]` | Un compte supprimé : son slug en `$credits`. Tout autre format est ignoré. |
| `color`                                                                                                                            | `color`                         | Seulement si autre que blanc.                                              |
| `w`, `h`                                                                                                                           | `w`, `h`                        | Copiés tels quels (même grille).                                           |
| —                                                                                                                                  | `$status = "public"`            | Mis sur chaque média, comme le fait la v3 à la création.                   |
| `public`, `collapsed`, `y`, `t`, `l`, `ratio`, `duration`, `file_meta`, `device_infos`, `original_media_filename`, `id`, vignettes | —                               | Abandonnés, ou recalculés par adc-core (`$infos`, vignettes).              |
| `action_on_tile_click`, `url_to_open_in_new_tab`, `enable_chat_link`, `metaFileName`                                               | —                               | Abandonnés.                                                                |

### Comptes (`authors/<slug>/meta.txt`)

| v2                                                            | v3                                          | Remarque                                              |
| ------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------- |
| dossier `<slug>`                                              | dossier `<slug>`                            | Garder le slug, puisque les médias y renvoient.       |
| `name`                                                        | `name`                                      | Doit être unique en v3, à l'identique : c'est le cas. |
| `password` (bcrypt)                                           | `$password_v2` (proposé)                    | Voir « Mots de passe des comptes ».                   |
| `role: admin`                                                 | `$admins` de l'instance (`meta.txt` racine) |                                                       |
| `role: contributor` / `participant`                           | —                                           | Compte ordinaire.                                     |
| `date_created`                                                | `$date_created`                             |                                                       |
| `email`, `color`, `nfc_tag`, `last_messages_read_in_channels` | —                                           | Vides ou abandonnés.                                  |

## Mots de passe des comptes

En v2, le navigateur ne transmet pas le mot de passe lui-même. Il envoie une empreinte courte, calculée par `hashCode()`. Le serveur compare cette empreinte au hachage bcrypt enregistré dans la fiche du compte. La v3 (adc-core) hache les mots de passe en scrypt : on ne peut pas passer de l'un à l'autre sans connaître le mot de passe.

Ce que je propose, et qui marche sur n'importe quel VPS : les hachages v2 sont de simples textes dans les fiches des comptes, copiés avec le reste du contenu. La vérification se fait en JavaScript (`bcryptjs`, sans module compilé) : l'ancien serveur n'est pas nécessaire.

1. La migration copie le hachage v2 dans un champ à part, `$password_v2`, et laisse `$password` vide.
2. Une option générique d'adc-core (par exemple `legacy_v2_passwords`) : à la connexion, si le compte n'a que `$password_v2`, adc-core vérifie `bcrypt.compare(hashCode(mot de passe), $password_v2)`. Si c'est bon, il enregistre le mot de passe en scrypt dans `$password` et efface `$password_v2`.
3. adc-core ne doit jamais renvoyer `$password_v2` au client, comme `$password`.
4. Durée limitée : l'empreinte de la v2 est faible (32 bits). Après quelques mois, effacer les `$password_v2` qui restent. Un admin redonne alors un mot de passe aux personnes qui ne se sont pas reconnectées.

Personne n'a rien à faire : chacun se connecte avec son mot de passe habituel. L'autre solution consiste à créer de nouveaux mots de passe et à les transmettre aux 61 comptes un par un, puisqu'aucun n'a d'e-mail.

## Décision ouverte

**Auteurs d'une timeline** : en v2, ils ont tous les droits sur elle (réglages, accès, suppression). Je propose d'en faire tous des **admins** du cahier : c'est fidèle à la v2, et personne ne perd un droit. Ils pourront ensuite passer certains en contributeurs. L'autre choix serait un admin par timeline (le créateur, ou l'auteur qui a ajouté le plus de médias) et les autres en contributeurs. Mais il faudrait choisir, timeline par timeline, qui garde la main : jusqu'à 17 auteurs pour « Diversity in Higher Dance Education ».

## Utilisateurs Electron

Les personnes qui utilisent la v2 en application (Electron) ont leurs contenus dans `~/Documents/les-cahiers`. La v3 les range dans `~/Documents/les-cahiers-du-studio` : les deux dossiers ne se mélangent pas, et la v2 reste utilisable pendant la transition. adc-core refuse déjà un dossier v2 comme dossier de contenu v3 : sans `$content_app` dans son `meta.txt`, il le classe « incompatible ».

### Un seul moteur

Le moteur de migration est un module, et non un script isolé. Il sert de deux façons :

- **sur un serveur** (La Manufacture) : une commande qui l'appelle ;
- **dans l'application** : un assistant qui affiche son rapport, puis lance la copie.

Le rapport « à blanc » (chaque timeline, ses médias, ce qui sera repris ou ignoré) devient la liste à cocher de l'assistant. Il faut donc écrire le script de la Manufacture en module dès le départ.

### L'assistant

1. **Accueil** : au premier lancement, une fenêtre présente le logiciel. Elle propose l'import si un dossier v2 est détecté. On peut passer cette étape : l'import reste accessible ensuite, depuis l'accueil ou les réglages (« Importer depuis Les Cahiers v2 »).
2. **Détection** :
   - chercher d'abord `~/Documents/les-cahiers` ;
   - proposer un bouton « Choisir un dossier » ;
   - reconnaître un dossier v2 à son contenu et non à son nom : des sous-dossiers avec un `meta.txt` au format Kirby (`Start:`, `Viewing_limited_to:`…), et souvent `_authors/` et `_chats/`.
3. **Liste des contenus** : une ligne par timeline, avec son nom, son nombre de médias, son poids, sa dernière activité et son accès (privée ou publique). Tout est coché par défaut, et chaque timeline peut être décochée.
   - Les comptes sont tous repris, sans case à cocher : c'est léger.
   - Ce qui ne passe pas (discussions, stop-motions) est signalé, sans case.
   - Une timeline déjà importée est grisée, avec la mention « déjà importée ».
4. **Destination** :
   - afficher le dossier de contenu v3 actuel, sans le rechoisir ici : il se change dans les réglages de stockage d'adc-core ;
   - afficher la place nécessaire et la place libre, car l'import **copie** les fichiers.
5. **Import** : la progression timeline par timeline, et un bouton pour annuler. À la fin, un résumé, puis l'accueil de la v3 avec les cahiers importés.

### Règles

- **Copier, jamais modifier** le dossier v2.
- **Importer dans le contenu v3 existant**, puisque la personne a peut-être déjà commencé à utiliser la v3. Un slug ou un titre déjà pris reçoit un suffixe.
- **Marquer chaque cahier importé**, par exemple avec `$imported_from_v2` (le dossier et le slug d'origine). Un nouvel import le reconnaît, au lieu de créer un doublon.
- **Pas de cahier à moitié importé** : chaque timeline est écrite dans un dossier temporaire, puis renommée une fois complète. Une coupure ou une annulation ne laisse rien derrière elle.
- **Vignettes** : refaites ensuite par adc-core, au fil de l'eau.
- **Mots de passe des comptes** : la même vérification qu'en ligne (`$password_v2`).
- **Timelines protégées par un mot de passe** : la règle décidée (un compte partagé joue ce rôle). Sur une installation personnelle, on peut aussi simplement ignorer ces mots de passe.

## Chantier

1. **Accès** : obtenir une copie du dossier de contenu de la Manufacture (rsync depuis le serveur).
2. **Trancher** la décision ouverte.
3. **Adapter la v3 et adc-core** :
   - connexion avec un mot de passe v2 (adc-core) ;
   - couleur des repères (`TODO.md`) ;
   - affichage du souligné et des titres h4 et h5 dans les textes.
4. **Moteur de migration**, écrit en module pour servir aussi à l'assistant Electron, et appelé par `scripts/migrate-v2.js --from <copie v2> --to <dossier v3>` :
   - un mode « à blanc » qui produit un rapport (comptes, types, fichiers manquants, champs ignorés, données à nettoyer) ;
   - le même rapport à la fin d'une vraie migration.
5. **Vérification** : lancer la v3 en local sur le résultat, et comparer chaque timeline avec la v2 (nombre de médias, dates, repères, légendes, mots-clés, tailles).
6. **Bascule** :
   - passer la v2 en lecture seule ;
   - refaire la copie et relancer la migration ;
   - installer la v3 sur le VPS et y brancher le domaine `lescahiersdelamanufacture.ch` ;
   - garder la v2 archivée.
7. **Archivage** du Studio-Théâtre et de l'Atelier des Chercheurs : une copie complète de chaque dossier de contenu. Leur v2 reste en ligne en lecture seule ; celle de l'Atelier affiche un message qui invite à passer à la v3.
8. **Assistant d'import Electron**, avec l'application v3 Electron : il réutilise le moteur de l'étape 4.
