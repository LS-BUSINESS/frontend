import HomeClient from '@/components/shop/HomeClient';
import { fetchSeoHomeData } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const initial = await fetchSeoHomeData();
  return <HomeClient initial={initial} />;
}
