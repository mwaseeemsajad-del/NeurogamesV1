import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Check, X, Zap, Brain, Users, Bot, Crown,
  TrendingUp, Shield, Sparkles, ChevronDown,
} from 'lucide-react'
import { animations } from '@/styles/animations'

type BillingCycle = 'monthly' | 'yearly'

interface PlanFeature {
  text: string
  included: boolean
  highlight?: boolean
}

interface Plan {
  id: string
  name: string
  badge?: string
  badgeColor?: string
  monthlyPrice: number
  yearlyPrice: number
  description: string
  accentFrom: string
  accentTo: string
  borderColor: string
  glowColor: string
  cta: string
  ctaStyle: 'outline' | 'purple' | 'gold'
  features: PlanFeature[]
}

const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: 'Start training your brain with core games and basic tracking.',
    accentFrom: 'rgba(255,255,255,0.06)',
    accentTo: 'rgba(255,255,255,0.02)',
    borderColor: 'rgba(255,255,255,0.08)',
    glowColor: 'transparent',
    cta: 'Current Plan',
    ctaStyle: 'outline',
    features: [
      { text: '5 brain training games',       included: true  },
      { text: 'Basic skill tracking',          included: true  },
      { text: 'Daily challenges',              included: true  },
      { text: '7-day history',                 included: true  },
      { text: 'Global leaderboard (view)',     included: true  },
      { text: 'Friend system',                 included: false },
      { text: 'Profile comparison',            included: false },
      { text: 'Activity feed',                 included: false },
      { text: 'Advanced analytics',            included: false },
      { text: 'AI Brain Coach',                included: false },
      { text: 'Custom video backgrounds',      included: false },
      { text: 'Premium themes',                included: false },
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    badge: 'Most Popular',
    badgeColor: '#7C3AED',
    monthlyPrice: 9.99,
    yearlyPrice: 6.99,
    description: 'Unlock social features, all games, and deep analytics.',
    accentFrom: 'rgba(124,58,237,0.12)',
    accentTo: 'rgba(124,58,237,0.04)',
    borderColor: 'rgba(124,58,237,0.4)',
    glowColor: 'rgba(124,58,237,0.15)',
    cta: 'Start Free Trial',
    ctaStyle: 'purple',
    features: [
      { text: 'All 50+ brain training games',    included: true, highlight: true },
      { text: 'Full skill tree + XP system',     included: true  },
      { text: 'Daily + weekly challenges',       included: true  },
      { text: 'Unlimited history',               included: true  },
      { text: 'Global + friends leaderboard',   included: true  },
      { text: 'Friend system (up to 100)',       included: true, highlight: true },
      { text: 'Profile comparison',              included: true, highlight: true },
      { text: 'Activity feed',                   included: true, highlight: true },
      { text: 'Advanced analytics & reports',    included: true, highlight: true },
      { text: 'AI Brain Coach',                  included: false },
      { text: 'Custom video backgrounds',        included: true  },
      { text: '20 premium themes',               included: true  },
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    badge: 'Best Value',
    badgeColor: '#F59E0B',
    monthlyPrice: 19.99,
    yearlyPrice: 13.99,
    description: 'Everything in Premium plus AI-powered personal coaching.',
    accentFrom: 'rgba(245,158,11,0.1)',
    accentTo: 'rgba(245,158,11,0.03)',
    borderColor: 'rgba(245,158,11,0.35)',
    glowColor: 'rgba(245,158,11,0.12)',
    cta: 'Start Free Trial',
    ctaStyle: 'gold',
    features: [
      { text: 'Everything in Premium',           included: true, highlight: true },
      { text: 'AI Brain Coach (daily plans)',    included: true, highlight: true },
      { text: 'AI weakness analysis',            included: true, highlight: true },
      { text: 'AI personalised training path',   included: true, highlight: true },
      { text: 'AI weekly brain reports',         included: true, highlight: true },
      { text: 'Tournament access',               included: true, highlight: true },
      { text: 'Unlimited friends',               included: true  },
      { text: 'Priority leaderboard',            included: true  },
      { text: 'Exclusive Pro achievements',      included: true  },
      { text: 'Early access to new games',       included: true  },
      { text: 'Dedicated support',               included: true  },
      { text: 'All themes + custom themes',      included: true  },
    ],
  },
]

