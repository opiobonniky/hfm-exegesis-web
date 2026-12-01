import LegalPage from "../components/LegalPage";
import { ACCEPTABLE_USE_POLICY, LIABILITY_DISCLAIMER, PAYMENT_AGREEMENT } from "../content/legal";

export function PaymentAgreement() {
  return <LegalPage document={PAYMENT_AGREEMENT} title="Payment Agreement" />;
}

export function LiabilityDisclaimer() {
  return <LegalPage document={LIABILITY_DISCLAIMER} title="Liability Disclaimer" />;
}

export function AcceptableUsePolicy() {
  return <LegalPage document={ACCEPTABLE_USE_POLICY} title="Acceptable Use Policy" />;
}
