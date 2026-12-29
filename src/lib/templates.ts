import type { FontKey } from './brand'
import type { PageKey } from './pages'

export const TEMPLATE_KEYS = ['industrial', 'services', 'minimal'] as const
export type TemplateKey = (typeof TEMPLATE_KEYS)[number]

type Template = {
  label: string
  description: string
  brand: {
    primaryColor: string
    accentColor: string
    backgroundColor: string
    textColor: string
    headingFont: FontKey
    bodyFont: FontKey
  }
  offering: 'Products' | 'Services' | 'What we do'
}

export const TEMPLATES: Record<TemplateKey, Template> = {
  industrial: {
    label: 'Industrial',
    description: 'Bold header band and product cards. Suits manufacturers and suppliers.',
    brand: { primaryColor: '#14365c', accentColor: '#e8a317', backgroundColor: '#ffffff', textColor: '#1c2430', headingFont: 'montserrat', bodyFont: 'source-sans' },
    offering: 'Products',
  },
  services: {
    label: 'Services',
    description: 'Soft, rounded and centred. Suits consultancies and service firms.',
    brand: { primaryColor: '#0f766e', accentColor: '#f97360', backgroundColor: '#fbfaf7', textColor: '#1f2933', headingFont: 'poppins', bodyFont: 'inter' },
    offering: 'Services',
  },
  minimal: {
    label: 'Minimal',
    description: 'Plain, typographic and spacious. Suits any business.',
    brand: { primaryColor: '#111827', accentColor: '#4f46e5', backgroundColor: '#ffffff', textColor: '#111827', headingFont: 'lora', bodyFont: 'inter' },
    offering: 'What we do',
  },
}

export const isTemplateKey = (v: unknown): v is TemplateKey =>
  (TEMPLATE_KEYS as readonly unknown[]).includes(v)

export type StarterPage = {
  key: PageKey
  title: string
  navLabel: string
  intro: string
  sections: { heading?: string; body?: string; items?: { title: string; text: string }[] }[]
  metaDescription: string
}

export const starterPages = (template: TemplateKey, business: string, email: string): StarterPage[] => {
  const { offering } = TEMPLATES[template]
  const noun = offering === 'Products' ? 'products' : 'services'
  const page = (
    key: PageKey, title: string, navLabel: string, intro: string, sections: StarterPage['sections'],
  ): StarterPage => ({
    key, title, navLabel, intro, sections,
    metaDescription: `${title} | ${business}`.slice(0, 170),
  })

  return [
    page('home', business, 'Home', `Tell visitors in one or two sentences what ${business} does and who you help.`, [
      {
        heading: 'Why choose us',
        items: [
          { title: 'Quality', text: 'Describe how you make sure the work is right.' },
          { title: 'Experience', text: 'Say how long you have been doing this and for whom.' },
          { title: 'Support', text: 'Explain what happens after the sale.' },
        ],
      },
    ]),
    page('about', `About ${business}`, 'About', 'Your story in a few lines.', [
      { heading: 'Who we are', body: 'When the business started, where you are based and what you are known for.' },
      { heading: 'How we work', body: 'What a customer can expect from the first call to delivery.' },
    ]),
    page('services', offering, offering, `An overview of our ${noun}.`, [
      {
        heading: `Our ${noun}`,
        items: [1, 2, 3].map((n) => ({
          title: `${offering === 'Products' ? 'Product' : 'Service'} ${n}`,
          text: 'A short description, key features and who it is for.',
        })),
      },
    ]),
    page('industries', 'Industries we serve', 'Industries', 'The sectors we work with.', [
      {
        items: ['Manufacturing', 'Construction', 'Healthcare'].map((title) => ({
          title,
          text: `What you supply to ${title.toLowerCase()} customers. Replace with your own sectors.`,
        })),
      },
    ]),
    page('certifications', 'Certifications', 'Certifications', 'Standards and approvals we hold.', [
      { items: [{ title: 'Certificate name', text: 'Issuing body, certificate number and expiry date. List only certificates you hold.' }] },
    ]),
    page('contact', 'Contact us', 'Contact', 'Send an enquiry and we will get back to you.', []),
    page('privacy', 'Privacy policy', 'Privacy', `How ${business} handles personal information.`, [
      { heading: 'Who we are', body: `${business} ("we") is responsible for the personal information collected through this website. Registered address: [registered address]. Contact: ${email}.` },
      { heading: 'What we collect', body: 'When you send an enquiry we collect your name, email address, message and, if you give them, your phone number and company name.' },
      { heading: 'Why we use it', body: 'We use it to answer your enquiry and to follow up about it. We rely on your consent and on our legitimate interest in responding to people who contact us. We do not sell your information.' },
      { heading: 'Who can see it', body: 'Our staff who handle enquiries, and the companies that host this website and its data for us.' },
      { heading: 'How long we keep it', body: 'We keep enquiries for [retention period] and then delete them, unless the law requires us to keep them longer.' },
      { heading: 'Your rights', body: `You can ask to see, correct or delete your information, object to its use, or withdraw consent by writing to ${email}. You can also complain to your data protection authority.` },
    ]),
    page('terms', 'Terms of use', 'Terms', `The terms for using the ${business} website.`, [
      { heading: 'Using this website', body: 'By using this website you agree to these terms. Do not misuse the site, attempt to disrupt it or submit unlawful or misleading content.' },
      { heading: 'Content and ownership', body: `The text, images and marks on this website belong to ${business} or its licensors and may not be copied without permission.` },
      { heading: 'No offer', body: 'Information on this website is not a binding offer. Sales are governed by the terms agreed in writing for each order or engagement.' },
      { heading: 'Liability', body: 'To the extent the law allows, we are not liable for loss arising from use of this website. Nothing here limits liability that cannot legally be limited.' },
      { heading: 'Governing law', body: 'These terms are governed by the law of [country or state].' },
    ]),
    page('cookies', 'Cookie notice', 'Cookies', 'What this website stores on your device.', [
      { heading: 'Essential storage only', body: 'This website does not set advertising or analytics cookies. It stores one item in your browser so that the cookie banner stays closed after you dismiss it.' },
      { heading: 'Your choices', body: `You can clear stored data in your browser settings at any time. Questions: ${email}.` },
    ]),
    page('disclaimer', 'Disclaimer', 'Disclaimer', 'Limits on the information published here.', [
      { heading: 'General information', body: `${business} provides the information on this website for general guidance. We try to keep it accurate but do not guarantee that it is complete or current.` },
      { heading: 'Specifications and certifications', body: 'Specifications can change. Ask us to confirm current details and certificates before relying on them.' },
      { heading: 'External links', body: 'We are not responsible for the content of other websites that we link to.' },
    ]),
  ]
}
