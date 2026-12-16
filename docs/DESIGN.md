# Design — simple, doux, lisible

**Principe.** Un outil de travail qu'on comprend sans lire de mode d'emploi. Chaque page a un titre, son contenu
et une ou deux actions. Ce qui ne sert pas à agir ou à lire le cours n'est pas affiché.

## Direction artistique « Atelier » (déc. 2026)
Références Mobbin : Codecademy (papier crème, encre, bords nets), SuperHi (titres géants, étiquettes mono, aplats),
Skillshare et Uxcel (liste de cours, progression), Mintlify et Hashnode (page de lecture, sommaire à droite).
Papier chaud, encre noire, **vermillon** d'imprimerie, **surligneur jaune** ; la page est un cahier d'atelier, pas une appli SaaS lavande.

## Règles (non négociables)
1. **Bords nets, ombres « tampon »** : boutons `rounded-lg` avec bord encre 1,5 px et ombre dure `--stamp` (2 px) ; au survol le
   bouton se décolle et passe au jaune ; cartes cliquables : filet fin, puis bord encre + `--stamp-lg` au survol. Jamais d'ombre floue.
2. **Trois voix** : Bricolage Grotesque (titres, 700, interlettrage serré), Inter (texte et interface, lecture des cours),
   JetBrains Mono (codes, fil d'Ariane, badges, pastilles de filtre, rail : MAJUSCULES, petite taille).
3. **Un accent, un surligneur** : vermillon `--accent` pour l'action principale, l'élément actif et les liens ; jaune `--hi` pour
   l'entrée active du rail, le prénom de l'accueil, la sélection et le survol des boutons. Jamais l'accent pour un statut.
4. **Couvertures** (`Cover`) : chaque cours et chaque SAÉ a un aplat (tomate, jaune, cobalt, menthe, rose, lilas, encre),
   un motif et un gros code. Stables par identifiant, décoratives.
5. **Rail encre** à gauche (≥ 1024 px), barre haute sur le papier. Pas de seconde barre latérale.
6. **Pas de phrase d'explication** sous un titre ou dans une section. Au plus une ligne factuelle (dates, groupe).
   Les états vides tiennent en une ligne (« Aucun jalon. ») + un bouton si une action existe.
7. **Un badge maximum par ligne.** Un badge = étiquette mono avec un point de couleur + un mot (`.badge`, `StatusBadge`).
8. **Une action n'apparaît qu'une fois** par page. Pas de lien en double vers la même destination.

## Couleurs (tokens dans `globals.css`, jamais de valeur en dur)
| Token | Clair | Usage |
|---|---|---|
| `--bg` | #F4EFE6 | papier (fond de page) |
| `--surface` | #FFFDF8 | cartes, champs |
| `--sunken` | #EBE4D6 | survols, pastilles neutres |
| `--ink` | #17140F | texte, bords, rail |
| `--muted` | #5E574B | texte secondaire |
| `--line` / `--line-strong` | #D9CFBC / #8C8270 | filets / bords des champs |
| `--accent` | #C2310B | action, actif, lien (vermillon) |
| `--hi` | #FFD84D | surligneur (texte encre dessus) |
| `--ok` `--warn` `--danger` (+ `-soft`) | vert / ambre / cramoisi | statuts uniquement |

Thème clair par défaut. Le thème sombre existe (`[data-theme="dark"]`), il s'active depuis le menu du compte
(cookie `theme`) ; le réglage du système n'est pas suivi.

## Mise en page
- **≥ 1024 px** : rail encre de 80 px (Accueil · Cours · SAÉ, + Étudiants · Annonces · Admin selon le rôle) et barre haute
  (recherche Ctrl K, cloche, menu du compte avec favoris).
- **< 1024 px** : barre haute (logo, recherche, cloche, menu) + barre d'onglets basse (4 entrées).
- **En-tête de page** : `PageHeader` partout — fil d'Ariane, titre, actions (+ une ligne `meta` factuelle au besoin).
- **Sections** : un `h2` (`text-xl`), du contenu, pas de trait sous le titre. Espacement entre sections : `gap-10`.
- **Listes** plutôt que cartes ; cartes à couverture (`Cover`) pour les cours et les SAÉ, `Swatch` (carré) dans les listes denses.
- **Pages de gestion** découpées en onglets (`Tabs`), jamais une longue page de formulaires.
- Boutons : 44 px au tactile, 40 px à la souris. Survol d'un bouton = inversion encre / fond.

## Composants (`src/components/ui/`)
`PageHeader` + `Breadcrumbs` · `EmptyState` (une ligne + action) · `StatusBadge` / `AssessmentStatusBadge` ·
`DeadlineChip` (une seule info : « Demain », « Dans 3 jours », puis la date) · `MilestoneSteps` (frise des jalons) ·
`Tabs` · `Swatch` / `Cover` (carré ou couverture colorée + code, stable par identifiant) · `Icon` (trait, angles droits).

## Vocabulaire
Paramètres (pas Réglages) · Mon profil · Auto-évaluation « Non commencée / Brouillon / Soumise » ·
Évaluation entre pairs · Pagination « Précédent / Suivant » · Filtre « Filtrer / Effacer ».

## Accessibilité (RGAA 4.1 / WCAG 2.1 AA — obligation légale)
Contrastes AA, focus visible 2 px accent, labels visibles, `aria-live` pour les enregistrements, jamais la couleur
seule, navigation clavier complète, mention « Accessibilité : non conforme » en pied de page (lien vers la déclaration).
