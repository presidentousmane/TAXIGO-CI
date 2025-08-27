import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import { Button, Text, Card } from 'react-native-paper';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { db } from '../../firebase/firebaseConfig';
import { collection, onSnapshot, query, where } from 'firebase/firestore';

// Données de fallback si Firebase ne fonctionne pas
const fallbackDrivers = [
  {
    id: 'fallback1',
    name: "Kouame Jean",
    phone: "+225 07 12 34 56 78",
    available: true,
    lat: 5.345317,
    lng: -4.024429,
    rating: 4.5,
    vehicle: { make: "Toyota", model: "Camry", color: "Blanc", plate: "AB 1234 CI" }
  },
  {
    id: 'fallback2',
    name: "Diabate Moussa",
    phone: "+225 05 87 65 43 21",
    available: true,
    lat: 5.359952,
    lng: -4.012847,
    rating: 4.8,
    vehicle: { make: "Honda", model: "Accord", color: "Noir", plate: "AB 5678 CI" }
  },
  {
    id: 'fallback3',
    name: "Traore Fatou",
    phone: "+225 01 23 45 67 89",
    available: true,
    lat: 5.330736,
    lng: -4.017212,
    rating: 4.3,
    vehicle: { make: "Hyundai", model: "Elantra", color: "Gris", plate: "AB 9012 CI" }
  }
];

