import React from 'react';
import { FlatList } from 'react-native';
import { Card, Avatar, Button, Text } from 'react-native-paper';

export default function DriverList({ data, onReserve }){
  return (
    <FlatList
      data={data}
      keyExtractor={(i)=>i.id}
      renderItem={({item}) => (
        <Card style={{ marginBottom:10 }} mode="elevated">
          <Card.Title title={item.name} subtitle={`⭐ ${item.rating} • ${item.vehicle}`} left={(props)=><Avatar.Icon {...props} icon="car" />} />
          <Card.Content><Text>ETA: {item.eta} min</Text></Card.Content>
          <Card.Actions><Button onPress={()=>onReserve(item)} mode="contained" style={{ borderRadius:20 }}>Réserver</Button></Card.Actions>
        </Card>
      )}
    />
  );
}
