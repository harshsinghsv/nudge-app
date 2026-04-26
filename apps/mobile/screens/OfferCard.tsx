// NUDGE: Offer card — Apple Pay-style bottom sheet, warm physical card, instant to read.
import React, { useEffect, useRef, useState } from 'react'
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import * as Haptics from 'expo-haptics'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { RootStackParamList } from '../../../App'
import { api } from '../lib/api'
import { theme } from '../theme'

type Props = NativeStackScreenProps<RootStackParamList, 'OfferCard'>

const { width: SW, height: SH } = Dimensions.get('window')
const C = theme.colors
const F = theme.fonts

// ── Countdown ─────────────────────────────────────────────────────────────────
const Countdown: React.FC<{ expiresAt: string }> = ({ expiresAt }) => {
  const getS = () => Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
  const [s, setS] = useState(getS())
  const numY = useSharedValue(4)
  const numOp = useSharedValue(0)

  const flipIn = () => {
    numY.value = 4
    numOp.value = 0
    numY.value = withTiming(0, { duration: 120 })
    numOp.value = withTiming(1, { duration: 120 })
  }

  useEffect(() => {
    flipIn()
    const i = setInterval(() => { flipIn(); setS(getS()) }, 1000)
    return () => clearInterval(i)
  }, [expiresAt])

  const numStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: numY.value }],
    opacity: numOp.value,
  }))

  const urgent = s < 180
  const m = Math.floor(s / 60), sec = s % 60

  return (
    <View style={[styles.timerPill, urgent && styles.timerPillUrgent]}>
      <Text style={styles.timerIcon}>⏱</Text>
      <Animated.Text style={[styles.timerText, urgent && styles.timerTextUrgent, numStyle]}>
        {m}:{sec.toString().padStart(2, '0')}
      </Animated.Text>
    </View>
  )
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function OfferCard({ route, navigation }: Props) {
  const { offer } = route.params
  const expiresAt = useRef(
    new Date(Date.now() + offer.expires_minutes * 60 * 1000).toISOString()
  ).current

  // Card entrance
  const cardY = useSharedValue(SH)
  const scrimOp = useSharedValue(0)

  // Content stagger
  const logoScale = useSharedValue(0)
  const headlineOp = useSharedValue(0)
  const headlineY = useSharedValue(8)

  // Swipe / dismiss
  const swipeY = useSharedValue(0)

  // Button
  const btnScale = useSharedValue(1)
  const arrowX = useSharedValue(0)

  useEffect(() => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)

    // Card springs up
    cardY.value = withSpring(0, { damping: 20, stiffness: 200 })
    scrimOp.value = withTiming(0.4, { duration: 300 })

    // Stagger content
    logoScale.value = withDelay(200, withSpring(1, { damping: 14, stiffness: 160 }))
    headlineOp.value = withDelay(300, withTiming(1, { duration: 300 }))
    headlineY.value = withDelay(300, withTiming(0, { duration: 300 }))
  }, [])

  const goBack = () => navigation.goBack()

  // Swipe-down to dismiss
  const swipeGesture = Gesture.Pan()
    .onUpdate(e => {
      if (e.translationY > 0) swipeY.value = e.translationY
    })
    .onEnd(e => {
      if (e.translationY > 120) {
        cardY.value = withTiming(SH, { duration: 250 })
        scrimOp.value = withTiming(0, { duration: 200 }, () => runOnJS(goBack)())
      } else {
        swipeY.value = withSpring(0)
      }
    })

  const dismissDown = () => {
    cardY.value = withTiming(SH, { duration: 300, easing: Easing.in(Easing.cubic) })
    scrimOp.value = withTiming(0, { duration: 250 }, () => runOnJS(goBack)())
  }

  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrimOp.value }))
  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: cardY.value + swipeY.value },
    ],
  }))
  const logoStyle = useAnimatedStyle(() => ({ transform: [{ scale: logoScale.value }] }))
  const headlineStyle = useAnimatedStyle(() => ({
    opacity: headlineOp.value,
    transform: [{ translateY: headlineY.value }],
  }))
  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }))
  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: arrowX.value }],
  }))

  const handleRedeem = async () => {
    try {
      const { data } = await api.redeem(offer.offer_id)
      navigation.replace('RedeemScreen', { token: data, offer })
    } catch {
      navigation.replace('RedeemScreen', {
        token: {
          token: `NDG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          qr_value: `nudge://redeem/${offer.offer_id}`,
          offer_id: offer.offer_id,
          expires_at: expiresAt,
          status: 'pending',
        },
        offer,
      })
    }
  }

  const initial = offer.merchant_name.charAt(0).toUpperCase()

  return (
    <View style={styles.root}>
      {/* Scrim */}
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]} />

      {/* Card */}
      <GestureDetector gesture={swipeGesture}>
        <Animated.View style={[styles.card, cardStyle]}>

          {/* Drag handle */}
          <View style={styles.handle} />

          {/* Merchant row */}
          <View style={styles.merchantRow}>
            <Animated.View style={[styles.merchantLogo, logoStyle]}>
              <Text style={styles.merchantInitial}>{initial}</Text>
            </Animated.View>
            <View style={styles.merchantInfo}>
              <Text style={styles.merchantName}>{offer.merchant_name}</Text>
              <View style={styles.distancePill}>
                <Text style={styles.distanceText}>📍 {offer.distance_m}m away</Text>
              </View>
            </View>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Headline + body */}
          <Animated.View style={headlineStyle}>
            <Text style={styles.headline} numberOfLines={2}>{offer.headline}</Text>
            <Text style={styles.body} numberOfLines={2}>{offer.body}</Text>
          </Animated.View>

          {/* Offer row */}
          <View style={styles.offerRow}>
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{offer.discount_pct}% off</Text>
            </View>
            <Countdown expiresAt={expiresAt} />
          </View>

          {/* Redeem button */}
          <Animated.View style={btnStyle}>
            <TouchableOpacity
              style={styles.redeemBtn}
              onPressIn={() => {
                btnScale.value = withTiming(0.97, { duration: 80 })
                arrowX.value = withSpring(2)
              }}
              onPressOut={() => {
                btnScale.value = withSpring(1)
                arrowX.value = withSpring(0)
              }}
              onPress={handleRedeem}
              activeOpacity={1}
            >
              <Text style={styles.redeemText}>Redeem now</Text>
              <Animated.Text style={[styles.redeemArrow, arrowStyle]}> →</Animated.Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Dismiss */}
          <TouchableOpacity onPress={dismissDown} style={styles.dismissWrap}>
            <Text style={styles.dismissText}>Not right now</Text>
          </TouchableOpacity>

        </Animated.View>
      </GestureDetector>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  scrim: {
    backgroundColor: '#1A1A18',
  },
  card: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 8,
    ...theme.shadow.cardStrong,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.borderStrong,
    alignSelf: 'center',
    marginBottom: 20,
    marginTop: 4,
  },

  // Merchant
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  merchantLogo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantInitial: { fontFamily: F.bold, fontSize: 22, color: C.accent },
  merchantInfo: { flex: 1 },
  merchantName: { fontFamily: F.semibold, fontSize: 15, color: C.textPrimary, marginBottom: 4 },
  distancePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#F5F5F3',
    borderRadius: theme.radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  distanceText: { fontFamily: F.regular, fontSize: 12, color: C.textMuted },

  divider: { height: 1, backgroundColor: C.border, marginBottom: 16 },

  // Content
  headline: {
    fontFamily: F.bold,
    fontSize: 34,
    color: C.textPrimary,
    lineHeight: 40,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  body: {
    fontFamily: F.regular,
    fontSize: 16,
    color: C.textSecondary,
    lineHeight: 23,
    marginBottom: 20,
  },

  // Offer row
  offerRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  discountBadge: {
    backgroundColor: C.amberBackground,
    borderRadius: theme.radius.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  discountText: { fontFamily: F.semibold, fontSize: 15, color: C.amberText },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F5F5F3',
    borderRadius: theme.radius.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  timerPillUrgent: { backgroundColor: C.redBackground },
  timerIcon: { fontSize: 13 },
  timerText: { fontFamily: F.medium, fontSize: 15, color: C.textMuted },
  timerTextUrgent: { color: C.red },

  // Button
  redeemBtn: {
    backgroundColor: C.textPrimary,
    borderRadius: 16,
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 0,
  },
  redeemText: { fontFamily: F.semibold, fontSize: 17, color: C.textInverse },
  redeemArrow: { fontFamily: F.semibold, fontSize: 17, color: C.textInverse },

  dismissWrap: { alignItems: 'center', paddingTop: 16 },
  dismissText: { fontFamily: F.regular, fontSize: 14, color: C.textMuted },
})
