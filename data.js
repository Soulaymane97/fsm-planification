// ===========================
// FSM — Données du système
// ===========================

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const CRENEAUX = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];

const DEPARTEMENTS = ['Mathématiques', 'Physique', 'Chimie', 'Informatique', 'SVT', 'Géologie'];

const FILIERES = [
  { id: 'SMI', nom: 'Sciences Mathématiques et Informatique', niveau: 'Licence', etudiants: 180 },
  { id: 'SMP', nom: 'Sciences de la Matière Physique',       niveau: 'Licence', etudiants: 155 },
  { id: 'SMC', nom: 'Sciences de la Matière Chimie',         niveau: 'Licence', etudiants: 140 },
  { id: 'SVT', nom: 'Sciences de la Vie et de la Terre',     niveau: 'Licence', etudiants: 200 },
  { id: 'STE', nom: 'Sciences de la Terre et Environnement', niveau: 'Master',  etudiants: 65  },
  { id: 'MIPC','nom': 'Mathématiques, Informatique, Physique, Chimie', niveau: 'CPGE', etudiants: 90 },
];

const ENSEIGNANTS = [
  { id: 1,  nom: 'Pr. Ahmed Benali',    dept: 'Mathématiques', grade: 'PES', specialite: 'Analyse',          heures: 12, max: 18, email: 'a.benali@usmba.ac.ma',   tel: '0535 55 00 01', initiales: 'AB', couleur: '#5a9ee0' },
  { id: 2,  nom: 'Pr. Fatima Zahra El Idrissi', dept: 'Physique', grade: 'PH',  specialite: 'Optique',       heures: 14, max: 16, email: 'fz.elidrissi@usmba.ac.ma', tel: '0535 55 00 02', initiales: 'FZ', couleur: '#c8a96e' },
  { id: 3,  nom: 'Dr. Hassan Qatabi',   dept: 'Informatique',  grade: 'PA',   specialite: 'Algorithmique',  heures: 16, max: 20, email: 'h.qatabi@usmba.ac.ma',   tel: '0535 55 00 03', initiales: 'HQ', couleur: '#5cb87a' },
  { id: 4,  nom: 'Pr. Nadia Amrani',    dept: 'Chimie',        grade: 'PES',  specialite: 'Chimie orga.',   heures: 10, max: 18, email: 'n.amrani@usmba.ac.ma',   tel: '0535 55 00 04', initiales: 'NA', couleur: '#9a7ae0' },
  { id: 5,  nom: 'Dr. Youssef Lahrichi',dept: 'SVT',           grade: 'PA',   specialite: 'Écologie',       heures: 18, max: 20, email: 'y.lahrichi@usmba.ac.ma', tel: '0535 55 00 05', initiales: 'YL', couleur: '#e05a5a' },
  { id: 6,  nom: 'Pr. Karima Tazi',     dept: 'Mathématiques', grade: 'PH',   specialite: 'Algèbre',        heures: 8,  max: 16, email: 'k.tazi@usmba.ac.ma',     tel: '0535 55 00 06', initiales: 'KT', couleur: '#5a9ee0' },
  { id: 7,  nom: 'Dr. Omar Benbella',   dept: 'Physique',      grade: 'PA',   specialite: 'Mécanique',      heures: 14, max: 20, email: 'o.benbella@usmba.ac.ma', tel: '0535 55 00 07', initiales: 'OB', couleur: '#c8a96e' },
  { id: 8,  nom: 'Pr. Samira Idrissi',  dept: 'Chimie',        grade: 'PES',  specialite: 'Chimie analytiq',heures: 12, max: 18, email: 's.idrissi@usmba.ac.ma',  tel: '0535 55 00 08', initiales: 'SI', couleur: '#5cb87a' },
];

