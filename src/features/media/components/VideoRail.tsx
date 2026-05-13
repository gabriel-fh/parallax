import { HorizontalScroll, Section } from '@/src/shared/ui';
import { VideoCard } from './VideoCard';
import type { Video } from '@/src/data/api/types';

interface Props {
  title: string;
  videos: Video[];
  showCount?: boolean;
}

export function VideoRail({ title, videos, showCount }: Props) {
  if (!videos || videos.length === 0) return null;
  return (
    <Section title={title} count={showCount ? String(videos.length) : undefined}>
      <HorizontalScroll>
        {videos.map((v) => (
          <VideoCard key={v.id} video={v} />
        ))}
      </HorizontalScroll>
    </Section>
  );
}
