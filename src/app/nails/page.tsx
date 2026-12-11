import { ServiceLandingPage, servicePageMetadata } from "@/components/site/service-page";

export const generateMetadata = () => servicePageMetadata("nails");

export default function Page() {
  return <ServiceLandingPage slug="nails" />;
}
