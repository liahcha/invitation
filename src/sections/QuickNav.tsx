import type { SectionVisibility } from '../lib/visibility';
import { scrollToSection } from '../lib/navigation';
import styles from './QuickNav.module.css';

interface QuickNavProps {
  visibility: SectionVisibility;
}

export function QuickNav({ visibility }: QuickNavProps) {
  const links: Array<{ href: string; label: string; show: boolean }> = [
    { href: '#calendar', label: '일시', show: visibility.calendar },
    { href: '#gallery', label: '사진', show: visibility.gallery },
    { href: '#location', label: '오시는 길', show: visibility.locationSection },
    { href: '#rsvp', label: '참석', show: visibility.rsvp },
    { href: '#accounts', label: '계좌', show: visibility.accounts },
    { href: '#guestbook', label: '방명록', show: visibility.guestbook },
  ].filter((l) => l.show);

  if (links.length < 2) return null;

  return (
    <nav className={styles.nav} aria-label="빠른 이동">
      {links.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className={styles.link}
          onClick={(e) => {
            if (scrollToSection(item.href)) {
              e.preventDefault();
            }
          }}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
