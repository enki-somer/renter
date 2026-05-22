import type { Metadata } from 'next';
import LegalDocumentView from '@/components/legal/LegalDocumentView';
import { CONTACT_EMAIL, CONTACT_PHONE, OPERATOR_NAME_EN } from '@/content/legal-malakya';

export const metadata: Metadata = {
  title: 'Terms of Use | Al-Malakya',
  description: `Terms of Use for ${OPERATOR_NAME_EN}. Contact: ${CONTACT_EMAIL}, ${CONTACT_PHONE}.`,
  robots: { index: true, follow: true },
};

export default function TermsOfUsePage() {
  return <LegalDocumentView document="terms" />;
}
