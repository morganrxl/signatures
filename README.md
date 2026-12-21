# Signatures email : Karré Production / Tomber des Nues / Piano Service

Site GitHub Pages : https://morganrxl.github.io/signatures/ (images des signatures seulement)

## Workflow

1. `node build.js` lit l'annuaire local `members.local.json`, prépare les images dans `docs/assets/` et écrit les pages de signature et la page d'index (boutons Copier) dans `local/site/`
2. Si une image a changé : `git add docs && git commit && git push`
3. GitHub Pages sert depuis `main` → `/docs` (images chargées par les signatures installées)

## Structure

```
sign/                       # source brute (hors repo, sur Desktop)
members.local.json          # annuaire de l'équipe avec les mobiles (ignoré par git, jamais publié)
members.example.json        # modèle de l'annuaire, sans données réelles
local/
  site/                     # pages de signature + index avec boutons Copier (ignoré par git, jamais publié)
docs/
  robots.txt                # Disallow: / (pas d'indexation)
  .nojekyll
  assets/                   # photos PNG grayscale + logos, badges et fonds PNG
build.js                    # script de génération
```

## Ajouter une signature

Ajouter la personne dans `members.local.json` (copier `members.example.json` s'il n'existe pas), ajouter la photo source dans `~/Desktop/sign/`, mettre à jour `PHOTO_MAP` dans `build.js`, relancer `node build.js`.

<!-- pipeline:start -->
## Vue pipeline

L'annuaire local et les images d'origine entrent dans un seul script, lancé à la main sur le Mac, qui écrit les pages de signature sur le Mac (jamais publiées) et prépare les images, seules mises en ligne sur GitHub Pages ; chacun colle ensuite sa signature dans sa messagerie.

```mermaid
flowchart LR
  subgraph S1["1. Les sources"]
    A["Annuaire de l'équipe<br/>members.local.json (local)"]
    M["Modèle de l'annuaire<br/>members.example.json"]
    P["Photos et logos d'origine<br/>~/Desktop/sign"]
  end
  subgraph S2["2. La fabrication"]
    B["Fabrication des signatures<br/>build.js"]
  end
  subgraph S3["3. Ce que le script produit"]
    L["Pages de signature locales<br/>local/site (jamais publié)"]
    I["Images publiées<br/>docs/assets"]
  end
  subgraph S4["4. La mise en ligne"]
    G["GitHub Pages"]
  end
  subgraph S5["5. L'usage"]
    E["Messageries de l'équipe"]
  end
  M -. modèle à copier .-> A
  A --> B
  P --> B
  B --> L
  B --> I
  I --> G
  L -- copier-coller --> E
  G -- images des mails --> E
```

### 1. Les sources

| Bloc | Où | Rôle |
|---|---|---|
| Annuaire de l'équipe | `members.local.json` (Mac, ignoré par git) | Noms, fonctions, e-mails et mobiles. Jamais envoyé sur GitHub ni publié. |
| Modèle de l'annuaire | `members.example.json` | Exemple sans données réelles : les champs à remplir pour chaque personne. |
| Photos et logos d'origine | `~/Desktop/sign` | Portraits et logos d'origine. Perdu depuis juillet 2026 : le script réutilise les images déjà prêtes dans `docs/assets`. |

### 2. La fabrication

| Bloc | Fichier | Rôle |
|---|---|---|
| Fabrication des signatures | `build.js` | Lit l'annuaire local (s'arrête s'il manque), prépare photos, logos et badges, écrit une page par signature et la page de choix dans `local/site`. |
| Outils du script | `package.json` | L'outil de traitement d'images (sharp). |

### 3. Ce que le script produit

| Bloc | Où | Rôle |
|---|---|---|
| Pages de signature locales | `local/site/` (Mac, ignoré par git) | Une page par signature et la page de choix avec les boutons Copier. Jamais publiées. Un site protégé est prévu, pas encore en place. |
| Images publiées | `docs/assets/`, `docs/robots.txt`, `docs/.nojekyll` | Portraits, logos, badges et fonds chargés par les signatures installées ; pas d'indexation. Aucune page, aucun nom, aucun numéro. |

### 4. La mise en ligne

| Bloc | Rôle |
|---|---|
| GitHub Pages | Sert le dossier `docs` à l'adresse morganrxl.github.io/signatures après chaque envoi sur `main`. Ne sert plus que les images. |

### 5. L'usage

| Bloc | Rôle |
|---|---|
| Messageries de l'équipe | Outlook, Gmail ou Apple Mail : on y colle la signature copiée depuis la page de choix locale. Dans Gmail, supprimer l'ancienne avant de coller la nouvelle. |
| Sites, LinkedIn et avis Google | Les liens de chaque signature : site de la marque, page LinkedIn, page d'avis Google. |

### En une phrase

Le Mac garde l'annuaire et les pages de signature ; GitHub Pages ne publie que les images que les signatures chargent.
<!-- pipeline:end -->