export default function HomeScreen() {
  const router = useRouter();
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [drivers, setDrivers] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);
  const [firebaseConnected, setFirebaseConnected] = useState(true);
  const [fallbackMode, setFallbackMode] = useState(false);

  // Fonction pour obtenir la localisation
  const getLocation = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);

      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission refusée pour accéder à la localisation.');
        setLoading(false);
        return;
      }

      let loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 15000,
        maximumAge: 10000,
      });

      setLocation(loc.coords);
      setLoading(false);
      console.log('Localisation obtenue:', loc.coords);
    } catch (error) {
      console.error('Erreur localisation:', error);
      setErrorMsg('Impossible d\'obtenir votre position.');
      setLoading(false);
    }
  };

  useEffect(() => {
    getLocation();
  }, []);

  // Écouter Firebase avec fallback
  useEffect(() => {
    let unsubscribe = null;
    let fallbackTimer = null;

    const startFirebaseListener = () => {
      try {
        const q = query(collection(db, 'drivers'), where('available', '==', true));
        
        unsubscribe = onSnapshot(q, 
          (querySnapshot) => {
            const driversData = [];
            querySnapshot.forEach((doc) => {
              const driverData = { id: doc.id, ...doc.data() };
              if (driverData.lat && driverData.lng && 
                  typeof driverData.lat === 'number' && 
                  typeof driverData.lng === 'number') {
                driversData.push(driverData);
              }
            });
            
            setDrivers(driversData);
            setFirebaseConnected(true);
            setFallbackMode(false);
            console.log(`${driversData.length} chauffeurs Firebase trouvés`);
            
            // Annuler le timer de fallback si on reçoit des données
            if (fallbackTimer) {
              clearTimeout(fallbackTimer);
              fallbackTimer = null;
            }
          },
          (error) => {
            console.error('Erreur Firebase:', error);
            setFirebaseConnected(false);
            // Activer le mode fallback après 3 secondes d'erreur
            if (!fallbackTimer) {
              fallbackTimer = setTimeout(() => {
                console.log('Activation du mode fallback');
                setFallbackMode(true);
                setDrivers(fallbackDrivers);
              }, 3000);
            }
          }
        );
      } catch (error) {
        console.error('Erreur initialisation Firebase:', error);
        setFirebaseConnected(false);
        setFallbackMode(true);
        setDrivers(fallbackDrivers);
      }
    };

    startFirebaseListener();

    return () => {
      if (unsubscribe) unsubscribe();
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, []);

  // Calcul de distance
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c;
    return Math.round(d * 100) / 100;
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#0E9F6E" />
        <Text style={styles.loadingText}>Récupération de votre position...</Text>
      </View>
    );
  }

  if (errorMsg) {
    return (
      <View style={styles.loading}>
        <Text style={styles.errorText}>{errorMsg}</Text>
        <Button mode="contained" onPress={getLocation} style={styles.retryButton}>
          Réessayer
        </Button>
        <Button 
          mode="outlined" 
          onPress={() => {
            setErrorMsg(null);
            setLocation({ latitude: 5.345317, longitude: -4.024429 });
          }}
          style={styles.continueButton}
        >
          Continuer sans géolocalisation
        </Button>
      </View>
    );
  }

  const region = location
    ? {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }
    : { 
        latitude: 5.345317,
        longitude: -4.024429, 
        latitudeDelta: 0.05,
        longitudeDelta: 0.05 
      };

  let closestTaxi = null;
  let closestDistance = null;
  if (drivers.length > 0 && location) {
    closestTaxi = drivers.reduce((prev, curr) => {
      const dPrev = calculateDistance(location.latitude, location.longitude, prev.lat, prev.lng);
      const dCurr = calculateDistance(location.latitude, location.longitude, curr.lat, curr.lng);
      return dCurr < dPrev ? curr : prev;
    }, drivers[0]);
    
    closestDistance = calculateDistance(
      location.latitude, 
      location.longitude, 
      closestTaxi.lat, 
      closestTaxi.lng
    );
  }

  return (
    <View style={styles.container}>
      <MapView 
        style={styles.map} 
        initialRegion={region}
        provider={PROVIDER_DEFAULT}
        showsUserLocation={true}
        showsMyLocationButton={true}
        followsUserLocation={false}
        loadingEnabled={true}
        onMapReady={() => console.log('Carte chargée avec succès')}
        onError={(error) => console.error('Erreur carte:', error)}
      >
        {location && (
          <Marker 
            coordinate={{ 
              latitude: location.latitude, 
              longitude: location.longitude 
            }} 
            title="Votre position" 
            description="Vous êtes ici"
            pinColor="red"
          />
        )}
        
        {drivers.map((driver) => {
          const distance = location ? 
            calculateDistance(location.latitude, location.longitude, driver.lat, driver.lng) : 
            null;
          
          return (
            <Marker 
              key={driver.id} 
              coordinate={{ 
                latitude: driver.lat, 
                longitude: driver.lng 
              }} 
              title={driver.name || 'Chauffeur disponible'} 
              description={`${driver.vehicle?.make || ''} ${driver.vehicle?.model || ''} - ${distance ? distance + ' km' : 'Distance inconnue'}`}
              pinColor="blue"
            />
          );
        })}
        
        {closestTaxi && location && (
          <Polyline
            coordinates={[
              { latitude: location.latitude, longitude: location.longitude },
              { latitude: closestTaxi.lat, longitude: closestTaxi.lng },
            ]}
            strokeColor="#0E9F6E"
            strokeWidth={3}
            strokePattern={[1, 1]}
          />
        )}
      </MapView>

      <Card style={styles.panel} mode="elevated">
        <Card.Content>
          <Text variant="titleLarge" style={styles.appTitle}>
            TaxiGo CI
          </Text>
          
          {/* Indicateur de statut */}
          <View style={styles.statusContainer}>
            <View style={[styles.statusDot, { 
              backgroundColor: firebaseConnected ? '#4CAF50' : (fallbackMode ? '#FF9800' : '#F44336') 
            }]} />
            <Text style={styles.statusText}>
              {firebaseConnected ? 'En ligne' : (fallbackMode ? 'Mode démo' : 'Connexion...')}
            </Text>
          </View>
          
          <View style={styles.infoContainer}>
            <Text variant="bodyMedium" style={styles.infoText}>
              {drivers.length > 0 
                ? `${drivers.length} taxi${drivers.length > 1 ? 's' : ''} disponible${drivers.length > 1 ? 's' : ''}`
                : 'Recherche de taxis...'
              }
            </Text>
            
            {closestTaxi && closestDistance && (
              <Text variant="bodySmall" style={styles.distanceText}>
                Plus proche: {closestDistance} km ({closestTaxi.name})
              </Text>
            )}
          </View>
          
          <Button 
            mode="contained" 
            onPress={() => router.push('/search?type=request')} 
            style={styles.primaryButton}
            buttonColor="#0E9F6E"
            disabled={drivers.length === 0}
          >
            {drivers.length > 0 ? 'Demander un taxi' : 'Recherche en cours...'}
          </Button>
          
          <Button 
            mode="outlined" 
            onPress={() => router.push('/search?type=search')} 
            style={styles.secondaryButton}
            textColor="#0E9F6E"
          >
            Rechercher un trajet
          </Button>
        </Card.Content>
      </Card>
    </View>
  );
}

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: width, height: height },
  panel: { 
    position: 'absolute', 
    bottom: 20, 
    left: 16, 
    right: 16, 
    borderRadius: 20,
    elevation: 8 
  },
  loading: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    padding: 20 
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center'
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 24,
    fontSize: 16
  },
  retryButton: {
    marginBottom: 12,
    borderRadius: 25
  },
  continueButton: {
    borderRadius: 25,
    borderColor: '#0E9F6E'
  },
  appTitle: {
    marginBottom: 8,
    fontWeight: 'bold',
    color: '#0E9F6E'
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8
  },
  statusText: {
    fontSize: 12,
    color: '#666'
  },
  infoContainer: { marginBottom: 16 },
  infoText: {
    color: '#666',
    marginBottom: 4
  },
  distanceText: {
    color: '#0E9F6E',
    fontWeight: '500'
  },
  primaryButton: {
    borderRadius: 30, 
    paddingVertical: 6, 
    marginBottom: 10
  },
  secondaryButton: {
    borderRadius: 25, 
    paddingVertical: 4,
    borderColor: '#0E9F6E',
    borderWidth: 1.5
  }
});