# TaxiGo CI — Expo + Expo Router

Application mobile de démonstration pour un service de taxi en Côte d'Ivoire.

## Démarrage

1. Installer Expo CLI et dépendances:
   ```bash
   npm i -g expo-cli
   ```
2. Installer les paquets:
   ```bash
   npm install
   ```
3. Lancer:
   ```bash
   npx expo start
   ```

> **Astuce**: Ouvrez dans **Expo Go** (Android/iOS). La carte utilise `react-native-maps` (region mock). Pour Google Maps, ajoutez votre clé API si vous créez une build native. Vous pouvez aussi remplacer par OSM via un WebView si nécessaire.

## Fonctionnalités
- Splash animé (Lottie simple)
- Authentification locale (mock) avec validation email / mot de passe / téléphone
- Expo Router (tabs: Accueil, Historique, Profil) + écrans internes (Recherche, Estimation, Chauffeurs, Suivi)
- Géolocalisation via `expo-location` (avec fallback coord. Abidjan)
- Carte interactive + marqueurs (client/chauffeur mock) + trajet simulé
- Estimation de tarif (base + prix/km selon type)
- Données chauffeurs et trajets mockées
- Stockage local (AsyncStorage) des préférences (thème/langue) et utilisateur
- Dark Mode toggle + i18n FR/EN
- UI React Native Paper, couleurs primaires #0E9F6E et secondaire #F59E0B

## À faire / Extensions
- Persister les courses terminées dans `@trips`
- Intégrer une vraie API d'itinéraire (distance/route)
- Ajouter mode hors-ligne en lisant le dernier trajet depuis AsyncStorage
