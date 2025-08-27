import React, { useMemo, useState, useRef, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Animated } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Button, RadioButton, Text, Card, MD3LightTheme, MD3DarkTheme, Switch } from 'react-native-paper';
import LottieView from 'lottie-react-native';

const BASE = 500;
const PRICE_PER_KM = { eco: 300, comfort: 400, xl: 550 };

export default function Estimate() {
  const router = useRouter();
  const { from = '', to = '' } = useLocalSearchParams();
  const [type, setType] = useState('eco');
  const [loading, setLoading] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  const theme = isDarkTheme ? MD3DarkTheme : MD3LightTheme;

  const distance = useMemo(() => Math.max(2, Math.abs(String(from).length - String(to).length) + 4), [from, to]);
  const targetPrice = useMemo(() => BASE + distance * PRICE_PER_KM[type], [distance, type]);

  // Animation prix
  const priceAnim = useRef(new Animated.Value(targetPrice)).current;

  useEffect(() => {
    Animated.timing(priceAnim, {
      toValue: targetPrice,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [targetPrice]);

  // Animation bouton
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const onFindDrivers = () => {
    Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 0.9, duration: 100, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start(() => {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        router.push({ pathname: '/drivers', params: { from, to, distance, price: targetPrice, type } });
      }, 900);
    });
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Background animé */}
      <LottieView
        source={require('../assets/maps.json')}
        autoPlay
        loop
        style={[StyleSheet.absoluteFill, { opacity: 0.3 }]}
        resizeMode="cover"
        pointerEvents="none"
      />

      <ScrollView style={[styles.container]} contentContainerStyle={{ padding: 16 }}>
        {/* Toggle thème */}
        <View style={styles.toggleContainer}>
          <Text style={{ color: isDarkTheme ? '#fff' : '#000', marginRight: 8 }}>Thème Sombre</Text>
          <Switch value={isDarkTheme} onValueChange={setIsDarkTheme} />
        </View>

        {/* Trajet */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={{ marginBottom: 4 }}>Trajet</Text>
            <Text style={styles.text}>{from} → {to}</Text>
            <Text style={styles.text}>Distance estimée: {distance} km</Text>
          </Card.Content>
        </Card>

        {/* Type de véhicule */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={{ marginBottom: 8 }}>Type de véhicule</Text>
            <RadioButton.Group onValueChange={setType} value={type}>
              <RadioButton.Item label="Éco" value="eco" />
              <RadioButton.Item label="Confort" value="comfort" />
              <RadioButton.Item label="XL" value="xl" />
            </RadioButton.Group>
          </Card.Content>
        </Card>

        {/* Tarif estimé */}
        <Card style={styles.card}>
          <Card.Content>
            <Animated.Text
              style={{
                textAlign: 'center',
                color: isDarkTheme ? '#00E676' : '#00796B',
                fontSize: 28,
                fontWeight: '700',
                transform: [{ scale: priceAnim.interpolate({ inputRange: [0, targetPrice*2], outputRange: [1,1.05], extrapolate:'clamp'}) }]
              }}
            >
              Tarif estimé: {Math.round(priceAnim.__getValue())} FCFA
            </Animated.Text>
          </Card.Content>
        </Card>

        {/* Bouton Voir les chauffeurs */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          {loading ? (
            <ActivityIndicator style={{ marginTop: 16 }} size="large" color={isDarkTheme ? '#00E676' : '#00796B'} />
          ) : (
            <Button
              mode="contained"
              onPress={onFindDrivers}
              style={[styles.button, { backgroundColor: isDarkTheme ? '#00E676' : '#00796B' }]}
            >
              Voir les chauffeurs
            </Button>
          )}
        </Animated.View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  toggleContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginBottom: 12 },
  card: { borderRadius: 20, elevation: 5, marginBottom: 16, paddingVertical: 12 },
  text: { fontSize: 16, marginBottom: 4 },
  button: { borderRadius: 30, marginTop: 8, paddingVertical: 8 },
});
