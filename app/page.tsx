import { getPublicLinks } from "@/lib/links";
import LinkList from "./link-list";

export const revalidate = 300;

export default async function Home() {
  return <LinkList links={await getPublicLinks()} />;
}
