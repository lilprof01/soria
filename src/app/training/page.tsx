import { ServiceLandingPage, servicePageMetadata } from "@/components/site/service-page";

export const generateMetadata = () => servicePageMetadata("training");

export default function Page() {
  return <ServiceLandingPage slug="training" />;
}
