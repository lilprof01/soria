import { ServiceLandingPage, servicePageMetadata } from "@/components/site/service-page";

export const generateMetadata = () => servicePageMetadata("brows");

export default function Page() {
  return <ServiceLandingPage slug="brows" />;
}
