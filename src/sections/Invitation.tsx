import { useState } from 'react';
import type { PersonData, WeddingData } from '../schema/wedding.schema';
import { hasValue } from '../schema/wedding.schema';
import { formatParentName, telHref } from '../lib/format';
import { copyText } from '../lib/clipboard';
import { useToast } from '../hooks/useToast';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import styles from './Invitation.module.css';

interface InvitationProps {
  data: WeddingData;
  showParents: boolean;
  showContacts: boolean;
}

function ParentLine({ person, fallbackRole }: { person: PersonData; fallbackRole: string }) {
  const father = formatParentName(person.father);
  const mother = formatParentName(person.mother);
  const parents = [father, mother].filter(Boolean).join(' · ');
  const childName = hasValue(person.name) ? person.name : fallbackRole;
  const order = hasValue(person.order) ? person.order : fallbackRole === '신랑' ? '아들' : '딸';

  if (!parents) return null;

  return (
    <p className={styles.parentLine}>
      <span className={styles.parentNames}>{parents}</span>
      <span className={styles.relation}>의 {order}</span>
      <strong className={styles.childName}>{childName}</strong>
    </p>
  );
}

interface ContactEntry {
  label: string;
  name: string;
  phone: string;
  kakaoUrl?: string | null;
}

function collectSideContacts(person: PersonData, selfRole: string): ContactEntry[] {
  const list: ContactEntry[] = [];
  if (hasValue(person.phone)) {
    list.push({
      label: selfRole,
      name: hasValue(person.name) ? person.name : selfRole,
      phone: person.phone,
      kakaoUrl: person.kakaoUrl,
    });
  }
  if (hasValue(person.father.phone) && !person.father.deceased) {
    list.push({
      label: '아버지',
      name: hasValue(person.father.name) ? person.father.name : '혼주',
      phone: person.father.phone,
      kakaoUrl: person.father.kakaoUrl,
    });
  }
  if (hasValue(person.mother.phone) && !person.mother.deceased) {
    list.push({
      label: '어머니',
      name: hasValue(person.mother.name) ? person.mother.name : '혼주',
      phone: person.mother.phone,
      kakaoUrl: person.mother.kakaoUrl,
    });
  }
  return list;
}

export function Invitation({ data, showParents, showContacts }: InvitationProps) {
  const { showToast } = useToast();
  const [contactOpen, setContactOpen] = useState(false);

  const handleOpenKakaoContact = async (c: ContactEntry) => {
    if (hasValue(c.kakaoUrl)) {
      window.open(c.kakaoUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    await copyText(c.phone);
    const isMobile =
      typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      showToast(`${c.label} ${c.name}님 번호가 복사되었습니다. 카카오톡을 엽니다.`);
      window.setTimeout(() => {
        window.location.href = 'kakaotalk://';
      }, 250);
    } else {
      showToast(`${c.label} ${c.name}님 번호(${c.phone})를 복사했습니다. 카카오톡에서 연락해 주세요.`);
    }
  };

  const groomContacts = collectSideContacts(data.couple.groom, '신랑');
  const brideContacts = collectSideContacts(data.couple.bride, '신부');
  const greetingParagraphs = data.content.greeting.split('\n');
  const showCoupleCards =
    hasValue(data.couple.groom.bio) || hasValue(data.couple.bride.bio);

  return (
    <Section id="invitation" kicker="INVITATION" title={data.content.greetingTitle}>
      <div className={styles.card}>
        <div className={styles.greeting}>
          {greetingParagraphs.map((line, i) =>
            line.trim() === '' ? (
              <br key={i} />
            ) : (
              <p key={i} className={styles.line}>
                {line}
              </p>
            ),
          )}
        </div>

        {showCoupleCards && (
          <div className={styles.coupleGrid}>
            <div className={styles.coupleMiniCard}>
              <span className={styles.roleTag}>GROOM · 신랑</span>
              <strong className={styles.coupleName}>
                {hasValue(data.couple.groom.name) ? data.couple.groom.name : '신랑'}
              </strong>
              {hasValue(data.couple.groom.bio) && (
                <p className={styles.coupleBio}>{data.couple.groom.bio}</p>
              )}
            </div>
            <div className={styles.coupleMiniCard}>
              <span className={styles.roleTagBride}>BRIDE · 신부</span>
              <strong className={styles.coupleName}>
                {hasValue(data.couple.bride.name) ? data.couple.bride.name : '신부'}
              </strong>
              {hasValue(data.couple.bride.bio) && (
                <p className={styles.coupleBio}>{data.couple.bride.bio}</p>
              )}
            </div>
          </div>
        )}

        {showParents && (
          <div className={styles.parentsBox} data-testid="parents-section">
            <ParentLine person={data.couple.groom} fallbackRole="신랑" />
            <ParentLine person={data.couple.bride} fallbackRole="신부" />
          </div>
        )}

        {showContacts && (
          <div className={styles.contactTriggerWrap}>
            <Button variant="outline" fullWidth onClick={() => setContactOpen(true)}>
              📞 신랑 · 신부 및 혼주께 연락하기
            </Button>
          </div>
        )}

        {hasValue(data.content.noticeFlower) && (
          <p className={styles.flowerNotice}>🌷 {data.content.noticeFlower}</p>
        )}
      </div>

      {contactOpen && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="연락처 안내"
          onClick={(e) => {
            if (e.target === e.currentTarget) setContactOpen(false);
          }}
        >
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>연락하기</h3>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setContactOpen(false)}
                aria-label="연락처 창 닫기"
              >
                ✕
              </button>
            </div>

            {groomContacts.length > 0 && (
              <div className={styles.contactGroup}>
                <p className={styles.groupLabel}>신랑측</p>
                {groomContacts.map((c) => (
                  <div key={`${c.label}-${c.phone}`} className={styles.contactRow}>
                    <div>
                      <span className={styles.contactRole}>{c.label}</span>{' '}
                      <strong className={styles.contactName}>{c.name}</strong>
                    </div>
                    <div className={styles.contactActions}>
                      <a
                        href={telHref(c.phone)}
                        className={styles.iconBtn}
                        aria-label={`${c.label} ${c.name} 전화 걸기`}
                      >
                        전화
                      </a>
                      <button
                        type="button"
                        className={styles.kakaoBtn}
                        onClick={() => void handleOpenKakaoContact(c)}
                        aria-label={`${c.label} ${c.name} 카카오톡 열기`}
                      >
                        카카오톡
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {brideContacts.length > 0 && (
              <div className={styles.contactGroup}>
                <p className={styles.groupLabel}>신부측</p>
                {brideContacts.map((c) => (
                  <div key={`${c.label}-${c.phone}`} className={styles.contactRow}>
                    <div>
                      <span className={styles.contactRole}>{c.label}</span>{' '}
                      <strong className={styles.contactName}>{c.name}</strong>
                    </div>
                    <div className={styles.contactActions}>
                      <a
                        href={telHref(c.phone)}
                        className={styles.iconBtn}
                        aria-label={`${c.label} ${c.name} 전화 걸기`}
                      >
                        전화
                      </a>
                      <button
                        type="button"
                        className={styles.kakaoBtn}
                        onClick={() => void handleOpenKakaoContact(c)}
                        aria-label={`${c.label} ${c.name} 카카오톡 열기`}
                      >
                        카카오톡
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Section>
  );
}
