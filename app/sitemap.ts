import { MetadataRoute } from 'next';
import { COMPETITIONS, eventPath } from '@/lib/registration';

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        ...COMPETITIONS.map(event => ({ url: `https://www.enigmaudcs.in${eventPath(event.id)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
        {
            url: 'https://www.enigmaudcs.in',
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 1,
        },
        ...['about', 'prize-pool', 'memories', 'partners/60db', 'account-information', 'privacy', 'terms'].map((path) => ({
            url: `https://www.enigmaudcs.in/${path}`,
            changeFrequency: 'monthly' as const,
            priority: 0.3,
        })),
    ];
}
