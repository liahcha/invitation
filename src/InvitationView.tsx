import { useEffect } from 'react';
import type { GalleryItem, WeddingData } from './schema/wedding.schema';
import { hasValue } from './schema/wedding.schema';
import { initApi } from './lib/api';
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
            handle={data.content.instagramHandle || 'taewook.seungjun'}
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
