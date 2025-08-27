import React from 'react';
import { Card } from 'react-native-paper';

export default function AppCard({ children, style, ...props }){
  return <Card style={[{ borderRadius:18 }, style]} {...props}><Card.Content>{children}</Card.Content></Card>;
}
