import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'

export const normalizePhone = (p) => p.replace(/\D/g, '').replace(/^0/, '')

/*
  Loopi veri katmanı.
  Şimdilik her şey tarayıcıda (localStorage) tutuluyor; aynı tarayıcıdaki
  sekmeler birbirini anlık görüyor. İleride bu dosya bir API istemcisiyle
  değiştirilecek, sayfaların hiçbiri değişmeyecek.
*/

const KEY = 'loopi:v1'
const ME_KEY = 'loopi:me'
const HOUR = 3600e3
const DAY = 24 * HOUR

const uid = () => Math.random().toString(36).slice(2, 9)
const code4 = () => String(Math.floor(1000 + Math.random() * 9000))

function seed() {
  const now = Date.now()
  const endOfDay = new Date()
  endOfDay.setHours(23, 59, 0, 0)

  return {
    admin: { username: 'admin', password: 'loopi' },
    venue: {
      name: 'Mola Kahve',
      tagline: 'Mahallenin kahvesi, sabah yedide açık.',
      about:
        'Küçük partilerle kavrulmuş çekirdekler, her sabah fırından çıkan kurabiyeler ve acelesi olmayan bir masa.',
      address: 'Moda Cad. No:12, Kadıköy / İstanbul',
      phone: '0216 555 01 02',
      instagram: 'molakahve',
      accent: '#FF6A55',
      stampGoal: 10,
      reward: 'Bir kahve bizden',
      hours: [
        { open: '07:00', close: '22:00', closed: false },
        { open: '07:00', close: '22:00', closed: false },
        { open: '07:00', close: '22:00', closed: false },
        { open: '07:00', close: '22:00', closed: false },
        { open: '07:00', close: '23:30', closed: false },
        { open: '08:30', close: '23:30', closed: false },
        { open: '09:00', close: '21:00', closed: false },
      ],
    },
    menu: [
      {
        id: 'espresso',
        name: 'Espresso bazlı',
        items: [
          { id: uid(), name: 'Espresso', desc: 'Tek shot, günün çekirdeği', price: 75 },
          { id: uid(), name: 'Flat white', desc: 'Çift ristretto, ince süt köpüğü', price: 120 },
          { id: uid(), name: 'Latte', desc: 'Yulaf veya laktozsuz süt seçeneğiyle', price: 125 },
          { id: uid(), name: 'Cortado', desc: 'Eşit oranda espresso ve süt', price: 105 },
        ],
      },
      {
        id: 'demleme',
        name: 'Demleme',
        items: [
          { id: uid(), name: 'V60', desc: 'Etiyopya Yirgacheffe, çiçeksi', price: 140 },
          { id: uid(), name: 'Cold brew', desc: '18 saat soğuk demleme', price: 130 },
          { id: uid(), name: 'Türk kahvesi', desc: 'Közde, yanında lokum', price: 90 },
        ],
      },
      {
        id: 'firin',
        name: 'Fırından',
        items: [
          { id: uid(), name: 'Tereyağlı kruvasan', desc: 'Her sabah taze', price: 95 },
          { id: uid(), name: 'Bitter çikolatalı kurabiye', desc: 'Deniz tuzuyla', price: 70 },
          { id: uid(), name: 'Limonlu kek', desc: 'Dilim', price: 85 },
        ],
      },
      {
        id: 'mutfak',
        name: 'Mutfak',
        items: [
          { id: uid(), name: 'Avokadolu tost', desc: 'Ekşi mayalı ekmek, poşe yumurta', price: 210 },
          { id: uid(), name: 'Menemen', desc: 'Köy yumurtası, yanında ekmek', price: 180 },
        ],
      },
    ],
    campaigns: [
      {
        id: uid(),
        type: 'flash',
        title: 'İkinci kahve yarı fiyatına',
        desc: 'Bir arkadaşını getir, ikinci kahve %50 indirimli.',
        endsAt: now + 2 * HOUR + 14 * 60e3,
        active: true,
        createdAt: now - HOUR,
      },
      {
        id: uid(),
        type: 'flash',
        title: 'Kruvasan + espresso 140 ₺',
        desc: 'Fırından son çıkanlar bitene kadar.',
        endsAt: endOfDay.getTime(),
        active: true,
        createdAt: now - 3 * HOUR,
      },
      {
        id: uid(),
        type: 'standing',
        title: 'Pazartesi çift mühür',
        desc: 'Her pazartesi aldığın her kahve için iki mühür.',
        active: true,
        createdAt: now - 20 * DAY,
      },
      {
        id: uid(),
        type: 'standing',
        title: 'Kendi bardağını getir',
        desc: 'Kendi bardağınla gelene 10 ₺ indirim.',
        active: true,
        createdAt: now - 40 * DAY,
      },
    ],
    customers: [
      { id: 'c1', name: 'Deniz Y.', phone: '5321112233', code: '4821', stamps: 7, rewards: 0, redeemed: 2, completed: 2, totalStamps: 27, subscribed: true, joinedAt: now - 60 * DAY },
      { id: 'c2', name: 'Ece K.', phone: '5334445566', code: '1907', stamps: 3, rewards: 1, redeemed: 0, completed: 1, totalStamps: 13, subscribed: true, joinedAt: now - 21 * DAY },
      { id: 'c3', name: 'Mert A.', phone: '5427778899', code: '3360', stamps: 9, rewards: 0, redeemed: 4, completed: 4, totalStamps: 49, subscribed: false, joinedAt: now - 120 * DAY },
      { id: 'c4', name: 'Selin T.', phone: '5051230000', code: '7714', stamps: 1, rewards: 0, redeemed: 0, completed: 0, totalStamps: 1, subscribed: true, joinedAt: now - 2 * DAY },
    ],
    activity: [
      { id: uid(), t: now - 25 * 60e3, type: 'stamp', customerId: 'c1', n: 1 },
      { id: uid(), t: now - 70 * 60e3, type: 'reward', customerId: 'c2' },
      { id: uid(), t: now - 3 * HOUR, type: 'stamp', customerId: 'c3', n: 2 },
      { id: uid(), t: now - 2 * DAY, type: 'join', customerId: 'c4' },
      { id: uid(), t: now - 2 * DAY + 60e3, type: 'stamp', customerId: 'c4', n: 1 },
    ],
  }
}