const SOCIAL_FEATURES = [
  { icon: Users,       color: '#818CF8', title: 'Friends System',      desc: 'Add up to 100 friends, track their progress, and stay motivated together.' },
  { icon: TrendingUp,  color: '#67E8F9', title: 'Profile Comparison',  desc: 'Compare Brain Age, skill trees, XP, and achievements side-by-side.' },
  { icon: Crown,       color: '#FCD34D', title: 'Friends Leaderboard', desc: 'Compete with your circle on weekly and monthly rankings.' },
  { icon: Sparkles,    color: '#F9A8D4', title: 'Activity Feed',       desc: 'See when friends unlock achievements, level up, or set new records.' },
]

const AI_FEATURES = [
  { icon: Brain,      color: '#A78BFA', title: 'Personalised Training Plan',  desc: 'AI builds a daily schedule targeting your weakest cognitive areas.' },
  { icon: Bot,        color: '#67E8F9', title: 'Real-Time Game Analysis',     desc: 'After each session the coach breaks down your performance in detail.' },
  { icon: Shield,     color: '#6EE7B7', title: 'Weakness Detection',          desc: 'Identifies patterns across hundreds of sessions to find blind spots.' },
  { icon: Zap,        color: '#FCD34D', title: 'Weekly Brain Reports',        desc: 'Detailed PDF-style reports on cognitive trends and improvement rate.' },
]

const FAQS = [
  { q: 'Can I cancel anytime?',                     a: 'Yes. Cancel anytime from Settings — you keep access until the billing period ends. No questions asked.' },
  { q: 'Is there a free trial?',                    a: '7-day free trial on Premium and Pro. No credit card required to start.' },
  { q: 'What payment methods are accepted?',        a: 'Visa, Mastercard, Amex, PayPal, and Apple Pay / Google Pay.' },
  { q: 'Can I switch between plans?',               a: 'Yes. Upgrade or downgrade anytime. Prorated billing is applied automatically.' },
  { q: 'How does the AI Coach work?',               a: 'The coach analyses your game sessions and builds adaptive training plans. It runs completely inside NeuroGames — no data leaves the platform.' },
]

