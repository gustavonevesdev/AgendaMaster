import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { bancoDados } from './src/banco/bancoDados';
import { temaEscuro } from './src/estilos/temas';

// Importação das telas
import TelaTreinos from './src/telas/TelaTreinos';
import TelaAlimentacao from './src/telas/TelaAlimentacao';
import TelaAgua from './src/telas/TelaAgua';
import TelaAcompanhamento from './src/telas/TelaAcompanhamento';

// Criação do navegador de abas
const Tab = createBottomTabNavigator();

export default function App() {
  // Inicializa o banco de dados ao iniciar o aplicativo
  useEffect(() => {
    bancoDados.inicializar();
  }, []);

  return (
    <NavigationContainer theme={{
      dark: true,
      colors: {
        primary: temaEscuro.cores.destaque,
        background: temaEscuro.cores.fundo,
        card: temaEscuro.cores.cartao,
        text: temaEscuro.cores.texto,
        border: temaEscuro.cores.borda,
        notification: temaEscuro.cores.erro,
      }
    }}>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Treinos') {
              iconName = focused ? 'fitness' : 'fitness-outline';
            } else if (route.name === 'Alimentação') {
              iconName = focused ? 'restaurant' : 'restaurant-outline';
            } else if (route.name === 'Água') {
              iconName = focused ? 'water' : 'water-outline';
            } else if (route.name === 'Acompanhamento') {
              iconName = focused ? 'body' : 'body-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: temaEscuro.cores.destaque,
          tabBarInactiveTintColor: temaEscuro.cores.textoSecundario,
          tabBarStyle: {
            backgroundColor: temaEscuro.cores.secundaria,
            borderTopColor: temaEscuro.cores.borda,
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
          headerStyle: {
            backgroundColor: temaEscuro.cores.secundaria,
            borderBottomColor: temaEscuro.cores.borda,
            borderBottomWidth: 1,
          },
          headerTintColor: temaEscuro.cores.texto,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        })}
      >
        <Tab.Screen 
          name="Treinos" 
          component={TelaTreinos} 
          options={{ title: 'Meus Treinos' }}
        />
        <Tab.Screen 
          name="Alimentação" 
          component={TelaAlimentacao} 
          options={{ title: 'Alimentação' }}
        />
        <Tab.Screen 
          name="Água" 
          component={TelaAgua} 
          options={{ title: 'Meta de Água' }}
        />
        <Tab.Screen 
          name="Acompanhamento" 
          component={TelaAcompanhamento} 
          options={{ title: 'Acompanhamento' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}