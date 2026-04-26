// NUDGE: Confirmed screen — warm closing beat, animated SVG check, savings summary.
import React, { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated'
import Svg, { Path, Circle } from 'react-native-svg'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { RootStackParamList } from '../../../App'
import { theme } from '../theme'

type Props = NativeStackScreenProps<RootStackParamList, 'ConfirmedScreen'>

const C = theme.colors
const F = theme.fonts
const AnimatedPath = Animated.createAnimatedComponent(Path)
const AnimatedCircle = Animated.createAnimatedComponent(Circle)

const AnimatedCheck: React.FC = () => {
  const ring = useSharedValue(283)
  const check = useSharedValue(100)

  useEffect(() => {
    ring.value = withTiming(0, { duration: 450, easing: Easing.out(Easing.cubic) })
    check.value = withDelay(300, withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) }))
  }, [])

  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: ring.value }))
  const checkProps = useAnimatedProps(() => ({ strokeDashoffset: check.value }))

  return (
    <View style={styles.checkWrap}>
      <Svg width={100} height={100} viewBox="0 0 100 100">
        <AnimatedCircle
          cx={50} cy={50} r={45}
          stroke={C.successBackground}
          strokeWidth={2}
          fill={C.successBackground}
          strokeDasharray={283}
          animatedProps={ringProps}
          strokeLinecap="round"
          transform="rotate(-90, 50, 50)"
        />
        <Circle cx={50} cy={50} r={45} stroke={C.border} strokeWidth={1} fill="none" />
        <AnimatedPath
          d="M28 52 L43 67 L72 33"
          stroke={C.success}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={100}
          animatedProps={checkProps}
        />
      </Svg>
    </View>
  )
}

export default function ConfirmedScreen({ route, navigation }: Props) {
  const { offer } = route.params
  const saved = ((offer.discount_pct / 100) * 3.5).toFixed(2)

  const op = useSharedValue(0)
  const ty = useSharedValue(10)

  useEffect(() => {
    op.value = withDelay(550, withTiming(1, { duration: 400 }))
    ty.value = withDelay(550, withTiming(0, { duration: 400 }))

    const t = setTimeout(() => {
      navigation.reset({ index: 0, routes: [{ name: 'ContextPanel' }] })
    }, 4000)
    return () => clearTimeout(t)
  }, [])

  const contentStyle = useAnimatedStyle(() => ({
    opacity: op.value,
    transform: [{ translateY: ty.value }],
  }))

  return (
    <View style={styles.container}>
      <AnimatedCheck />
      <Animated.View style={[styles.content, contentStyle]}>
        <Text style={styles.main}>Enjoy your cappuccino.</Text>
        <Text style={styles.savings}>€{saved} saved</Text>
        <Text style={styles.closing}>Offer closed  ·  Thanks for using Nudge</Text>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  checkWrap: { marginBottom: 40 },
  content: { alignItems: 'center' },
  main: {
    fontFamily: F.bold,
    fontSize: 26,
    color: C.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  savings: {
    fontFamily: F.semibold,
    fontSize: 18,
    color: C.amberText,
    textAlign: 'center',
    marginBottom: 20,
  },
  closing: {
    fontFamily: F.regular,
    fontSize: 13,
    color: C.textMuted,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
})
