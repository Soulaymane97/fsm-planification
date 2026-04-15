# FSM — Système de Planification des Séances d'Enseignement
## Faculté des Sciences Meknès (USMBA)

---

## 📐 Architecture du système

```
fsm/
├── index.html      → Structure HTML, navigation, layout
├── styles.css      → Design system complet (thème sombre académique)
├── data.js         → Données : enseignants, salles, matières, séances
└── app.js          → Logique applicative complète (CRUD, vues, conflits)
```

---

## 🗂 Modules fonctionnels

### 1. Tableau de bord
- KPIs : séances planifiées, enseignants, salles disponibles, conflits
- Emploi du temps du jour
- Charge des enseignants (barres de progression)
- Conflits récents
- Répartition par type (Cours / TD / TP)

### 2. Emploi du temps
- Grille hebdomadaire (6 jours × 6 créneaux)
- Filtrage par filière et par enseignant
- Codes couleur par type de séance
- Indicateurs de conflits visuels

### 3. Gestion des séances
- Tableau complet des séances
- Recherche et filtre par type
- CRUD : ajout, modification, suppression
- **Détection de conflit en temps réel** lors de la création

### 4. Salles & Ressources
- Grille des salles par type (Amphi, TD, Labo Info, Labo)
- Statut : disponible / occupée / partiel
- Détail complet par salle (capacité, équipements, séances)

### 5. Enseignants
- Fiche par enseignant avec grade, département, spécialité
- Charge hebdomadaire avec jauge visuelle
- Filtrage par département
- Planning individuel

### 6. Matières
- Catalogue des UE avec code, crédits, CM/TD/TP
- Filtrage par département / semestre

### 7. Détection de conflits
- Analyse automatique des conflits :
  - Double réservation de salle
  - Enseignant en double créneau
  - Surcharge horaire
- Carte de chaleur d'occupation
- Règles de validation métier
- Résolution en un clic

### 8. Rapports & Statistiques
- Taux de remplissage, heures planifiées
- Répartition par département
- Charge par enseignant
- Résumé par filière
- Export PDF / Excel (simulation)

---

## 🧠 Modèle de données

### Séance
```javascript
{
  id, matiere, type,         // cours | td | tp
  enseignant, salle, filiere,
  groupe, jour, creneau,     // 0-5 chacun
  conflit                    // boolean
}
```

### Enseignant
```javascript
{
  id, nom, dept, grade,      // PES | PH | PA
  specialite, heures, max,
  email, tel, initiales, couleur
}
```

### Salle
```javascript
{
  id, nom, type, capacite,
  equipements[], batiment,
  statut  // disponible | occupee | partiel
}
```

---

## ⚙️ Utilisation

```bash
# Ouvrir simplement dans un navigateur
open fsm/index.html

# Ou avec un serveur local
cd fsm && python3 -m http.server 8080
# → http://localhost:8080
```

---

## 🔄 Extension possible

- **Backend** : Node.js/Express + MongoDB ou PostgreSQL
- **Auth** : JWT avec rôles (Admin, Chef de dept, Enseignant)
- **Algo de planification** : Algorithme génétique ou CSP
- **Notifications** : WebSocket pour alertes temps réel
- **Import** : Lecture depuis Excel / CSV
- **API REST** : `/api/seances`, `/api/enseignants`, `/api/salles`

---

*Développé pour la Faculté des Sciences de Meknès — USMBA*
