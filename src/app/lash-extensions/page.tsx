import { ServiceLandingPage, servicePageMetadata } from "@/components/site/service-page";

export const generateMetadata = () => servicePageMetadata("lash-extensions");

export default function Page() {
  return <ServiceLandingPage slug="lash-extensions" />;
}
