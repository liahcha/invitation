import { useEffect } from 'react';
import type { GalleryItem, WeddingData } from './schema/wedding.schema';
import { hasValue } from './schema/wedding.schema';
import { initApi } from './lib/api';
import { scrollToSection } from './lib/navigation';
import { computeSectionVisibility } from './lib/visibility';
import { Hero } from './sections/Hero';
import { QuickNav } from './sections/QuickNav';
import { Invitation } from './sections/Invitation';
import { ScheduleCalendar } from './sections/ScheduleCalendar';
import { Gallery } from './sections/Gallery';
import { Location } from './sections/Location';
import { Rsvp } from './sections/Rsvp';
import { Account } from './sections/Account';
import { Guestbook } from './sections/Guestbook';
import { Share } from './sections/Share';

interface InvitationViewProps {
  data: WeddingData;
  gallery: GalleryItem[];
  mockApiActive?: boolean;
  now?: Date;
}

export function InvitationView({
  data,
  gallery,
  mockApiActive = false,
  now,
}: InvitationViewProps) {
  // 자식 컴포넌트(Guestbook 등)의 useEffect보다 먼저 동기적으로 API 설정을 보장
  initApi(data.api.endpoint, data.api.publicToken);

  useEffect(() => {
    initApi(data.api.endpoint, data.api.publicToken);
  }, [data.api.endpoint, data.api.publicToken]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (hasValue(data.content.title) && !data.content.title.includes('__TBD__')) {
      document.title = data.content.title;
    } else if (hasValue(data.ceremony.venue.name)) {
      document.title = `결혼식에 초대합니다 · ${data.ceremony.venue.name}`;
    }
  }, [data.ceremony.venue.name, data.content.title]);

  // 타 페이지(예: 사진첩 album.html -> /invitation/#guestbook)에서 해시와 함께 진입 시 자동 스크롤
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash) return;
    const hash = window.location.hash;
    const t1 = window.setTimeout(() => scrollToSection(hash, 'auto'), 60);
    const t2 = window.setTimeout(() => scrollToSection(hash, 'smooth'), 280);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const visibility = computeSectionVisibility(data, gallery, { mockApiActive });

  return (
    <div className="app-shell">
      <Hero data={data} hasGallery={visibility.gallery} />
      <QuickNav visibility={visibility} />
      <main>
        <Invitation
          data={data}
          showParents={visibility.parentsInfo}
          showContacts={visibility.contactButtons}
        />

        {visibility.calendar && (
          <ScheduleCalendar data={data} showDday={visibility.dday} now={now} />
        )}

        {visibility.gallery && (
          <Gallery
            items={gallery}
            columns={data.features.gallery.columns}
            enableLightbox={data.features.gallery.lightbox}
            handle={data.content.instagramHandle || 'taewook.liah'}
          />
        )}

        <Location data={data} visibility={visibility} />

        <Rsvp data={data} visible={visibility.rsvp} />

        <Account data={data} visibility={visibility} />

        <Guestbook data={data} visible={visibility.guestbook} />

        <Share data={data} visibility={visibility} />
      </main>
    </div>
  );
}
