import{p as e}from"../build.js";import{t}from"./i18n-CAIWxjkl.js";import{n}from"./markdown-utI3NjUR.js";import{N as r,Tt as i,d as a,f as o,g as s,i as c,j as l,l as u,t as d}from"./_plugin-vue_export-helper-DEwKEnfU.js";var f=`# Nouveautés

Ce qui change pour les personnes qui utilisent les Cahiers, de la version la plus récente à la plus ancienne. L’appli affiche les nouveautés depuis la dernière version utilisée dans le navigateur.

Écrire les nouveautés sous « À venir » au fil de l’eau : \`npm version\` remplace ce titre par le numéro et la date de la version.

## À venir

## 3.1.1-alpha.2 — 2026-12-18

- Envoi de fichiers sur un réseau faible (la 5G d’un téléphone en résidence) : quand la connexion coupe pendant l’envoi, il reprend de lui-même, jusqu’à 3 fois, après une courte pause. La fenêtre d’import affiche « essai 2/4 ». Si ça échoue encore, le message dit que c’est la connexion et propose de réessayer plus tard, en Wi-Fi.
- Sites web : un site s’ajoute en 3 secondes environ, le temps d’en faire l’aperçu, au lieu d’une dizaine. Un site qui ne répond pas ne bloque plus l’ajout pendant plusieurs minutes. Les sites en \`http://\` dont la version \`https\` est cassée ont maintenant un aperçu. Sans aperçu, la tuile affiche « WWW » au lieu de « TXT ».
- Timeline : le bouton de lecture d’un son ou d’une vidéo reste cliquable au-dessus des poignées pour redimensionner la tuile.
- Import de fichiers : les dates et les légendes choisies sont enregistrées en fermant la fenêtre, avec « Terminer ». La timeline ne bouge plus derrière pendant qu’on les règle, et la date personnalisée se tape sans être interrompue. Elles sont aussi enregistrées quand on quitte l’onglet ou qu’on passe à une autre appli sur téléphone : rien ne se perd si le navigateur ferme la page.
- Timeline et grille : un bouton « Filtrer » n’affiche que les médias de certains auteurs, avec certains mots-clés, ou de certains types. Chaque choix dit combien de médias il montre. Les repères restent affichés. Le filtre est dans l’adresse de la page : un lien partagé montre la même sélection.
- Administrateurs de l’instance : un bouton « Comptes » liste tous les comptes, avec une recherche et un tri. Pour chacun : ses médias, sa dernière contribution et ses timelines. On peut lui donner un nouveau mot de passe, le nommer admin de l’instance, le fusionner dans un autre compte (pour un doublon) ou le supprimer.
- Sécurité : un mot de passe changé par un admin déconnecte maintenant la personne de tous ses appareils. Avant, c’était l’admin qui était déconnecté de ses autres appareils.

## 3.1.1-0 — 2026-12-05

- Chaque média a sa propre adresse : la partager ouvre le cahier et ce média. « Copier le lien » dans la fenêtre du média la met dans le presse-papiers. Le bouton retour du navigateur, ou le geste retour sur téléphone, ferme le média.
- Les cahiers privés apparaissent dans la liste de l’accueil, pour tout le monde, mais seuls leurs contributeurs peuvent les ouvrir. Déconnecté, leur bouton propose de se connecter.
- Le lien d’un cahier privé, ou d’un de ses médias, ouvert sans y avoir accès : un message le dit, avec de quoi se connecter (ou changer de compte). Une fois connecté, le cahier s’ouvre, et le média du lien aussi.
- Administrateurs : dans les retours reçus, chacun peut être marqué comme traité. Il se replie alors sur une ligne, que l’on peut déplier, avec qui l’a traité et quand. Le titre de la liste compte ceux qui restent à traiter. C’est enregistré sur le serveur : tous les administrateurs le voient.

## 3.1.0 — 2026-11-30

- Timeline : elle s’ouvre vite même quand un média a une date très éloignée des autres (une date de fichier en 1970, une faute de frappe dans l’année).
- Une date tapée loin des autres médias du cahier (plus de 10 ans avant ou après, ou loin d’aujourd’hui dans un cahier vide) est confirmée avant d’être enregistrée : « Cette date est en 25, 2000 ans avant les autres médias du cahier. » On peut la garder ou la corriger. Une fois un média à cette époque, les suivants ne sont plus signalés : une timeline de la Gaule romaine ne demande qu’une fois.

## 3.1.0-alpha.19 — 2026-11-25

- Créer son compte, depuis la fenêtre de connexion : un nom, un e-mail et un mot de passe, et le code d’invitation s’il y en a un.
- Toute personne qui a un compte peut créer ses cahiers.
- Un crayon à côté du titre d’un cahier ouvre ses réglages, pour ses admins : titre, description, début et fin de la timeline, accès (privé, public, ouvert à tous), admins et contributeurices, et suppression du cahier. L’adresse du cahier ne change pas avec son titre.
- Les médias ajoutés par d’autres personnes depuis la dernière visite sont entourés de vert, comme ceux qu’on ajoute soi-même, jusqu’à ce qu’on les ouvre ou qu’on les survole. À la première visite d’un cahier, rien n’est signalé. Ce suivi est propre à chaque navigateur.
- Dans la barre du haut, « 12 nouveaux » compte les médias entourés de vert. Chaque clic mène au suivant, du plus anciennement ajouté au plus récent, et le compte comme vu sans avoir à l’ouvrir.

## 3.1.0-alpha.18 — 2026-11-20

- « Prototype TAV » devient « Vos retours » : on y signale un bug, propose une idée ou une amélioration, même sans compte, et on y retrouve les nouveautés à tester et la présentation du prototype. Cette présentation ne s’ouvre plus qu’à la première visite. Les admins lisent les retours reçus depuis la barre du haut.
- Après une mise à jour, l’appli le signale et présente ses nouveautés depuis la dernière version utilisée. Si la mise à jour a lieu pendant qu’une page est ouverte, elle propose de recharger la page.
- Visionneuse 3D pour les fichiers STL et OBJ, dans la fenêtre du média : faire tourner, zoomer, déplacer le modèle. Les contributeurices peuvent faire de la vue choisie l’aperçu du fichier.
- Fenêtre d’un média : la colonne d’informations se replie (le choix est gardé pour toutes les fenêtres), la position du média sur la timeline s’affiche entre les flèches (3 / 12), et le passage d’un média à l’autre est plus doux.
- Fenêtre d’un média : les images transparentes s’affichent sur fond blanc, comme dans la timeline ; « Charger le PDF » et « Ouvrir le site » sont un même grand bouton au centre de l’aperçu.
- Fenêtre d’un média : le champ légende s’agrandit avec la légende, jusqu’à 8 lignes.
- Cliquer sur le fond d’une fenêtre la ferme, comme la croix, qui se met en évidence quand on survole le fond.
- La tuile d’un média s’agrandit à l’ouverture de sa fenêtre et reprend sa taille à la fermeture ; après avoir parcouru les médias avec les flèches, la timeline revient au dernier média vu.
- Tuiles : la légende complète s’affiche au survol de sa première ligne ; les PDF, sites web et fichiers 3D sont signalés en bas à gauche ; le bouton de lecture est plus petit et la durée ne s’affiche que pendant la lecture.
- Grille : un curseur pour régler la taille des tuiles.
- « Lien » devient « Site web », avec un pictogramme de globe dans le menu +.
- Repère : sa date et son heure peuvent être changées au moment de l’ajouter. Les repères ne sont plus signalés comme nouveaux.
- Un média non vu est considéré comme vu après 2 secondes de survol.

## 3.1.0-alpha.16 — 2026-11-20

- Capture de son : jusqu’à 10 minutes, et un lien pour télécharger l’enregistrement sur son appareil.
- Fenêtres d’ajout : un indicateur montre l’avancée de l’envoi.

## 3.1.0-alpha.15 — 2026-11-20

- Import : des aperçus plus légers, et les fichiers choisis sont gardés si la connexion coupe pendant le choix.

## 3.1.0-alpha.14 — 2026-11-19

- Son : la fenêtre n’affiche que le lecteur, avec un aperçu réduit sur mobile.
- Fenêtre d’un média : plus de zoom au clic sur l’image.
- La page se recharge d’elle-même quand une partie de l’appli manque après une mise à jour.

## 3.1.0-alpha.13 — 2026-11-19

- Import : une confirmation avant d’arrêter des envois en cours.
- Capture de son : l’avancée de l’envoi s’affiche.
- Une grande zone de dépôt au centre de l’écran pour glisser des fichiers.
- Conversion d’une vidéo : un message invite à garder l’onglet ouvert.
- Connexion : pas de création de compte pour l’instant.

## 3.1.0-alpha.12 — 2026-11-19

- Le bouton de conversion apparaît aussi pour les vidéos .mov et les fichiers au type inconnu.

## 3.1.0-alpha.11 — 2026-11-19

- Mobile : la barre du haut tient sur une ligne, le titre est raccourci si besoin.

## 3.1.0-alpha.10 — 2026-11-19

- Tuiles : le temps restant s’affiche pendant la lecture.

## 3.1.0-alpha.9 — 2026-11-19

- Capture d’un son directement dans le navigateur.
- Menu + : « Photo ou vidéo » et « Fichier ».
- PDF : le lecteur ne se charge qu’à la demande.
- Le pictogramme du repère reprend son étiquette inclinée de la timeline.

## 3.1.0-alpha.7 — 2026-11-19

- Les textes s’écrivent avec un éditeur mis en forme (titres, italique, listes…), comme dans la version précédente des Cahiers.
- Ajouter un texte : un simple champ, comme pour les repères.
- Bouton retour rond, titre complet, et l’indicateur de connexion explique son état.
- Échap ne ferme que la fenêtre du dessus.

## 3.1.0-alpha.6 — 2026-11-19

- Fenêtre d’un média : un bouton pour refaire son aperçu.
- Le contenu ouvert se met à jour après une coupure de connexion ou une longue absence.

## 3.1.0-alpha.5 — 2026-11-19

- Tuiles : des images nettes, à la résolution de l’écran.

## 3.1.0-alpha.4 — 2026-11-18

- La page ne défile plus sur le côté à cause de la timeline.
- Les tuiles de texte longues défilent à la molette sans faire défiler la timeline.

## 3.1.0-alpha.2 — 2026-11-18

- Contribuer sans compte : un nom et une légende sont demandés à l’import.
- Timeline : redimensionner les médias par carrés de grille, et ils glissent à leur place quand la grille change.
- Fenêtre d’un média : boutons d’action ronds, informations repliées en bas.
- Un indicateur de connexion et d’enregistrement dans la barre du haut.
- Une fenêtre demande quoi faire des modifications non enregistrées.
- Des notifications, et un retour quand un redimensionnement est refusé.
- Le message « prototype » dans la barre du haut rouvre la notice.
`;function p(e){return String(e).split(/^## /m).slice(1).map(e=>{let[t,...n]=e.split(`
`),[r,i=``]=t.split(/\s+[—–-]\s+/);return{version:r.trim(),date:i.trim(),body:n.join(`
`).trim()}}).filter(({version:e})=>/^\d+\.\d+\.\d+/.test(e))}var m=p(f).sort((t,n)=>e(n.version,t.version));function h(t,n){return m.filter(({version:r})=>(!t||e(r,t)>0)&&(!n||e(r,n)<=0))}var g={props:{since:{type:String,default:``},current:{type:String,default:``}},data(){return{entries:m,show_all:!1}},computed:{recent(){return this.since?h(this.since,this.current):[]},shown(){return this.show_all||!this.recent.length?m:this.recent}},methods:{renderMarkdown:n,formatDate(e){let[n,r,i]=e.split(`-`).map(Number),a=new Date(n,(r||1)-1,i||1);return isNaN(a)?e:a.toLocaleDateString(t.global.locale.value,{day:`numeric`,month:`long`,year:`numeric`})}}},_={key:0,class:`m_modal--field`},v={class:`m_changelog--version`},y={key:0,class:`m_changelog--date`},b=[`innerHTML`],x={key:1,class:`m_modal--field`},S={key:2,class:`m_modal--field`};function C(e,t,n,d,f,p){return l(),o(`div`,null,[n.since&&!f.show_all&&p.recent.length?(l(),o(`p`,_,[u(`small`,null,i(e.$t(`whats_new_since`,{version:n.since})),1)])):a(``,!0),(l(!0),o(c,null,r(p.shown,e=>(l(),o(`section`,{key:e.version,class:`m_modal--field m_changelog--entry`},[u(`h4`,v,[s(i(e.version)+` `,1),e.date?(l(),o(`span`,y,` · `+i(p.formatDate(e.date)),1)):a(``,!0)]),u(`div`,{class:`m_changelog--body`,innerHTML:p.renderMarkdown(e.body)},null,8,b)]))),128)),p.shown.length?a(``,!0):(l(),o(`p`,x,i(e.$t(`no_changelog`)),1)),!f.show_all&&p.recent.length&&p.recent.length<f.entries.length?(l(),o(`div`,S,[u(`button`,{type:`button`,class:`m_changelog--all`,onClick:t[0]||=e=>f.show_all=!0},i(e.$t(`full_changelog`)),1)])):a(``,!0)])}var w=d(g,[[`render`,C],[`__scopeId`,`data-v-b2bc7f51`]]);export{w as t};