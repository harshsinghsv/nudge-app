// NUDGE: Root app entry — loads Manrope font, sets up navigation and providers.
import React from 'react'
import { View, StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import {
  useFonts,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope'

import ContextPanel from './apps/mobile/screens/ContextPanel'
import OfferCard from './apps/mobile/screens/OfferCard'
import RedeemScreen from './apps/mobile/screens/RedeemScreen'
import ConfirmedScreen from './apps/mobile/screens/ConfirmedScreen'
import { OfferPayload, RedemptionToken } from './apps/mobile/lib/api'

export type RootStackParamList = {
  ContextPanel: undefined
  OfferCard: { offer: OfferPayload }
  RedeemScreen: { token: RedemptionToken; offer: OfferPayload }
  ConfirmedScreen: { offer: OfferPayload }
}

const Stack = createNativeStackNavigator<RootStackParamList>()
const queryClient = new QueryClient()

export default function App() {
  const [fontsLoaded] = useFonts({
    'Manrope-Regular': Manrope_400Regular,
    'Manrope-Medium': Manrope_500Medium,
    'Manrope-SemiBold': Manrope_600SemiBold,
    'Manrope-Bold': Manrope_700Bold,
    'Manrope-ExtraBold': Manrope_800ExtraBold,
  })

  if (!fontsLoaded) {
    return <View style={styles.splash} />
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="ContextPanel"
              screenOptions={{ headerShown: false, animation: 'slide_from_bottom' }}
            >
              <Stack.Screen name="ContextPanel" component={ContextPanel} />
              <Stack.Screen
                name="OfferCard"
                component={OfferCard}
                options={{ animation: 'none', presentation: 'transparentModal' }}
              />
              <Stack.Screen
                name="RedeemScreen"
                component={RedeemScreen}
                options={{ animation: 'fade_from_bottom' }}
              />
              <Stack.Screen
                name="ConfirmedScreen"
                component={ConfirmedScreen}
                options={{ animation: 'fade' }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  splash: { flex: 1, backgroundColor: '#0A0A09' },
})
