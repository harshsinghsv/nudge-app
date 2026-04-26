// NUDGE: Home screen — warm consumer app feel, live context signals, city illustration.
import React, { useEffect, useRef, useState } from 'react'
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Platform,
  Dimensions,
} from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated'
import Svg, { Rect, Path, Circle, G } from 'react-native-svg'
import * as Haptics from 'expo-haptics'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { RootStackParamList } from '../../../App'
import { api, ContextState } from '../lib/api'
import { theme } from '../theme'

type Props = NativeStackScreenProps<RootStackParamList, 'ContextPanel'>

const { width: SW } = Dimensions.get('window')

function shouldTrigger(ctx: ContextState): boolean {
  const now = new Date()
  const total = now.getHours() * 60 + now.getMinutes()
  return ctx.weather.temp_c < 15 && ctx.payone_density_pct < 50 && total >= 600 && total <= 900
}

function getMockContext(): ContextState {
  return {
    weather: { temp_c: 11, condition: 'Overcast' },
    payone_density_pct: 32,
    merchant_id: 'cafe-kern-001',
    merchant_name: 'Cafe Kern',
    distance_m: 80,
    timestamp: new Date().toISOString(),
  }
}

function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning.'
  if (h < 17) return 'Good afternoon.'
  return 'Good evening.'
}

function formatTime(): string {
  return new Date().toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' })
}

// ── City illustration with floating pin ──────────────────────────────────────
const CityIllustration: React.FC = () => {
  const pinY = useSharedValue(0)

  useEffect(() => {
    pinY.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    )
  }, [])

  const pinStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pinY.value }],
  }))

  const W = Math.min(SW - 48, 340)
  const cx = W / 2

  return (
    <View style={styles.illustrationWrap}>
      <Svg width={W} height={160} viewBox={`0 0 ${W} 160`}>
        {/* Building left */}
        <Rect x={cx - 130} y={60} width={60} height={90} rx={6} fill="#F0EFFB" />
        <Rect x={cx - 120} y={72} width={14} height={14} rx={2} fill="#C8C5EE" />
        <Rect x={cx - 100} y={72} width={14} height={14} rx={2} fill="#C8C5EE" />
        <Rect x={cx - 120} y={92} width={14} height={14} rx={2} fill="#C8C5EE" />
        <Rect x={cx - 100} y={92} width={14} height={14} rx={2} fill="#C8C5EE" />

        {/* Building right */}
        <Rect x={cx + 70} y={40} width={56} height={110} rx={6} fill="#FEF3DC" />
        <Rect x={cx + 80} y={54} width={12} height={12} rx={2} fill="#F0D090" />
        <Rect x={cx + 98} y={54} width={12} height={12} rx={2} fill="#F0D090" />
        <Rect x={cx + 80} y={74} width={12} height={12} rx={2} fill="#F0D090" />
        <Rect x={cx + 98} y={74} width={12} height={12} rx={2} fill="#F0D090" />

        {/* Café building — center, tallest */}
        <Rect x={cx - 36} y={30} width={72} height={120} rx={8} fill="#E8E6F8" />
        {/* Café sign */}
        <Rect x={cx - 22} y={44} width={44} height={16} rx={4} fill="#534AB7" opacity={0.15} />
        {/* Coffee cup body */}
        <Rect x={cx - 14} y={72} width={28} height={22} rx={4} fill="#534AB7" opacity={0.2} />
        {/* Cup rim (trapezoid via path) */}
        <Path d={`M${cx - 16} 72 L${cx + 16} 72 L${cx + 13} 68 L${cx - 13} 68 Z`} fill="#534AB7" opacity={0.25} />
        {/* Cup handle */}
        <Path d={`M${cx + 14} 76 Q${cx + 22} 76 ${cx + 22} 82 Q${cx + 22} 88 ${cx + 14} 88`} stroke="#534AB7" strokeWidth={2.5} fill="none" opacity={0.3} strokeLinecap="round" />
        {/* Door */}
        <Rect x={cx - 10} y={116} width={20} height={34} rx={4} fill="#534AB7" opacity={0.15} />
      </Svg>

      {/* Floating pin — absolutely positioned over café */}
      <Animated.View style={[styles.pinWrap, pinStyle]}>
        <View style={styles.pinCircle}>
          <Text style={styles.pinDot}>·</Text>
        </View>
        <View style={styles.pinTail} />
      </Animated.View>
    </View>
  )
}

