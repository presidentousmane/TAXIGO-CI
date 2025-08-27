import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions, ActivityIndicator, Alert } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useSearchParams, useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { db, auth } from '../firebase/firebaseConfig';
import { doc, onSnapshot, updateDoc, getDoc } from "firebase/firestore";

export default function TrackingScreen() {
  const router = useRouter();
  const { tripId, driver, price } = useSearchParams();

  const [location, setLocation] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Récupération position utilisateur
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission refusée pour accéder à la localisation');
        setLoading(false);
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
      setLoading(false);
    })();
  }, []);

  // 🔹 Suivi en temps réel du trip
  useEffect(() => {
    if (!tripId) return;
    const tripRef = doc(db, "rides", tripId);

    const unsubscribe = onSnapshot(tripRef, async (docSnap) => {
      const data = docSnap.data();
      if (!data) return;

      // Si la course est terminée
      if (data.status === "terminé") {
        Alert.alert("Course terminée", "Merci d'avoir utilisé TaxiGo CI !");
        router.push('/');
        return;
      }

      // Récupérer la position du chauffeur
      if (data.driverId) {
        const driverRef = doc(db, "drivers", data.driverId);
        const driverSnap = await getDoc(driverRef);
        if (driverSnap.exists()) {
          const driverData = driverSnap.data();
          setDriverLocation({ latitude: driverData.lat, longitude: driverData.lng });
        }
      }
    });

    return () => unsubscribe();
  }, [tripId]);

  if (loading || !location || !driverLocation) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#0E9F6E" />
        <Text>Chargement de la course...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02
        }}
      >
        {/* Marker utilisateur */}
        <Marker coordinate={{ latitude: location.latitude, longitude: location.longitude }} title="Vous" pinColor="green" />
        
        {/* Marker chauffeur */}
        <Marker coordinate={driverLocation} title={driver} pinColor="blue" />

        {/* Polyline vers chauffeur */}
        <Polyline
          coordinates={[
            { latitude: location.latitude, longitude: location.longitude },
            { latitude: driverLocation.latitude, longitude: driverLocation.longitude }
          ]}
          strokeColor="#0E9F6E"
          strokeWidth={4}
        />
      </MapView>

      <Card style={styles.panel} mode="elevated">
        <Card.Content>
          <Text variant="titleMedium">Chauffeur : {driver}</Text>
          <Text variant="bodyMedium">Prix : {price} FCFA</Text>
          <Button
            mode="contained"
            style={{ marginTop: 8, borderRadius: 30 }}
            onPress={async () => {
              // Mettre à jour le statut du trip
              const tripRef = doc(db, "rides", tripId);
              await updateDoc(tripRef, { status: "terminé", finishedAt: new Date() });
            }}
          >
            Terminé
          </Button>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { width: Dimensions.get('window').width, height: Dimensions.get('window').height },
  panel: { position: 'absolute', bottom: 18, left: 16, right: 16, borderRadius: 18 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
