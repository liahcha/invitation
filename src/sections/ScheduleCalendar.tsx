import { useEffect, useState } from 'react';
import type { WeddingData } from '../schema/wedding.schema';
import { hasValue } from '../schema/wedding.schema';
import { buildMonthCells, ddayLabel, getDday, parseCeremony } from '../lib/format';
import { buildIcs, downloadIcs, googleCalendarUrl } from '../lib/calendar';
import { isKakaoTalkInApp } from '../lib/map';
import { useToast } from '../hooks/useToast';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import styles from './ScheduleCalendar.module.css';

interface ScheduleCalendarProps {
  data: WeddingData;
  showDday: boolean;
  now?: Date;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

function calcCountdown(target: Date, current: Date) {
  const diff = Math.max(0, target.getTime() - current.getTime());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return { days, hours, minutes, seconds };
}

export function ScheduleCalendar({ data, showDday, now }: ScheduleCalendarProps) {
  const { showToast } = useToast();
  const ceremony = parseCeremony(data.ceremony.datetime, data.ceremony.durationMinutes);
  const cells = buildMonthCells(ceremony.year, ceremony.month);
  const [tickNow, setTickNow] = useState<Date>(() => now ?? new Date());

  useEffect(() => {
    if (now) return; // Fixed clock in tests
    const timer = window.setInterval(() => setTickNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [now]);

  const effectiveNow = now ?? tickNow;
  const dday = getDday(ceremony.start, effectiveNow);
  const countdown = calcCountdown(ceremony.start, effectiveNow);

  const groomName = hasValue(data.couple.groom.name) ? data.couple.groom.name : '신랑';
  const brideName = hasValue(data.couple.bride.name) ? data.couple.bride.name : '신부';
  const eventTitle =
    hasValue(data.content.title) && !data.content.title.includes('__TBD__')
      ? data.content.title
      : `${groomName} ♥ ${brideName} 결혼식`;

  const locationText = [
    hasValue(data.ceremony.venue.name) ? data.ceremony.venue.name : null,
    hasValue(data.ceremony.venue.hall) ? data.ceremony.venue.hall : null,
    hasValue(data.ceremony.venue.address) ? data.ceremony.venue.address : null,
  ]
    .filter(Boolean)
    .join(' ');

  const eventParams = {
    title: eventTitle,
    start: ceremony.start,
    end: ceremony.end,
    location: locationText,
    url: data.site.url,
  };

  const gcalHref = googleCalendarUrl(eventParams);

  const handleDownloadIcs = () => {
    const ics = buildIcs(eventParams);
    downloadIcs(ics, 'wedding.ics');
    if (isKakaoTalkInApp()) {
      showToast('카카오톡에서는 우측 하단 ⋯ → 다른 브라우저로 열기 후 일정을 저장해 주세요.');
    } else {
      showToast('일정 파일(.ics)을 저장했습니다.');
    }
  };

  return (
    <Section id="calendar" kicker="WEDDING DAY" title={`${ceremony.year}년 ${ceremony.month}월`}>
      <div className={styles.card}>
        <div className={styles.grid} role="grid" aria-label={`${ceremony.year}년 ${ceremony.month}월 달력`}>
          {WEEKDAYS.map((w, idx) => (
            <div
              key={w}
              role="columnheader"
              className={`${styles.weekday} ${idx === 0 ? styles.sun : ''}`}
            >
              {w}
            </div>
          ))}

          {cells.map((day, idx) => {
            const isWeddingDay = day === ceremony.day;
            const isSunday = idx % 7 === 0;
            return (
              <div
                key={idx}
                role="gridcell"
                className={`${styles.cell} ${isSunday ? styles.sun : ''} ${
                  isWeddingDay ? styles.highlight : ''
                }`}
                aria-current={isWeddingDay ? 'date' : undefined}
              >
                {day ?? ''}
              </div>
            );
          })}
        </div>

        <p className={styles.dateSummary}>{ceremony.fullKo}</p>

        {showDday && (
          <div className={styles.countdownWrap}>
            {dday > 0 && (
              <div className={styles.countdownGrid} aria-label="결혼식 카운트다운">
                <div className={styles.countBox}>
                  <strong>{countdown.days}</strong>
                  <span>DAYS</span>
                </div>
                <div className={styles.countBox}>
                  <strong>{String(countdown.hours).padStart(2, '0')}</strong>
                  <span>HRS</span>
                </div>
                <div className={styles.countBox}>
                  <strong>{String(countdown.minutes).padStart(2, '0')}</strong>
                  <span>MIN</span>
                </div>
                <div className={styles.countBox}>
                  <strong>{String(countdown.seconds).padStart(2, '0')}</strong>
                  <span>SEC</span>
                </div>
              </div>
            )}
            <p className={styles.dday} data-testid="dday-label">
              {ddayLabel(dday)}
            </p>
          </div>
        )}

        <div className={styles.actions}>
          <a
            href={gcalHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.gcalLink}
          >
            구글 캘린더 추가
          </a>
          <Button variant="secondary" onClick={handleDownloadIcs} fullWidth>
            애플 · ics 저장
          </Button>
        </div>
      </div>
    </Section>
  );
}
