# Projet Fil Rouge : PokéExplorer

> **Application Fullstack développée dans le cadre du module "Développement Front-End & Architecture".**
> Ce projet sert de socle technique pour l'intégration de services externes (Python) et la mise en place d'une pipeline CI/CD.

## Description du Projet

PokéExplorer est une plateforme web permettant de rechercher, filtrer et comparer les Pokemon du Pokedex. Le projet est divisé en deux parties :

1. **Frontend (React / Redux Toolkit) :** L'interface utilisateur interactive. La gestion d'état est centralisée pour simplifier le développement.
2. **Backend (Proxy Node.js / Express) :** Une API intermédiaire sécurisée (CORS, Rate Limiting) chargée de masquer les clés secrètes et d'interroger l'API publique de PokeAPI.

---

## Stack Technique

* **Frontend :** React.js, Redux Toolkit, React-Redux, Tailwind CSS, Framer Motion, Lucide React
* **Backend :** Node.js, Express.js, Axios, CORS, Express-Rate-Limit
* **Qualité & Tests :** TypeScript, ESLint
* **Déploiement :** Vite (Frontend), Node.js (Backend)

---

## Installation & Lancement (Local)

### Prérequis

* Node.js (v18 ou supérieur)
* L'extension navigateur **Redux DevTools** installée pour le débogage

### 1. Configuration du Backend (Proxy)

```bash
cd backend
npm install
```

Créez un fichier `.env` à la racine du dossier `backend` et ajoutez votre configuration :

```env
PORT=5000
PUBLIC_API_URL=https://pokeapi.co/api/v2
FRONTEND_URL=http://localhost:5173
```

Lancez le serveur :

```bash
npm run dev
```

Le serveur backend sera accessible sur `http://localhost:5000`.

### 2. Configuration du Frontend

```bash
npm install
npm run dev
```

L'application Front-End sera accessible sur `http://localhost:5173`.

---

## Architecture du State Redux

L'état global de l'application est géré de manière unidirectionnelle et immuable par Redux.

Voici la structure principale de notre Store :

```javascript
{
  pokemon: {
    items: [],           // Liste des Pokemon récupérés
    selectedPokemon: null, // Pokemon sélectionné pour les détails
    loading: false,      // État de chargement
    error: null,         // Gestion des erreurs
    count: 0,            // Nombre total de Pokemon
    offset: 0,           // Offset pour la pagination
    limit: 20            // Limite par page
  },
  filters: {
    searchQuery: "",     // Recherche textuelle
    selectedType: "all", // Filtre par type
    sortBy: "id",        // Critère de tri
    sortOrder: "asc",    // Ordre de tri
    viewMode: "grid"     // Mode d'affichage
  },
  ui: {
    sidebarOpen: false,  // État du sidebar
    notifications: [],   // Notifications toast
    exportData: null,    // Données d'export
    exportLoading: false // État de chargement de l'export
  }
}
```

### Thunks Asynchrones

Les appels API sont gérés via des thunks Redux Toolkit :

- `fetchPokemon` : Récupère la liste paginée des Pokemon
- `searchPokemon` : Recherche de Pokemon par nom
- `fetchPokemonById` : Récupère les détails d'un Pokemon
- `fetchTypes` : Récupère la liste des types disponibles

---

## Sécurité du Backend

Le backend intègre plusieurs middlewares de sécurité :

### CORS (Cross-Origin Resource Sharing)
- Configuration stricte n'autorisant que les origines définies dans `FRONTEND_URL`
- Méthodes limitées à GET, POST, OPTIONS

### Rate Limiting
- **Général** : 100 requêtes par 15 minutes par IP
- **Export** : 10 requêtes par heure par IP (protection renforcée)

### Gestion des Erreurs
- Middleware global interceptant les erreurs 400, 404, 500
- Réponses JSON structurées avec code d'erreur et timestamp

### Clés API
- Aucune clé API requise pour PokeAPI (API publique gratuite)
- Le pattern .env est en place pour d'éventuelles futures intégrations