// ── Pulsing dots ─────────────────────────────────────────────────────────────
const PulsingDots: React.FC = () => {
  const dots = [useSharedValue(1), useSharedValue(0.3), useSharedValue(0.1)]

  useEffect(() => {
    dots.forEach((d, i) => {
      d.value = withDelay(
        i * 300,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 600 }),
            withTiming(0.15, { duration: 600 })
          ),
          -1,
          false
        )
      )
    })
  }, [])

  return (
    <View style={styles.dotsRow}>
      {dots.map((d, i) => {
        const style = useAnimatedStyle(() => ({ opacity: d.value }))
        return <Animated.View key={i} style={[styles.dot, style]} />
      })}
    </View>
  )
}

// ── Context pill ─────────────────────────────────────────────────────────────
const ContextPill: React.FC<{ icon: string; text: string }> = ({ icon, text }) => (
  <View style={styles.pill}>
    <Text style={styles.pillIcon}>{icon}</Text>
    <Text style={styles.pillText}>{text}</Text>
  </View>
)

// ── Shimmer text for triggered state ─────────────────────────────────────────
const ShimmerText: React.FC<{ text: string }> = ({ text }) => {
  const op = useSharedValue(0.5)
  useEffect(() => {
    op.value = withRepeat(
      withSequence(withTiming(1, { duration: 600 }), withTiming(0.5, { duration: 600 })),
      -1, false
    )
  }, [])
  const style = useAnimatedStyle(() => ({ opacity: op.value }))
  return (
    <Animated.Text style={[styles.shimmerText, style]}>{text}</Animated.Text>
  )
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function ContextPanel({ navigation }: Props) {
  const [ctx, setCtx] = useState<ContextState>(getMockContext())
  const [triggered, setTriggered] = useState(false)
  const [loading, setLoading] = useState(false)
  const [now, setNow] = useState(formatTime())
  const hasNavigated = useRef(false)

  useEffect(() => {
    const fetchCtx = async () => {
      try {
        const { data } = await api.getContext()
        setCtx(data)
      } catch {
        setCtx(getMockContext())
      }
    }
    fetchCtx()
    const c = setInterval(fetchCtx, 5000)
    const t = setInterval(() => setNow(formatTime()), 30000)
    return () => { clearInterval(c); clearInterval(t) }
  }, [])

  useEffect(() => {
    const fired = shouldTrigger(ctx)
    setTriggered(fired)
    if (fired && !hasNavigated.current) {
      hasNavigated.current = true
      fireTrigger(ctx)
    }
  }, [ctx])

  useEffect(() => {
    const unsub = navigation.addListener('focus', () => {
      hasNavigated.current = false
      setTriggered(false)
    })
    return unsub
  }, [navigation])

  const fireTrigger = async (context: ContextState) => {
    if (loading) return
    setLoading(true)
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    try {
      const { data } = await api.generateOffer(context)
      navigation.push('OfferCard', { offer: data })
    } catch {
      navigation.push('OfferCard', {
        offer: {
          offer_id: `offer-${Date.now()}`,
          merchant_name: context.merchant_name,
          distance_m: context.distance_m,
          headline: 'Cold out there?',
          body: `Your cappuccino is waiting at ${context.merchant_name} — freshly brewed.`,
          discount_pct: 15,
          expires_minutes: 12,
          tone: 'warm',
        },
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSimulate = () => {
    const sim: ContextState = {
      ...ctx,
      weather: { temp_c: 9, condition: 'Overcast' },
      payone_density_pct: 28,
    }
    setTriggered(true)
    fireTrigger(sim)
  }

  const weatherIcon = ctx.weather.condition.toLowerCase().includes('rain') ? '🌧️'
    : ctx.weather.condition.toLowerCase().includes('cloud') || ctx.weather.condition.toLowerCase().includes('overcast') ? '☁️'
    : '☀️'

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.wordmark}>nudge</Text>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>MK</Text>
        </View>
      </View>

      {/* Location chip */}
      <View style={styles.locationChip}>
        <Text style={styles.locationIcon}>📍</Text>
        <Text style={styles.locationText}>Old Town, Stuttgart</Text>
      </View>

      {/* Greeting */}
      <View style={styles.greetingSection}>
        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.greetingSubtitle}>We're watching for the perfect moment.</Text>
      </View>

      {/* City illustration */}
      <CityIllustration />

      {/* Context pills */}
      <View style={styles.pillsRow}>
        <ContextPill icon={weatherIcon} text={`${ctx.weather.temp_c}°C · ${ctx.weather.condition}`} />
        <ContextPill icon="📊" text={`${ctx.merchant_name} · quiet`} />
        <ContextPill icon="🕐" text={now} />
      </View>

      {/* Status card */}
      <View style={[styles.statusCard, triggered && styles.statusCardAmber]}>
        {!triggered ? (
          <>
            <Text style={styles.statusLabel}>STATUS</Text>
            <Text style={styles.statusHeading}>Watching for{'\n'}your moment</Text>
            <Text style={styles.statusBody}>
              We'll alert you when a nearby café has a quiet table and something worth your time.
            </Text>
            <PulsingDots />
          </>
        ) : (
          <>
            <Text style={[styles.statusLabel, styles.statusLabelAmber]}>MOMENT FOUND</Text>
            <Text style={[styles.statusHeading, styles.statusHeadingAmber]}>
              A quiet café is 80m away
            </Text>
            <ShimmerText text="Generating your offer…" />
          </>
        )}
      </View>

      {/* Demo controls — only visible in development builds */}
      {__DEV__ && (
        <View style={styles.demoSection}>
          <View style={styles.demoDivider} />
          <Text style={styles.demoLabel}>DEMO CONTROLS</Text>
          <TouchableOpacity
            style={[styles.simButton, loading && styles.simButtonDisabled]}
            onPress={handleSimulate}
            disabled={loading}
            activeOpacity={0.7}
          >
            <Text style={styles.simButtonText}>
              {loading ? 'Generating...' : 'Simulate trigger →'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  )
}

const C = theme.colors
const F = theme.fonts

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: C.background },
  container: { paddingBottom: 48 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 16,
  },
  wordmark: {
    fontFamily: F.bold,
    fontSize: 22,
    color: C.accent,
    letterSpacing: -0.5,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: F.semibold, fontSize: 13, color: C.accent },

  // Location
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginHorizontal: 24,
    backgroundColor: C.accentLight,
    borderRadius: theme.radius.full,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 28,
    gap: 4,
  },
  locationIcon: { fontSize: 13 },
  locationText: { fontFamily: F.medium, fontSize: 13, color: C.accent },

  // Greeting
  greetingSection: { paddingHorizontal: 24, marginBottom: 24 },
  greeting: { fontFamily: F.bold, fontSize: 32, color: C.textPrimary, letterSpacing: -0.5, marginBottom: 6 },
  greetingSubtitle: { fontFamily: F.regular, fontSize: 15, color: C.textMuted },

  // Illustration
  illustrationWrap: {
    alignItems: 'center',
    height: 160,
    marginBottom: 20,
    position: 'relative',
  },
  pinWrap: {
    position: 'absolute',
    top: 14,
    alignItems: 'center',
  },
  pinCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinDot: { color: '#fff', fontSize: 16, lineHeight: 20 },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: C.accent,
  },

  // Pills
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: theme.radius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pillIcon: { fontSize: 13 },
  pillText: { fontFamily: F.regular, fontSize: 13, color: C.textSecondary },

  // Status card
  statusCard: {
    marginHorizontal: 16,
    backgroundColor: C.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    ...theme.shadow.cardStrong,
  },
  statusCardAmber: {
    backgroundColor: C.amberBackground,
    borderWidth: 1,
    borderColor: '#F0D090',
  },
  statusLabel: {
    fontFamily: F.semibold,
    fontSize: 11,
    color: C.textMuted,
    letterSpacing: 1,
    marginBottom: 10,
  },
  statusLabelAmber: { color: C.amber },
  statusHeading: {
    fontFamily: F.semibold,
    fontSize: 22,
    color: C.textPrimary,
    lineHeight: 28,
    marginBottom: 10,
  },
  statusHeadingAmber: { fontFamily: F.bold, color: C.amberText },
  statusBody: {
    fontFamily: F.regular,
    fontSize: 14,
    color: C.textMuted,
    lineHeight: 20,
    marginBottom: 20,
  },
  shimmerText: {
    fontFamily: F.regular,
    fontSize: 14,
    color: C.amber,
    marginTop: 4,
  },

  // Dots
  dotsRow: { flexDirection: 'row', gap: 6 },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.accent,
  },

  // Demo controls
  demoSection: { paddingHorizontal: 24 },
  demoDivider: { height: 1, backgroundColor: C.border, marginBottom: 14 },
  demoLabel: {
    fontFamily: F.semibold,
    fontSize: 11,
    color: C.textMuted,
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 10,
  },
  simButton: {
    borderWidth: 1,
    borderColor: C.accent,
    borderRadius: 10,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  simButtonDisabled: { opacity: 0.4 },
  simButtonText: { fontFamily: F.medium, fontSize: 14, color: C.accent },
})
