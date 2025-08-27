import React from 'react';
import { TextInput } from 'react-native-paper';

export default function AppInput(props){
  return <TextInput mode="flat" style={[{ marginBottom:8 }, props.style]} {...props} />;
}