function PlanCard({ plan, billing, current }: { plan: Plan; billing: BillingCycle; current?: boolean }) {
  const price = billing === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice
  const isGold = plan.ctaStyle === 'gold'
  const isPurple = plan.ctaStyle === 'purple'

  return (
    <motion.div
      variants={animations.staggerItem}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      style={{
        position: 'relative',
        borderRadius: '20px',
        padding: '28px 24px',
        background: `linear-gradient(160deg, ${plan.accentFrom}, ${plan.accentTo})`,
        border: `1px solid ${plan.borderColor}`,
        boxShadow: plan.glowColor !== 'transparent' ? `0 0 40px ${plan.glowColor}, 0 0 80px ${plan.glowColor}` : 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        flex: 1,
        minWidth: 0,
      }}
    >
      {plan.badge && (
        <div style={{
          position: 'absolute', top: '-11px', left: '50%', transform: 'translateX(-50%)',
          padding: '4px 14px', borderRadius: '99px',
          fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em',
          color: '#fff', background: plan.badgeColor,
          boxShadow: `0 0 16px ${plan.badgeColor}60`,
          whiteSpace: 'nowrap',
        }}>
          {plan.badge}
        </div>
      )}

      {/* Header */}
      <div>
        <p style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', marginBottom: '6px' }}>
          {plan.name}
        </p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '8px' }}>
          {price === 0 ? (
            <span style={{ fontSize: '36px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA', letterSpacing: '-0.03em' }}>Free</span>
          ) : (
            <>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.4)', alignSelf: 'flex-start', marginTop: '8px' }}>$</span>
              <span style={{ fontSize: '36px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA', letterSpacing: '-0.03em', lineHeight: 1 }}>{price.toFixed(2)}</span>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', alignSelf: 'flex-end', marginBottom: '4px' }}>/mo</span>
            </>
          )}
        </div>
        {billing === 'yearly' && price > 0 && (
          <p style={{ fontSize: '11px', color: '#34D399', fontWeight: 600, marginBottom: '6px' }}>
            Save ${((plan.monthlyPrice - plan.yearlyPrice) * 12).toFixed(0)}/year
          </p>
        )}
        <p style={{ fontSize: '12px', lineHeight: 1.6, color: 'rgba(255,255,255,0.38)' }}>{plan.description}</p>
      </div>

      {/* CTA */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        style={{
          width: '100%', padding: '12px',
          borderRadius: '12px',
          fontSize: '13px', fontWeight: 800,
          fontFamily: 'var(--font-display)',
          cursor: current ? 'default' : 'pointer',
          border: 'none',
          background: current
            ? 'rgba(255,255,255,0.06)'
            : isGold
              ? 'linear-gradient(135deg, #D97706, #F59E0B, #FCD34D)'
              : isPurple
                ? 'linear-gradient(135deg, #6D28D9, #7C3AED, #A78BFA)'
                : 'rgba(255,255,255,0.08)',
          color: current ? 'rgba(255,255,255,0.4)' : '#fff',
          boxShadow: current ? 'none' : isGold
            ? '0 0 20px rgba(245,158,11,0.4)'
            : isPurple
              ? '0 0 20px rgba(124,58,237,0.4)'
              : 'none',
        }}
      >
        {current ? 'Current Plan' : plan.cta}
      </motion.button>

      {/* Feature list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {plan.features.map(f => (
          <div key={f.text} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <div style={{
              width: '16px', height: '16px', borderRadius: '50%', flexShrink: 0, marginTop: '1px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: f.included
                ? isGold ? 'rgba(245,158,11,0.2)' : isPurple ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.1)'
                : 'rgba(255,255,255,0.04)',
            }}>
              {f.included
                ? <Check size={9} color={isGold ? '#F59E0B' : isPurple ? '#A78BFA' : 'rgba(255,255,255,0.5)'} strokeWidth={3} />
                : <X size={9} color="rgba(255,255,255,0.15)" strokeWidth={2.5} />
              }
            </div>
            <span style={{
              fontSize: '12px', lineHeight: 1.5,
              color: f.included
                ? f.highlight ? '#FAFAFA' : 'rgba(255,255,255,0.6)'
                : 'rgba(255,255,255,0.2)',
              fontWeight: f.highlight ? 600 : 400,
            }}>
              {f.text}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

function FeatureBlock({ items }: { items: typeof SOCIAL_FEATURES }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
      {items.map(({ icon: Icon, color, title, desc }) => (
        <motion.div
          key={title}
          variants={animations.staggerItem}
          style={{
            padding: '20px',
            borderRadius: '16px',
            background: `rgba(255,255,255,0.03)`,
            border: `1px solid rgba(255,255,255,0.07)`,
            display: 'flex', gap: '14px',
          }}
        >
          <div style={{
            width: '38px', height: '38px', borderRadius: '10px', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `${color}18`, border: `1px solid ${color}30`,
          }}>
            <Icon size={17} color={color} />
          </div>
          <div>
            <p style={{ fontSize: '13px', fontWeight: 700, color: '#FAFAFA', marginBottom: '5px' }}>{title}</p>
            <p style={{ fontSize: '11px', lineHeight: 1.6, color: 'rgba(255,255,255,0.38)' }}>{desc}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <motion.div
      style={{
        borderRadius: '14px',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
      onClick={() => setOpen(o => !o)}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', gap: '12px' }}>
        <p style={{ fontSize: '13px', fontWeight: 600, color: '#FAFAFA' }}>{q}</p>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ flexShrink: 0 }}>
          <ChevronDown size={15} color="rgba(255,255,255,0.35)" />
        </motion.div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
          >
            <p style={{ padding: '0 18px 16px', fontSize: '12px', lineHeight: 1.7, color: 'rgba(255,255,255,0.45)' }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function Subscription() {
  const [billing, setBilling] = useState<BillingCycle>('yearly')

  return (
    <motion.div
      variants={animations.staggerContainer}
      initial="initial"
      animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '56px', maxWidth: '1200px', paddingBottom: '48px' }}
    >
      {/* ── Hero ─────────────────────────────────────────── */}
      <motion.div variants={animations.slideUp} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '5px 14px', borderRadius: '99px',
          fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em',
          color: '#A78BFA', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)',
        }}>
          <Crown size={11} /> Upgrade your brain
        </div>

        <h1 style={{
          fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900,
          fontFamily: 'var(--font-display)', letterSpacing: '-0.03em',
          color: '#FAFAFA', lineHeight: 1.1, maxWidth: '600px',
        }}>
          Train smarter with<br />
          <span style={{ background: 'linear-gradient(90deg, #7C3AED, #A78BFA, #F59E0B)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            premium features
          </span>
        </h1>

        <p style={{ fontSize: '14px', lineHeight: 1.7, color: 'rgba(255,255,255,0.45)', maxWidth: '480px' }}>
          Unlock social features, AI coaching, unlimited games, and deep cognitive analytics — everything you need to unlock your brain's full potential.
        </p>

        {/* Billing toggle */}
        <div style={{
          display: 'inline-flex', borderRadius: '12px', padding: '4px',
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          position: 'relative',
        }}>
          {(['monthly', 'yearly'] as BillingCycle[]).map(cycle => (
            <button
              key={cycle}
              onClick={() => setBilling(cycle)}
              style={{
                position: 'relative', padding: '7px 20px',
                borderRadius: '9px', border: 'none', cursor: 'pointer',
                fontSize: '12px', fontWeight: 700, textTransform: 'capitalize',
                background: billing === cycle ? 'rgba(124,58,237,0.9)' : 'transparent',
                color: billing === cycle ? '#fff' : 'rgba(255,255,255,0.4)',
                transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', gap: '6px',
              }}
            >
              {cycle}
              {cycle === 'yearly' && (
                <span style={{
                  fontSize: '9px', fontWeight: 800, padding: '2px 6px', borderRadius: '99px',
                  background: billing === 'yearly' ? 'rgba(255,255,255,0.2)' : 'rgba(52,211,153,0.15)',
                  color: billing === 'yearly' ? '#fff' : '#34D399',
                }}>
                  Save 30%
                </span>
              )}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Plans ───────────────────────────────────────── */}
      <motion.div
        variants={animations.staggerContainer}
        style={{ display: 'flex', gap: '16px', alignItems: 'stretch' }}
      >
        {PLANS.map((plan, i) => (
          <PlanCard key={plan.id} plan={plan} billing={billing} current={i === 0} />
        ))}
      </motion.div>

      {/* ── Social Features ─────────────────────────────── */}
      <motion.section variants={animations.staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <motion.div variants={animations.slideUp}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(129,140,248,0.15)', border: '1px solid rgba(129,140,248,0.25)' }}>
              <Users size={14} color="#818CF8" />
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
              Social Features
            </h2>
            <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 8px', borderRadius: '99px', color: '#818CF8', background: 'rgba(129,140,248,0.12)', border: '1px solid rgba(129,140,248,0.2)' }}>
              Premium
            </span>
          </div>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', maxWidth: '500px', lineHeight: 1.6 }}>
            Brain training is more effective with accountability. Compete, compare, and grow with friends.
          </p>
        </motion.div>
        <FeatureBlock items={SOCIAL_FEATURES} />
      </motion.section>

      {/* ── AI Coach ────────────────────────────────────── */}
      <motion.section variants={animations.staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <motion.div variants={animations.slideUp}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.25)' }}>
              <Bot size={14} color="#F59E0B" />
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
              AI Brain Coach
            </h2>
            <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 8px', borderRadius: '99px', color: '#F59E0B', background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.2)' }}>
              Pro Only
            </span>
          </div>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', maxWidth: '500px', lineHeight: 1.6 }}>
            An AI coach that analyses every session, learns your patterns, and builds personalised training paths to accelerate growth.
          </p>
        </motion.div>

        {/* AI Coach hero card */}
        <motion.div
          variants={animations.slideUp}
          style={{
            borderRadius: '20px', overflow: 'hidden',
            background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(124,58,237,0.08))',
            border: '1px solid rgba(245,158,11,0.2)',
            padding: '32px',
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              width: '52px', height: '52px', borderRadius: '14px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg, rgba(245,158,11,0.3), rgba(124,58,237,0.3))',
              border: '1px solid rgba(245,158,11,0.3)',
              boxShadow: '0 0 24px rgba(245,158,11,0.2)',
            }}>
              <Bot size={26} color="#F59E0B" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '8px' }}>
                Your personal neuroscience coach
              </h3>
              <p style={{ fontSize: '13px', lineHeight: 1.7, color: 'rgba(255,255,255,0.45)' }}>
                The AI analyses hundreds of data points across every game session — reaction times, error patterns, fatigue curves — to build a training plan uniquely optimised for your brain.
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              style={{
                alignSelf: 'flex-start', padding: '11px 24px',
                borderRadius: '11px', border: 'none', cursor: 'pointer',
                fontSize: '13px', fontWeight: 800, color: '#fff',
                fontFamily: 'var(--font-display)',
                background: 'linear-gradient(135deg, #D97706, #F59E0B, #FCD34D)',
                boxShadow: '0 0 24px rgba(245,158,11,0.4)',
              }}
            >
              Unlock AI Coach
            </motion.button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {AI_FEATURES.map(({ icon: Icon, color, title, desc }) => (
              <div key={title} style={{
                display: 'flex', gap: '12px',
                padding: '14px', borderRadius: '12px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${color}18` }}>
                  <Icon size={14} color={color} />
                </div>
                <div>
                  <p style={{ fontSize: '12px', fontWeight: 700, color: '#FAFAFA', marginBottom: '3px' }}>{title}</p>
                  <p style={{ fontSize: '11px', lineHeight: 1.5, color: 'rgba(255,255,255,0.35)' }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.section>

      {/* ── Trust bar ───────────────────────────────────── */}
      <motion.div
        variants={animations.slideUp}
        style={{
          display: 'flex', gap: '0', borderRadius: '16px', overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        {[
          { label: '7-Day Free Trial', sub: 'No credit card required', color: '#A78BFA' },
          { label: 'Cancel Anytime',   sub: 'No lock-in contracts',     color: '#67E8F9' },
          { label: '100% Secure',      sub: 'End-to-end encrypted',     color: '#6EE7B7' },
          { label: '24/7 Support',     sub: 'Pro & Premium members',    color: '#FCD34D' },
        ].map(({ label, sub, color }, i, arr) => (
          <div key={label} style={{
            flex: 1, padding: '18px 20px', textAlign: 'center',
            background: 'rgba(255,255,255,0.02)',
            borderRight: i < arr.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
          }}>
            <p style={{ fontSize: '13px', fontWeight: 800, color, fontFamily: 'var(--font-display)', marginBottom: '3px' }}>{label}</p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>{sub}</p>
          </div>
        ))}
      </motion.div>

      {/* ── FAQ ─────────────────────────────────────────── */}
      <motion.section variants={animations.staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <motion.div variants={animations.slideUp}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '6px' }}>
            Frequently Asked Questions
          </h2>
        </motion.div>
        <motion.div variants={animations.staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {FAQS.map(faq => <FaqItem key={faq.q} {...faq} />)}
        </motion.div>
      </motion.section>
    </motion.div>
  )
}