/*
  Müşteri sayaçları:
  stamps: şu anki karttaki mühür, rewards: kazanılıp henüz kullanılmamış ödül,
  redeemed: kullanılan ödül, completed: kaç kez kart doldu, totalStamps: bugüne kadarki net mühür.
  Eski kayıtlarda completed/totalStamps yoksa mevcut sayılardan tahmin edilir.
*/
function migrate(s) {
  const goal = s.venue?.stampGoal || 10
  return {
    ...s,
    customers: (s.customers || []).map((c) => ({
      ...c,
      completed: c.completed ?? (c.rewards || 0) + (c.redeemed || 0),
      totalStamps: c.totalStamps ?? ((c.rewards || 0) + (c.redeemed || 0)) * goal + (c.stamps || 0),
    })),
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return migrate(JSON.parse(raw))
  } catch {
    /* bozuk veri: tohumla yeniden başla */
  }
  return seed()
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const [meId, setMeId] = useState(() => {
    try { return localStorage.getItem(ME_KEY) } catch { return null }
  })

  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* depolama kapalı */ }
  }, [state])

  // Başka sekmede (ör. kasada) basılan mühür bu sekmeye anında düşer
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === KEY && e.newValue) setState(migrate(JSON.parse(e.newValue)))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const actions = useMemo(() => {
    const log = (s, entry) => [{ id: uid(), t: Date.now(), ...entry }, ...s.activity].slice(0, 200)

    return {
      updateVenue: (patch) => setState((s) => ({ ...s, venue: { ...s.venue, ...patch } })),
      setMenu: (menu) => setState((s) => ({ ...s, menu })),
      setCampaigns: (campaigns) => setState((s) => ({ ...s, campaigns })),
      setAdminPassword: (password) => setState((s) => ({ ...s, admin: { ...s.admin, password } })),

      register: ({ name, phone }) => {
        const clean = normalizePhone(phone)
        const existing = stateRef.current.customers.find((c) => c.phone === clean)
        if (existing) return existing.id
        const c = { id: uid(), name: name.trim(), phone: clean, code: code4(), stamps: 0, rewards: 0, redeemed: 0, completed: 0, totalStamps: 0, subscribed: true, joinedAt: Date.now() }
        setState((s) => ({ ...s, customers: [c, ...s.customers], activity: log(s, { type: 'join', customerId: c.id }) }))
        return c.id
      },

      findByPhone: (phone) => stateRef.current.customers.find((c) => c.phone === normalizePhone(phone)) || null,

      addStamps: (customerId, n = 1) =>
        setState((s) => {
          const goal = s.venue.stampGoal
          let earned = 0
          const customers = s.customers.map((c) => {
            if (c.id !== customerId) return c
            const total = c.stamps + n
            earned = Math.floor(total / goal)
            return {
              ...c,
              stamps: total % goal,
              rewards: c.rewards + earned,
              completed: c.completed + earned,
              totalStamps: c.totalStamps + n,
            }
          })
          let activity = log(s, { type: 'stamp', customerId, n })
          if (earned) activity = [{ id: uid(), t: Date.now() + 1, type: 'reward', customerId }, ...activity]
          return { ...s, customers, activity }
        }),

      // Yanlışlıkla basılan mührü geri alır. Son mühür kartı doldurduysa ve ödül henüz
      // kullanılmadıysa doldurmayı da geri alır. Kullanılmış bir ödülün mühürleri geri alınamaz.
      removeStamp: (customerId) => {
        const c = stateRef.current.customers.find((x) => x.id === customerId)
        if (!canRemoveStamp(c)) return false
        setState((s) => {
          const goal = s.venue.stampGoal
          const customers = s.customers.map((x) => {
            if (x.id !== customerId) return x
            const next = { ...x, totalStamps: Math.max(0, x.totalStamps - 1) }
            if (x.stamps > 0) return { ...next, stamps: x.stamps - 1 }
            return { ...next, stamps: goal - 1, rewards: x.rewards - 1, completed: Math.max(0, x.completed - 1) }
          })
          return { ...s, customers, activity: log(s, { type: 'unstamp', customerId }) }
        })
        return true
      },

      redeem: (customerId) =>
        setState((s) => ({
          ...s,
          customers: s.customers.map((c) =>
            c.id === customerId && c.rewards > 0 ? { ...c, rewards: c.rewards - 1, redeemed: c.redeemed + 1 } : c
          ),
          activity: log(s, { type: 'redeem', customerId }),
        })),

      toggleSubscribe: (customerId) =>
        setState((s) => ({
          ...s,
          customers: s.customers.map((c) => (c.id === customerId ? { ...c, subscribed: !c.subscribed } : c)),
        })),

      resetDemo: () => setState(seed()),
    }
  }, [])

  const me = state.customers.find((c) => c.id === meId) || null
  const signIn = (id) => { setMeId(id); try { localStorage.setItem(ME_KEY, id) } catch { /* */ } }
  const signOut = () => { setMeId(null); try { localStorage.removeItem(ME_KEY) } catch { /* */ } }

  return (
    <StoreContext.Provider value={{ state, actions, me, signIn, signOut }}>
      {children}
    </StoreContext.Provider>
  )
}

