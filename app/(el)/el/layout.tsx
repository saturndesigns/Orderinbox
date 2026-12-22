import Root from "@/components/Root";
import { pageMetadata } from "@/lib/site";

export { viewport } from "@/lib/site";
export const metadata = pageMetadata("el");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Root lang="el">{children}</Root>;
}
