import { ServiceLandingPage, servicePageMetadata } from "@/components/site/service-page";

export const generateMetadata = () => servicePageMetadata("hair");

export default function Page() {
  return <ServiceLandingPage slug="hair" />;
}