export const useStore = () => useContext(StoreContext)

/* ---------- yardımcılar ---------- */

// Silinecek mühür var mı: karttaki mühür ya da kullanılmamış bir ödülün son mührü
export const canRemoveStamp = (c) => !!c && (c.stamps > 0 || c.rewards > 0)

export const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']
export const todayIndex = () => (new Date().getDay() + 6) % 7

export function openStatus(hours) {
  const d = new Date()
  const h = hours[todayIndex()]
  if (!h || h.closed) return { open: false, label: 'Bugün kapalı' }
  const mins = d.getHours() * 60 + d.getMinutes()
  const toM = (t) => { const [a, b] = t.split(':').map(Number); return a * 60 + b }
  const o = toM(h.open), c = toM(h.close)
  if (mins < o) return { open: false, label: `${h.open}'de açılıyor` }
  if (mins >= c) return { open: false, label: 'Şu an kapalı' }
  return { open: true, label: `Açık, ${h.close}'e kadar` }
}

export const price = (n) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n)

export const liveCampaigns = (campaigns, now = Date.now()) =>
  campaigns.filter((c) => c.active && (c.type !== 'flash' || c.endsAt > now))

export function timeAgo(t) {
  const m = Math.round((Date.now() - t) / 60e3)
  if (m < 1) return 'şimdi'
  if (m < 60) return `${m} dk önce`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} sa önce`
  return `${Math.round(h / 24)} gün önce`
}

// Müşterinin kartının arkasındaki QR'ın içeriği: loopi:<mekan>:<müşteri id>.
// Mekan kimliği (venueId) veriye eklenince VENUE_SLUG yerine o kullanılacak.
const VENUE_SLUG = 'mola-kahve'
export const memberQr = (c) => `loopi:${VENUE_SLUG}:${c.id}`

// Kasada okutulan QR'dan müşteri id'sini çıkarır. Loopi'nin ya da bu mekanın QR'ı değilse sebebiyle döner.
export function parseMemberQr(text) {
  const m = /^loopi:([^:]+):([\w-]+)$/.exec(String(text).trim())
  if (!m) return { error: 'foreign' }
  if (m[1] !== VENUE_SLUG) return { error: 'other-venue' }
  return { id: m[2] }
}

export const formatPhone = (p) => p.replace(/(\d{3})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4')
