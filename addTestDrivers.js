import { collection, addDoc, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from './firebase/firebaseConfig.js';

// Chauffeurs de test pour Abidjan
const testDrivers = [
  {
    name: "Kouame Jean",
    phone: "+225 07 12 34 56 78",
    available: true,
    lat: 5.345317, // Plateau, Abidjan
    lng: -4.024429,
    rating: 4.5,
    vehicle: {
      make: "Toyota",
      model: "Camry",
      year: 2018,
      color: "Blanc",
      plate: "AB 1234 CI"
    },
    createdAt: new Date()
  },
  {
    name: "Diabate Moussa",
    phone: "+225 05 87 65 43 21",
    available: true,
    lat: 5.359952, // Cocody
    lng: -4.012847,
    rating: 4.8,
    vehicle: {
      make: "Honda",
      model: "Accord",
      year: 2019,
      color: "Noir",
      plate: "AB 5678 CI"
    },
    createdAt: new Date()
  },
  {
    name: "Traore Fatou",
    phone: "+225 01 23 45 67 89",
    available: true,
    lat: 5.330736, // Treichville
    lng: -4.017212,
    rating: 4.3,
    vehicle: {
      make: "Hyundai",
      model: "Elantra",
      year: 2020,
      color: "Gris",
      plate: "AB 9012 CI"
    },
    createdAt: new Date()
  },
  {
    name: "Kone Ibrahim",
    phone: "+225 07 98 76 54 32",
    available: true,
    lat: 5.367890, // Adjamé
    lng: -4.036123,
    rating: 4.6,
    vehicle: {
      make: "Nissan",
      model: "Sentra",
      year: 2017,
      color: "Bleu",
      plate: "AB 3456 CI"
    },
    createdAt: new Date()
  },
  {
    name: "Ouattara Marie",
    phone: "+225 05 11 22 33 44",
    available: true,
    lat: 5.385642, // Yopougon
    lng: -4.087456,
    rating: 4.7,
    vehicle: {
      make: "Peugeot",
      model: "408",
      year: 2021,
      color: "Rouge",
      plate: "AB 7890 CI"
    },
    createdAt: new Date()
  }
];

// Fonction pour nettoyer la collection (optionnel)
export const clearDriversCollection = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'drivers'));
    const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
    console.log('Collection drivers nettoyée');
  } catch (error) {
    console.error('Erreur lors du nettoyage:', error);
  }
};

// Fonction pour ajouter les chauffeurs de test
export const addTestDrivers = async () => {
  try {
    console.log('Ajout des chauffeurs de test...');
    
    for (const driver of testDrivers) {
      const docRef = await addDoc(collection(db, 'drivers'), driver);
      console.log(`Chauffeur ${driver.name} ajouté avec ID: ${docRef.id}`);
    }
    
    console.log('Tous les chauffeurs de test ont été ajoutés avec succès !');
  } catch (error) {
    console.error('Erreur lors de l\'ajout des chauffeurs:', error);
  }
};

// Fonction pour vérifier les chauffeurs existants
export const checkExistingDrivers = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'drivers'));
    console.log(`Nombre de chauffeurs trouvés: ${querySnapshot.size}`);
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`- ${data.name} (${data.available ? 'Disponible' : 'Occupé'})`);
    });
  } catch (error) {
    console.error('Erreur lors de la vérification:', error);
  }
};

// Script principal
const runScript = async () => {
  console.log('=== Script de configuration des chauffeurs ===');
  
  // Vérifier les chauffeurs existants
  await checkExistingDrivers();
  
  // Ajouter les chauffeurs de test
  await addTestDrivers();
  
  // Vérifier à nouveau
  console.log('\n=== Vérification après ajout ===');
  await checkExistingDrivers();
};

// Exécuter si le fichier est appelé directement
if (typeof window === 'undefined') {
  runScript().then(() => {
    console.log('Script terminé');
    process.exit(0);
  }).catch((error) => {
    console.error('Erreur:', error);
    process.exit(1);
  });
}