---

## API Reference (Pour l'équipe Python)

Notre Backend Proxy expose les routes suivantes, prêtes à être consommées par vos scripts d'automatisation :

### `GET /api/health`
* **Description :** Vérification de l'état du serveur
* **Réponse :** `{ status: "ok", timestamp: "..." }`

### `GET /api/pokemon`
* **Description :** Récupère la liste des Pokemon avec pagination
* **Paramètres de requête :** `?offset=0&limit=20`

### `GET /api/pokemon/:identifier`
* **Description :** Récupère les détails d'un Pokemon par ID ou nom

### `GET /api/search`
* **Description :** Recherche de Pokemon par nom (correspondance partielle)
* **Paramètres de requête :** `?q=pikachu&type=electric`

### `GET /api/types`
* **Description :** Récupère la liste des types de Pokemon

### `GET /api/export` (Cible pour l'automatisation Python)
* **Description :** Renvoie un résumé structuré au format JSON des données actuelles
* **Paramètres de requête :** `?limit=10&type=fire&sortBy=totalStats`
* **Usage prévu :** Cette route est conçue pour être interrogée par un script Python afin de générer un rapport PDF/Excel et l'envoyer par email automatiquement.
* **Exemple de réponse :**

```json
{
  "exportDate": "2026-02-24T12:00:00Z",
  "totalItems": 42,
  "filters": {
    "type": "fire",
    "sortBy": "totalStats",
    "limit": 10
  },
  "topResults": [ ... ],
  "summary": {
    "averageTotalStats": 450,
    "mostCommonType": "fire",
    "strongestPokemon": { ... }
  }
}
```

---

## Fonctionnalités du Frontend

1. **Liste des Pokemon** : Affichage paginé avec chargement progressif
2. **Recherche** : Barre de recherche avec debounce (500ms)
3. **Filtres par type** : 18 types de Pokemon disponibles
4. **Tri** : Par ID, nom, stats totales, expérience de base
5. **Modes d'affichage** : Grille ou liste
6. **Détails** : Modal avec statistiques détaillées et graphiques
7. **Export** : Génération et téléchargement de données JSON

---

## Structure du Projet

```
.
├── backend/
│   ├── server.ts          # Serveur Express avec middlewares de sécurité
│   ├── package.json       # Dépendances backend
│   └── .env              # Variables d'environnement (non versionné)
├── src/
│   ├── store/
│   │   ├── index.ts       # Configuration du store Redux
│   │   ├── pokemonSlice.ts # Slice pour les données Pokemon
│   │   ├── filterSlice.ts  # Slice pour les filtres
│   │   └── uiSlice.ts      # Slice pour l'interface
│   ├── components/
│   │   ├── Header.tsx      # En-tête avec recherche
│   │   ├── PokemonList.tsx # Liste principale
│   │   ├── PokemonCard.tsx # Carte individuelle
│   │   ├── PokemonDetail.tsx # Modal de détails
│   │   ├── Filters.tsx     # Panneau de filtres
│   │   ├── Pagination.tsx  # Contrôles de pagination
│   │   ├── ExportPanel.tsx # Panneau d'export
│   │   ├── Notification.tsx # Notifications toast
│   │   └── LoadingSpinner.tsx # Indicateur de chargement
│   ├── hooks/
│   │   └── useRedux.ts     # Hooks typés pour Redux
│   ├── App.tsx             # Composant racine
│   └── main.tsx            # Point d'entrée
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Développement Futur

### Module Python (Prochaine étape)
- Script d'automatisation interrogeant `/api/export`
- Génération de rapports PDF/Excel
- Envoi automatique par email

### CI/CD
- Tests unitaires avec React Testing Library
- Pipeline GitHub Actions pour build et déploiement automatique
- Déploiement sur Vercel (Frontend) et Render/Railway (Backend)

---

## Auteur

Projet développé dans le cadre du TP Fil Rouge - Architecture Fullstack, Sécurité & Redux.