const SALLES = [
  { id: 'A1',  nom: 'Amphi A1', type: 'Amphithéâtre', capacite: 300, equipements: ['Vidéoprojecteur', 'Micro', 'AC'], batiment: 'A', statut: 'disponible' },
  { id: 'A2',  nom: 'Amphi A2', type: 'Amphithéâtre', capacite: 250, equipements: ['Vidéoprojecteur', 'Micro'],       batiment: 'A', statut: 'disponible' },
  { id: 'B10', nom: 'Salle B10',type: 'Salle TD',     capacite: 40,  equipements: ['Tableau', 'Vidéoprojecteur'],    batiment: 'B', statut: 'disponible' },
  { id: 'B11', nom: 'Salle B11',type: 'Salle TD',     capacite: 40,  equipements: ['Tableau'],                       batiment: 'B', statut: 'occupee' },
  { id: 'B12', nom: 'Salle B12',type: 'Salle TD',     capacite: 40,  equipements: ['Tableau', 'PC'],                 batiment: 'B', statut: 'disponible' },
  { id: 'C1',  nom: 'Salle Info C1', type: 'Labo Info', capacite: 30, equipements: ['30 PC', 'Réseau', 'Vidéoprojecteur'], batiment: 'C', statut: 'disponible' },
  { id: 'C2',  nom: 'Salle Info C2', type: 'Labo Info', capacite: 30, equipements: ['30 PC', 'Réseau'],              batiment: 'C', statut: 'occupee' },
  { id: 'D1',  nom: 'Labo Physique', type: 'Laboratoire', capacite: 24, equipements: ['Matériel TP', 'Paillasses'],  batiment: 'D', statut: 'disponible' },
  { id: 'D2',  nom: 'Labo Chimie',   type: 'Laboratoire', capacite: 24, equipements: ['Matériel TP', 'Hottes'],      batiment: 'D', statut: 'partiel' },
  { id: 'D3',  nom: 'Labo SVT',      type: 'Laboratoire', capacite: 20, equipements: ['Microscopes', 'Paillasses'],  batiment: 'D', statut: 'disponible' },
];

const MATIERES = [
  { id: 'M1', code: 'MAT101', nom: 'Analyse I',           dept: 'Mathématiques', semestre: 'S1', credits: 6, cm: 2, td: 2, tp: 0, type: 'obligatoire' },
  { id: 'M2', code: 'MAT102', nom: 'Algèbre I',           dept: 'Mathématiques', semestre: 'S1', credits: 6, cm: 2, td: 2, tp: 0, type: 'obligatoire' },
  { id: 'M3', code: 'MAT201', nom: 'Analyse II',          dept: 'Mathématiques', semestre: 'S2', credits: 6, cm: 2, td: 2, tp: 0, type: 'obligatoire' },
  { id: 'M4', code: 'INF101', nom: 'Algorithmique',       dept: 'Informatique',  semestre: 'S1', credits: 6, cm: 2, td: 1, tp: 2, type: 'obligatoire' },
  { id: 'M5', code: 'INF102', nom: 'Programmation C',     dept: 'Informatique',  semestre: 'S1', credits: 4, cm: 1, td: 1, tp: 2, type: 'obligatoire' },
  { id: 'M6', code: 'PHY101', nom: 'Mécanique I',         dept: 'Physique',      semestre: 'S1', credits: 6, cm: 2, td: 2, tp: 1, type: 'obligatoire' },
  { id: 'M7', code: 'PHY102', nom: 'Optique',             dept: 'Physique',      semestre: 'S2', credits: 4, cm: 2, td: 1, tp: 1, type: 'obligatoire' },
  { id: 'M8', code: 'CHI101', nom: 'Chimie Générale',     dept: 'Chimie',        semestre: 'S1', credits: 6, cm: 2, td: 2, tp: 2, type: 'obligatoire' },
  { id: 'M9', code: 'SVT101', nom: 'Biologie Cellulaire', dept: 'SVT',           semestre: 'S1', credits: 6, cm: 2, td: 2, tp: 1, type: 'obligatoire' },
  { id:'M10', code: 'INF201', nom: 'Structure de données',dept: 'Informatique',  semestre: 'S2', credits: 6, cm: 2, td: 1, tp: 2, type: 'obligatoire' },
];

