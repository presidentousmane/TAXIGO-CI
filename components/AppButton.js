import React from 'react';
import { Button } from 'react-native-paper';

export default function AppButton({ children, style, ...props }){
  return <Button mode="contained" style={[{ borderRadius:26, paddingVertical:6 }, style]} {...props}>{children}</Button>;
}
