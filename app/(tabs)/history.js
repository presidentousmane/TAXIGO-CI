import React, { useEffect, useState } from 'react';
import { View, FlatList } from 'react-native';
import { Card, Text } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import tripsData from '../../assets/mock/trips.json';

export default function History() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem('@trips');
      if (saved) setItems(JSON.parse(saved));
      else setItems(tripsData);
    })();
  }, []);

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <Card style={{ margin: 6 }}>
            <Card.Content>
              <Text>{item.date}</Text>
              <Text>
                {item.from} → {item.to}
              </Text>
              <Text variant="titleMedium">{item.price} FCFA</Text>
            </Card.Content>
          </Card>
        )}
      />
    </View>
  );
}
