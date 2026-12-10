import { z } from 'zod';

/** 미정값 표기 상수 — UI에서 placeholder / 자동 숨김 처리 트리거 */
export const TBD = '__TBD__';

export const isTBD = (v: unknown): boolean =>
  v === null || v === undefined || v === TBD || (typeof v === 'string' && v.trim() === '');

export const hasValue = (v: unknown): v is string =>
  typeof v === 'string' && !isTBD(v);

/** null 또는 __TBD__ 허용 문자열 */
const optionalText = z.string().nullable().default(null);

const parentSchema = z.object({
  name: optionalText,
  phone: optionalText,
  kakaoUrl: optionalText.optional(),
  deceased: z.boolean().default(false),
});

const personSchema = z.object({
  name: optionalText,
  nameEn: optionalText,
  order: optionalText,
  phone: optionalText,
  kakaoUrl: optionalText.optional(),
  bio: optionalText.optional(),
  father: parentSchema,
  mother: parentSchema,
});

const venueSchema = z.object({
  name: optionalText,
  hall: optionalText,
  address: optionalText,
  addressDetail: optionalText,
  phone: optionalText,
  coord: z.object({
    lat: z.number().nullable().default(null),
    lng: z.number().nullable().default(null),
  }),
  placeId: z.object({
    naver: optionalText,
    kakao: optionalText,
  }),
  mapUrls: z
    .object({
      naver: optionalText,
      kakao: optionalText,
      google: optionalText,
    })
    .default({ naver: null, kakao: null, google: null }),
  mapImage: optionalText,
});

const walkingStepSchema = z.object({
  step: z.number().int().positive(),
  badge: optionalText,
  title: z.string(),
  detail: z.string(),
  duration: optionalText,
});

const walkingGuideSchema = z
  .object({
    image: optionalText,
    summary: optionalText,
    steps: z.array(walkingStepSchema).default([]),
    altRouteTitle: optionalText,
    altRouteDetail: optionalText,
    tip: optionalText,
  })
  .optional();

const storyHighlightSchema = z.object({
  id: z.string(),
  label: z.string(),
  emoji: z.string(),
  title: z.string(),
  caption: z.string(),
  targetSection: optionalText,
});

const accountSchema = z.object({
  role: z.string(),
  name: optionalText,
  bank: optionalText,
  number: optionalText,
  kakaopayUrl: optionalText,
});

export const weddingSchema = z.object({
  meta: z.object({
    version: z.string(),
    lastUpdated: z.string(),
    isDraft: z.boolean().default(true),
  }),
  couple: z.object({
    groom: personSchema,
    bride: personSchema,
  }),
  ceremony: z.object({
    // ISO 8601 + 오프셋 필수 (타임존 버그 방지 — DATA-08)
    datetime: z.string().datetime({ offset: true }),
    durationMinutes: z.number().int().positive().default(120),
    venue: venueSchema,
    transport: z.object({
      subway: optionalText,
      bus: optionalText,
      parking: optionalText,
      shuttle: optionalText,
      carNavi: optionalText,
    }),
    walkingGuide: walkingGuideSchema,
    meal: optionalText,
  }),
  content: z.object({
    title: z.string(),
    greetingTitle: z.string(),
    greeting: z.string(),
    heroCaption: optionalText,
    instagramHandle: optionalText.optional(),
    instagramBio: optionalText.optional(),
    storyHighlights: z.array(storyHighlightSchema).default([]),
    closingMessage: optionalText,
    noticeFlower: optionalText,
  }),
  media: z.object({
    hero: z.object({
      src: optionalText,
      alt: z.string().default('메인 사진'),
      focalPoint: z.string().default('center'),
    }),
    og: z.object({
      image: optionalText,
      title: optionalText,
      description: optionalText,
    }),
    bgm: z.object({
      enabled: z.boolean().default(false),
      src: optionalText,
      title: optionalText,
    }),
  }),
  accounts: z.object({
    enabled: z.boolean().default(true),
    notice: z.string(),
    groomSide: z.array(accountSchema),
    brideSide: z.array(accountSchema),
  }),
  features: z.object({
    calendar: z.object({ enabled: z.boolean() }),
    dday: z.object({ enabled: z.boolean() }),
    gallery: z.object({
      enabled: z.boolean(),
      columns: z.number().int().min(2).max(4).default(3),
      lightbox: z.boolean().default(true),
    }),
    location: z.object({
      enabled: z.boolean(),
      mapProvider: z.enum(['kakao', 'naver', 'image']).default('naver'),
    }),
    rsvp: z.object({
      enabled: z.boolean(),
      deadline: optionalText,
      askMeal: z.boolean(),
      askHeadcount: z.boolean(),
    }),
    guestbook: z.object({
      enabled: z.boolean(),
      pageSize: z.number().int().positive().default(10),
      showList: z.boolean().default(true),
      requirePassword: z.boolean().default(true),
      maxLength: z.number().int().positive().default(300),
    }),
    share: z.object({
      enabled: z.boolean(),
      kakao: z.boolean(),
      copyLink: z.boolean(),
      instagram: z.boolean().default(true),
    }),
    bgmToggle: z.object({ enabled: z.boolean() }),
  }),
  api: z.object({
    endpoint: optionalText,
    publicToken: optionalText,
  }),
  drive: z
    .object({
      folderId: optionalText.optional(),
      folderName: optionalText,
      sharedWith: optionalText,
      sheetName: optionalText,
      sheetId: optionalText.optional(),
    })
    .optional(),
  site: z.object({
    url: z.string(),
    basePath: z.string(),
    kakaoJsKey: optionalText,
  }),
});

export const galleryItemSchema = z.object({
  id: z.string(),
  src: z.string(),
  thumb: z.string().optional(),
  alt: z.string().default('웨딩 촬영 사진'),
  caption: z.string().optional(),
  location: z.string().optional(),
  takenAt: z.string().optional(),
  likes: z.number().int().nonnegative().optional(),
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1080),
  blurhash: z.string().optional(),
  order: z.number().int().default(0),
});

export const gallerySchema = z.object({
  items: z.array(galleryItemSchema).default([]),
});

export type WeddingData = z.infer<typeof weddingSchema>;
export type PersonData = z.infer<typeof personSchema>;
export type ParentData = z.infer<typeof parentSchema>;
export type AccountData = z.infer<typeof accountSchema>;
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export type GalleryData = z.infer<typeof gallerySchema>;
export type StoryHighlight = z.infer<typeof storyHighlightSchema>;
