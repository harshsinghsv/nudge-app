// NUDGE: Redeem screen — warm, clean QR presentation using theme tokens.
import React, { useEffect, useRef, useState } from 'react'
import { StyleSheet, Text, View, Platform } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated'
import QRCode from 'react-native-qrcode-svg'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { RootStackParamList } from '../../../App'
import { api, RedemptionToken } from '../lib/api'
import { theme } from '../theme'

type Props = NativeStackScreenProps<RootStackParamList, 'RedeemScreen'>
const C = theme.colors
const F = theme.fonts

const ValidityTimer: React.FC<{ expiresAt: string }> = ({ expiresAt }) => {
  const getS = () => Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
  const [s, setS] = useState(getS())
  useEffect(() => {
    const i = setInterval(() => setS(getS()), 1000)
    return () => clearInterval(i)
  }, [expiresAt])
  const m = Math.floor(s / 60), sec = s % 60
  return <Text style={styles.validity}>Valid for {m}:{sec.toString().padStart(2, '0')}</Text>
}

export default function RedeemScreen({ route, navigation }: Props) {
  const { token, offer } = route.params
  const [tokenData, setTokenData] = useState<RedemptionToken>(token)
  const hasNav = useRef(false)

  const scale = useSharedValue(0.75)
  const op = useSharedValue(0)

  useEffect(() => {
    scale.value = withSpring(1, { damping: 16, stiffness: 130 })
    op.value = withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) })
  }, [])

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: op.value,
  }))

  useEffect(() => {
    const poll = setInterval(async () => {
      try {
        const { data } = await api.getTokenStatus(tokenData.token)
        setTokenData(data)
        if (data.status === 'redeemed' && !hasNav.current) {
          hasNav.current = true
          navigation.replace('ConfirmedScreen', { offer })
        }
      } catch {}
    }, 2000)

    const demo = setTimeout(() => {
      if (!hasNav.current) {
        hasNav.current = true
        navigation.replace('ConfirmedScreen', { offer })
      }
    }, 8000)

    return () => { clearInterval(poll); clearTimeout(demo) }
  }, [])

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <Text style={styles.merchant}>{offer.merchant_name}</Text>
        <Text style={styles.instruction}>Show this to the cashier</Text>
      </View>

      <Animated.View style={[styles.qrCard, cardStyle]}>
        <View style={styles.qrInner}>
          <QRCode
            value={tokenData.qr_value || `nudge://redeem/${tokenData.token}`}
            size={Platform.OS === 'web' ? 180 : 220}
            color={C.textPrimary}
            backgroundColor={C.surface}
          />
        </View>
        <View style={styles.tokenChip}>
          <Text style={styles.tokenText}>{tokenData.token}</Text>
        </View>
      </Animated.View>

      <View style={styles.summary}>
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>{offer.discount_pct}% off</Text>
        </View>
        <ValidityTimer expiresAt={tokenData.expires_at} />
      </View>

      <View style={styles.statusRow}>
        <View style={styles.statusDot} />
        <Text style={styles.statusText}>Waiting for cashier scan</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  top: { alignItems: 'center', marginBottom: 36 },
  merchant: {
    fontFamily: F.bold,
    fontSize: 26,
    color: C.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  instruction: { fontFamily: F.regular, fontSize: 14, color: C.textMuted },

  qrCard: {
    backgroundColor: C.surface,
    borderRadius: theme.radius.xl,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
    ...theme.shadow.cardStrong,
    marginBottom: 28,
  },
  qrInner: { borderRadius: theme.radius.sm, overflow: 'hidden', marginBottom: 20 },
  tokenChip: {
    backgroundColor: C.background,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tokenText: { fontFamily: 'monospace', fontSize: 12, color: C.textMuted, letterSpacing: 1.5 },

  summary: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  discountBadge: {
    backgroundColor: C.amberBackground,
    borderRadius: theme.radius.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  discountText: { fontFamily: F.semibold, fontSize: 14, color: C.amberText },
  validity: { fontFamily: F.medium, fontSize: 14, color: C.textSecondary },

  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.amber },
  statusText: { fontFamily: F.regular, fontSize: 13, color: C.textMuted },
})
