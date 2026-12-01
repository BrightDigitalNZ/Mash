// The draft terms of use.
import { LegalDoc, type LegalData } from '@/components/LegalDoc';
import doc from '@/legal/terms.json';

export default function Terms() {
  return <LegalDoc doc={doc as LegalData} />;
}