// Grille emploi du temps: [jour(0-5)][créneau(0-5)]
const SEANCES = [
  { id: 1,  matiere: 'Analyse II',        type: 'cours', enseignant: 1, salle: 'A1',  filiere: 'SMI', groupe: null,   jour: 0, creneau: 0, conflit: false },
  { id: 2,  matiere: 'Algorithmique',     type: 'td',    enseignant: 3, salle: 'B10', filiere: 'SMI', groupe: 'G1',   jour: 0, creneau: 1, conflit: false },
  { id: 3,  matiere: 'Algèbre I',         type: 'cours', enseignant: 6, salle: 'A2',  filiere: 'SMI', groupe: null,   jour: 1, creneau: 0, conflit: false },
  { id: 4,  matiere: 'Mécanique I',       type: 'cours', enseignant: 7, salle: 'A1',  filiere: 'SMP', groupe: null,   jour: 1, creneau: 0, conflit: true  },
  { id: 5,  matiere: 'Programmation C',   type: 'tp',    enseignant: 3, salle: 'C1',  filiere: 'SMI', groupe: 'G2',   jour: 1, creneau: 2, conflit: false },
  { id: 6,  matiere: 'Optique',           type: 'cours', enseignant: 2, salle: 'A2',  filiere: 'SMP', groupe: null,   jour: 2, creneau: 1, conflit: false },
  { id: 7,  matiere: 'Chimie Générale',   type: 'tp',    enseignant: 4, salle: 'D2',  filiere: 'SMC', groupe: 'G1',   jour: 2, creneau: 3, conflit: false },
  { id: 8,  matiere: 'Analyse II',        type: 'td',    enseignant: 1, salle: 'B11', filiere: 'SMI', groupe: 'G3',   jour: 3, creneau: 1, conflit: false },
  { id: 9,  matiere: 'Biologie Cellulaire',type:'cours', enseignant: 5, salle: 'A2',  filiere: 'SVT', groupe: null,   jour: 3, creneau: 0, conflit: false },
  { id: 10, matiere: 'Structure de données',type:'cours',enseignant: 3, salle: 'A1',  filiere: 'SMI', groupe: null,   jour: 4, creneau: 1, conflit: false },
  { id: 11, matiere: 'Analyse II',        type: 'td',    enseignant: 1, salle: 'B12', filiere: 'SMI', groupe: 'G1',   jour: 4, creneau: 2, conflit: false },
  { id: 12, matiere: 'Algorithmique',     type: 'cours', enseignant: 3, salle: 'A1',  filiere: 'SMI', groupe: null,   jour: 5, creneau: 0, conflit: false },
];

const CONFLITS = [
  { id: 1, type: 'Salle double réservée', detail: 'Salle A1 réservée 2 fois — Mardi 08:00', seances: [3, 4], severite: 'haute'   },
  { id: 2, type: 'Enseignant en double',  detail: 'Pr. Hassan Qatabi — 2 séances Jeudi 10:00', seances: [10], severite: 'haute' },
  { id: 3, type: 'Surcharge hebdomadaire',detail: 'Pr. Youssef Lahrichi atteint sa limite (18/20h)', seances: [], severite: 'moyenne' },
];

// Statistiques dynamiques
function getStats() {
  const totalSeances = SEANCES.length;
  const conflits = SEANCES.filter(s => s.conflit).length;
  const sallesDisponibles = SALLES.filter(s => s.statut === 'disponible').length;
  const chargeTotal = ENSEIGNANTS.reduce((a, e) => a + e.heures, 0);
  return { totalSeances, conflits, sallesDisponibles, chargeTotal };
}
