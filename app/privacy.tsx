// The draft privacy policy.
import { LegalDoc, type LegalData } from '@/components/LegalDoc';
import doc from '@/legal/privacy.json';

export default function Privacy() {
  return <LegalDoc doc={doc as LegalData} />;
}
