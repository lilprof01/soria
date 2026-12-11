import { ServiceLandingPage, servicePageMetadata } from "@/components/site/service-page";

export const generateMetadata = () => servicePageMetadata("pedicure");

export default function Page() {
  return <ServiceLandingPage slug="pedicure" />;
}
