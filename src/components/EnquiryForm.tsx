'use client'

import { submitEnquiry } from '@/app/(app)/actions'
import { ActionForm } from './ActionForm'

export function EnquiryForm({ slug, privacyHref }: { slug: string; privacyHref: string }) {
  return (
    <ActionForm action={submitEnquiry} submit="Send enquiry" className="stack enquiry">
      <input type="hidden" name="slug" value={slug} />
      <label>Your name<input name="name" required maxLength={120} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Phone (optional)<input name="phone" maxLength={40} autoComplete="tel" /></label>
      <label>Company (optional)<input name="company" maxLength={120} autoComplete="organization" /></label>
      <label>How can we help?<textarea name="message" required rows={5} maxLength={4000} /></label>
      <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label className="check">
        <input type="checkbox" name="consent" required />
        <span>I agree to my details being used to answer this enquiry, as described in the <a href={privacyHref}>privacy policy</a>.</span>
      </label>
    </ActionForm>
  )
}
