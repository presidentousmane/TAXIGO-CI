import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, Text, MD3LightTheme, MD3DarkTheme, Switch } from 'react-native-paper';

export default function Tracking() {
  const router = useRouter();
  const { driver = 'Chauffeur', price = '0' } = useLocalSearchParams();
  const [status, setStatus] = useState('En route');
  const [coords, setCoords] = useState([{ latitude: 5.345, longitude: -4.024 }]);
  const [driverPos, setDriverPos] = useState({ latitude: 5.345, longitude: -4.024 });
  const step = useRef(0);

  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const theme = isDarkTheme ? MD3DarkTheme : MD3LightTheme;

  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Points du trajet
  const endPoint = { latitude: 5.35, longitude: -4.028 };

  useEffect(() => {
    const id = setInterval(() => {
      step.current += 1;
      const t = Math.min(1, step.current / 20);

      const lat = 5.345 + (endPoint.latitude - 5.345) * t;
      const lng = -4.024 + (endPoint.longitude + 4.024) * t;

      const newDriverPos = { latitude: lat, longitude: lng };
      setDriverPos(newDriverPos);

      // Polyline animée
      const newCoords = [...coords, newDriverPos];
      setCoords(newCoords);

      if (t >= 1) {
        setStatus('Arrivé');
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 300, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        ]).start();
        clearInterval(id);
      }
    }, 600);
    return () => clearInterval(id);
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: 5.347,
          longitude: -4.026,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02
        }}
      >
        <Polyline
          coordinates={coords}
          strokeWidth={4}
          strokeColor={isDarkTheme ? '#00E676' : '#00796B'}
        />
        <Marker coordinate={coords[0]} title="Vous" pinColor={isDarkTheme ? '#00E676' : '#00796B'} />
        <Marker coordinate={driverPos} title={String(driver)} description={status}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <View style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: isDarkTheme ? '#00E676' : '#00796B',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>🚗</Text>
            </View>
          </Animated.View>
        </Marker>
      </MapView>

      <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
        <Card.Content>
          <Text variant="titleMedium" style={{ color: theme.colors.text }}>{String(driver)} — {status}</Text>
          <Text variant="titleLarge" style={{ color: theme.colors.text }}>Prix: {price} FCFA</Text>
          <Button
            mode="contained"
            onPress={() => router.replace('(tabs)/home')}
            style={[styles.button, { backgroundColor: isDarkTheme ? '#00E676' : '#00796B' }]}
            contentStyle={{ paddingVertical: 8 }}
          >
            Terminer
          </Button>
        </Card.Content>

        <View style={styles.toggleContainer}>
          <Text style={{ color: isDarkTheme ? '#fff' : '#000', marginRight: 8 }}>Thème Sombre</Text>
          <Switch value={isDarkTheme} onValueChange={setIsDarkTheme} />
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 18,
    elevation: 5,
    paddingVertical: 8,
  },
  button: { borderRadius: 24, marginTop: 8 },
  toggleContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 8 },
});
