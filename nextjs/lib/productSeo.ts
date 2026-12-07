import type { Product } from '@/lib/catalogue'
import type { Locale } from '@/lib/seo'

// Product page SEO text, built only from catalogue data and facts the site already states
// (free installation at the Al Awir workshop, cash/card/Tabby, ordering on WhatsApp).
// Never add specifications, fitment or warranty claims here that the catalogue does not hold.

const norm = (value: string) => value.toLowerCase().replace(/\s+/g, ' ').trim()

/** Product name with the vehicle added when the name doesn't already say it, e.g. "Mud Guard – Jetour T2". */
export function productFullName(product: Product, lang: Locale) {
  const name = product.name[lang]
  const vehicle = product.carModel?.name?.[lang]
  if (!vehicle || norm(name).includes(norm(vehicle))) return name
  return `${name} – ${vehicle}`
}

/** "Jetour T2 2023-2024" style label, or just the vehicle name. */
export function vehicleLabel(product: Product, lang: Locale) {
  const vehicle = product.carModel?.name?.[lang] ?? ''
  const years = product.carYear || product.carModel?.years || ''
  return [vehicle, years].filter(Boolean).join(' ')
}

/** Warranty text in the page language. The catalogue stores it in English, e.g. "1 year". */
export function warrantyText(warranty: string | null | undefined, lang: Locale) {
  if (!warranty) return null
  if (lang === 'en') return warranty
  const match = warranty.match(/(\d+)\s*years?/i)
  if (!match) return warranty
  const n = Number(match[1])
  if (n === 1) return 'سنة واحدة'
  if (n === 2) return 'سنتان'
  if (n <= 10) return `${n} سنوات`
  return `${n} سنة`
}

export const SITE_NAME_AR = 'وادي العوير لزينة السيارات'

/** <title> text: product + vehicle + Dubai, ending with the shop name in the page language. */
export function productMetaTitle(product: Product, lang: Locale) {
  const name = product.name[lang]
  const vehicle = product.carModel?.name?.[lang] ?? ''
  const hasVehicle = vehicle && norm(name).includes(norm(vehicle))
  if (lang === 'ar') {
    const core = hasVehicle || !vehicle ? `${name} في دبي` : `${name} لسيارة ${vehicle} في دبي`
    return `${core} | ${SITE_NAME_AR}`
  }
  const core = hasVehicle || !vehicle ? `${name} in Dubai` : `${name} for ${vehicle} in Dubai`
  return `${core} | Wadi Al Awir`
}

/** Meta description: the product description plus the shop's installation and ordering facts, ~160 chars. */
export function productMetaDescription(product: Product, lang: Locale) {
  const base = product.description[lang].trim().replace(/\s+/g, ' ')
  const suffix = lang === 'ar'
    ? ' تركيب مجاني في ورشتنا بالعوير، دبي. اطلب عبر واتساب.'
    : ' Free installation at our Al Awir workshop, Dubai. Order on WhatsApp.'
  const room = 158 - suffix.length
  const trimmed = base.length > room ? base.slice(0, room).replace(/\s+\S*$/, '') + '…' : base
  return (trimmed.endsWith('.') || trimmed.endsWith('…') ? trimmed : trimmed + '.') + suffix
}

export interface ProductFact { label: string; value: string }

/** Visible "Product details" rows. */
export function productFacts(product: Product, lang: Locale, categoryName?: string): ProductFact[] {
  const ar = lang === 'ar'
  const facts: ProductFact[] = []
  const vehicle = vehicleLabel(product, lang)
  if (vehicle) facts.push({ label: ar ? 'متوافق مع' : 'Fits', value: vehicle })
  if (categoryName) facts.push({ label: ar ? 'الفئة' : 'Category', value: categoryName })
  facts.push({ label: ar ? 'الحالة' : 'Condition', value: ar ? 'جديد' : 'New' })
  const warranty = warrantyText(product.warranty, lang)
  if (warranty) facts.push({ label: ar ? 'الضمان' : 'Warranty', value: warranty })
  facts.push({
    label: ar ? 'التركيب' : 'Installation',
    value: ar ? 'تركيب احترافي مجاني في ورشتنا بالعوير، دبي' : 'Free professional installation at our Al Awir workshop, Dubai',
  })
  facts.push({
    label: ar ? 'الدفع' : 'Payment',
    value: ar ? 'نقداً، بالبطاقة، أو تابي (4 دفعات بدون فوائد)' : 'Cash, card, or Tabby (4 interest-free payments)',
  })
  return facts
}

/** Product FAQ, answered only from catalogue data and the shop's published FAQ. */
export function productFaq(product: Product, lang: Locale) {
  const ar = lang === 'ar'
  const name = product.name[lang]
  const vehicleName = product.carModel?.name?.[lang]
  const vehicle = vehicleLabel(product, lang)
  const warranty = warrantyText(product.warranty, lang)
  const items: { q: string; a: string }[] = []
  if (vehicleName) {
    items.push(ar
      ? { q: `هل ${name} مناسب لسيارة ${vehicleName}؟`, a: `نعم، هذا المنتج مخصص لسيارة ${vehicle}. أرسل لنا سنة صنع سيارتك عبر واتساب وسنؤكد التوافق قبل التركيب.` }
      : { q: `Does the ${name} fit the ${vehicleName}?`, a: `Yes, this product is listed for the ${vehicle}. Send us your car's model year on WhatsApp and we will confirm the fit before installation.` })
  }
  items.push(ar
    ? { q: 'هل التركيب مشمول في السعر؟', a: 'نعم، يأتي مع تركيب احترافي مجاني في ورشتنا بالعوير، دبي (بالقرب من دبي سفاري بارك). نعمل يومياً من 9 صباحاً حتى 11 مساءً.' }
    : { q: 'Is installation included in the price?', a: 'Yes. It comes with free professional installation at our Al Awir workshop in Dubai, near Dubai Safari Park. We are open daily from 9 AM to 11 PM.' })
  if (warranty) {
    items.push(ar
      ? { q: `هل يأتي ${name} بضمان؟`, a: `نعم، يأتي بضمان لمدة ${warranty}. احتفظ بالفاتورة وتواصل معنا عبر واتساب لأي مطالبة ضمان.` }
      : { q: `Does the ${name} come with a warranty?`, a: `Yes, it comes with a ${warranty} warranty. Keep your receipt and contact us on WhatsApp for any warranty claim.` })
  }
  items.push(ar
    ? { q: 'كيف أطلب وأدفع؟', a: 'أضف المنتج إلى السلة واطلب عبر واتساب. سنؤكد التوفر ونرتب موعد التركيب. نقبل الدفع نقداً، وبالبطاقة، وتابي (4 دفعات بدون فوائد).' }
    : { q: 'How do I order and pay?', a: 'Add it to your cart and send the order on WhatsApp. We confirm availability and book your installation. We accept cash, card and Tabby (4 interest-free payments).' })
  return items
}
