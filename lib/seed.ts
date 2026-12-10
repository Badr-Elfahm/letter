import type { Database, Work } from "./types";
import { hashPassword, newId } from "./password";

type SeedWork = {
  id: string;
  title: string;
  originalTitle: string;
  year: number;
  overview: string;
};

const FILMS: SeedWork[] = [
  {
    id: "tmdb_438631",
    title: "كثيب",
    originalTitle: "Dune",
    year: 2021,
    overview:
      "وريث عائلة نبيلة يُرسل مع أسرته إلى كوكب صحراوي ليحكم إنتاجه من مادة نادرة. تقوده المؤامرات والاحتلال إلى مواجهة مفاتيح مستقبله.",
  },
  {
    id: "tmdb_693134",
    title: "كثيب: الجزء الثاني",
    originalTitle: "Dune: Part Two",
    year: 2024,
    overview:
      "يتحد الشاب مع سكان الصحراء ليثأر لمقتل أسرته، ويقف بين حبه لمستقبله وبين حرب تهدد الكوكب كله.",
  },
  {
    id: "tmdb_335984",
    title: "بليد رانر 2049",
    originalTitle: "Blade Runner 2049",
    year: 2017,
    overview:
      "شرطي يكتشف سرًا قد يقلب ما تبقى من النظام الاجتماعي. يبحث عن رجل اختفى منذ ثلاثين عامًا وعن معنى أن يُولد إنسانًا.",
  },
  {
    id: "tmdb_329865",
    title: "الوصول",
    originalTitle: "Arrival",
    year: 2016,
    overview:
      "عالمة لغة تقود فريقًا لتفهم لغة كائنات هبطت في سفن غامضة، فيتغير فهمها للزمن ولاختياراتها.",
  },
  {
    id: "tmdb_157336",
    title: "بين النجوم",
    originalTitle: "Interstellar",
    year: 2014,
    overview:
      "مزارع سابق يقود رحلة عبر ثقب دودي للبحث عن عالم جديد، ويترك ابنته خلفه في سباق مع زمن الأرض.",
  },
  {
    id: "tmdb_238",
    title: "العراب",
    originalTitle: "The Godfather",
    year: 1972,
    overview:
      "رئيس عائلة مافيا يحاول تسليم إمبراطوريته لابنه الأصغر، فينجرف الابن من حياة هادئة إلى عالم النفوذ والدم.",
  },
  {
    id: "tmdb_496243",
    title: "طفيلي",
    originalTitle: "Parasite",
    year: 2019,
    overview:
      "أسرة فقيرة تتسلل إلى حياة أسرة ثرية عبر وظائف صغيرة، حتى ينكشف ما تحت السطح اللامع للبيتين.",
  },
  {
    id: "tmdb_129",
    title: "المخطوفة",
    originalTitle: "Spirited Away",
    year: 2001,
    overview:
      "طفلة تدخل عالم الأرواح بعد تحول والديها، وتعمل في حمّام للسحر لتنجو وتعيد أسرتها.",
  },
  {
    id: "tmdb_843",
    title: "في مزاج الحب",
    originalTitle: "In the Mood for Love",
    year: 2000,
    overview:
      "جاران في هونغ كونغ يكتشفان خيانة شريكيهما، فيقتربان ببطء في أزقة ضيقة وأضواء خافتة.",
  },
  {
    id: "tmdb_244786",
    title: "ويبلاش",
    originalTitle: "Whiplash",
    year: 2014,
    overview:
      "عازف طبول طموح يخضع لمدرب يدفعه إلى حدوده القصوى. سؤال الفيلم: هل العظمة تستحق ما تُكلّفه؟",
  },
  {
    id: "tmdb_313369",
    title: "لا لا لاند",
    originalTitle: "La La Land",
    year: 2016,
    overview:
      "عازف جاز وممثلة طامحة يلتقيان في لوس أنجلوس، ويحاولان التوفيق بين الحب والحلم.",
  },
  {
    id: "tmdb_155",
    title: "فارس الظلام",
    originalTitle: "The Dark Knight",
    year: 2008,
    overview:
      "عادل يواجه خصمًا يلعب بلا قواعد. تصبح المدينة ساحة اختبار للحد الذي يمكن أن يذهب إليه البطل.",
  },
  {
    id: "tmdb_545611",
    title: "كل شيء في كل مكان في وقت واحد",
    originalTitle: "Everything Everywhere All at Once",
    year: 2022,
    overview:
      "امرأة تدير مغسلة وتتعامل مع ضريبة، فتجد نفسها مضطرة لإنقاذ أكوان متعددة وعلاقتها بابنتها.",
  },
  {
    id: "tmdb_666277",
    title: "حياة سابقة",
    originalTitle: "Past Lives",
    year: 2023,
    overview:
      "صديقان من الطفولة يلتقيان في نيويورك بعد عقدين، ويسألان ماذا كان سيحدث لو اختارا طريقًا آخر.",
  },
  {
    id: "tmdb_872585",
    title: "أوبنهايمر",
    originalTitle: "Oppenheimer",
    year: 2023,
    overview:
      "قصة العالم الذي قاد صناعة أول قنبلة ذرية، ثم واجه أثر ما فعله على سمعته وعلى العالم.",
  },
  {
    id: "tmdb_278",
    title: "الخلاص من شاوشانك",
    originalTitle: "The Shawshank Redemption",
    year: 1994,
    overview:
      "بانكيّ محكوم بالسجن يبني حياة داخل الجدران ويحافظ على أمله، ويجد في صديقه سببًا للبقاء.",
  },
  {
    id: "tmdb_550",
    title: "نادي القتال",
    originalTitle: "Fight Club",
    year: 1999,
    overview:
      "موظف لا ينام يلتقي ببائع صابون غامض، فتنشأ بينهما جماعة سرية تخرج عن السيطرة.",
  },
  {
    id: "tmdb_680",
    title: "خيال رخيص",
    originalTitle: "Pulp Fiction",
    year: 1994,
    overview:
      "قصص قتلة مأجورين وزوجة زعيم وملاكم تتقاطع في لوس أنجلوس بحوارات طويلة ومفاجآت متكررة.",
  },
  {
    id: "tmdb_194",
    title: "أميلي",
    originalTitle: "Amélie",
    year: 2001,
    overview:
      "نادلة خجولة في باريس تقرر تغيير حياة من حولها بأفعال صغيرة سرية، ثم تكتشف أنها تحتاج شيئًا لنفسها.",
  },
  {
    id: "tmdb_531428",
    title: "صورة سيدة تشتعل",
    originalTitle: "Portrait of a Lady on Fire",
    year: 2019,
    overview:
      "رسامة تُكلّف برسم صورة سيدة ترفض الجلوس لها، فتنشأ بينهما قصة قصيرة في جزيرة معزولة.",
  },
  {
    id: "tmdb_11920",
    title: "الرسالة",
    originalTitle: "The Message",
    year: 1976,
    overview:
      "فيلم تاريخي عن بداية الرسالة الإسلامية في مكة، من أول الوحي حتى الهجرة إلى المدينة.",
  },
  {
    id: "tmdb_114811",
    title: "الكيت كات",
    originalTitle: "Kit Kat",
    year: 1991,
    overview:
      "شيخ ضرير في حي شعبي بالقاهرة يحاول حماية ابنه وحلمه الصغير وسط فساد يحيط بهم من كل جهة.",
  },
  {
    id: "tmdb_253285",
    title: "فتاة المصنع",
    originalTitle: "Factory Girl",
    year: 2014,
    overview:
      "عاملة في مصنع تحلم ببيت وسيارة وتُحب من بعيد، وتصطدم بحدود الطبقة والمدينة.",
  },
];

export function seedWorks(): Work[] {
  return FILMS.map((film) => ({
    id: film.id,
    type: "movie" as const,
    source: "tmdb",
    externalId: film.id.replace("tmdb_", ""),
    title: film.title,
    originalTitle: film.originalTitle,
    year: film.year,
    overview: film.overview,
  }));
}

export function seedDatabase(): Database {
  const now = new Date();
  const iso = (daysAgo: number) => new Date(now.getTime() - daysAgo * 86400000).toISOString();

  const amina = {
    id: newId(),
    username: "amina",
    displayName: "أمينة",
    bio: "أشاهد الأفلام ببطء، وأكتب عمّا يبقى منها بعد أسبوع.",
    createdAt: iso(40),
  };
  const youssef = {
    id: newId(),
    username: "youssef",
    displayName: "يوسف",
    bio: "أحب الصور الطويلة والأصوات الهادئة.",
    createdAt: iso(32),
  };

  const db: Database = {
    profiles: [amina, youssef],
    credentials: [amina, youssef].map((profile) => {
      const { salt, hash } = hashPassword("demo1234");
      return { userId: profile.id, salt, hash };
    }),
    works: seedWorks(),
    libraryEntries: [],
    diaryEntries: [],
    reviews: [],
    follows: [{ followerId: amina.id, followingId: youssef.id, createdAt: iso(20) }],
    sessions: [],
  };

  const addEntry = (
    userId: string,
    workId: string,
    status: "planned" | "in_progress" | "completed" | "dropped",
    rating: number | null,
    ratingPublic: boolean,
    daysAgo: number,
  ) => {
    db.libraryEntries.push({
      id: newId(),
      userId,
      workId,
      status,
      rating,
      ratingPublic,
      createdAt: iso(daysAgo + 2),
      updatedAt: iso(daysAgo),
    });
  };

  const addDiary = (userId: string, workId: string, daysAgo: number, isPublic: boolean) => {
    db.diaryEntries.push({
      id: newId(),
      userId,
      workId,
      watchedOn: iso(daysAgo).slice(0, 10),
      isPublic,
      publishedAt: isPublic ? iso(daysAgo) : null,
      createdAt: iso(daysAgo),
    });
  };

  const addReview = (
    userId: string,
    workId: string,
    body: string,
    daysAgo: number,
    isPublished: boolean,
    hasSpoilers: boolean,
  ) => {
    db.reviews.push({
      id: newId(),
      userId,
      workId,
      body,
      isPublished,
      hasSpoilers,
      publishedAt: isPublished ? iso(daysAgo) : null,
      updatedAt: iso(daysAgo),
    });
  };

  addEntry(youssef.id, "tmdb_438631", "completed", 9, true, 12);
  addDiary(youssef.id, "tmdb_438631", 12, true);
  addReview(
    youssef.id,
    "tmdb_438631",
    "الفيلم يبني عالمًا بالصوت أكثر من الصورة. الرمال هنا ليست خلفية، بل شخصية تسمع كل شيء.",
    12,
    true,
    false,
  );

  addEntry(youssef.id, "tmdb_531428", "planned", null, false, 6);
  addEntry(amina.id, "tmdb_531428", "completed", 10, true, 8);
  addDiary(amina.id, "tmdb_531428", 8, true);
  addReview(
    amina.id,
    "tmdb_531428",
    "فيلم عن النظر: كيف تصير المرأة صورة، وكيف تنظر المرأة إلى نفسها وإلى الأخرى. المشهد الأخير جعلني أجلس بلا حركة حتى انتهى الشريط.",
    8,
    true,
    false,
  );

  addEntry(amina.id, "tmdb_843", "completed", 8, true, 25);
  addDiary(amina.id, "tmdb_843", 25, false);
  addReview(amina.id, "tmdb_843", "مسودّة: أكتب عن الممرات والأضواء والمسافات.", 24, false, false);

  addEntry(amina.id, "tmdb_129", "completed", 9, true, 30);
  addDiary(amina.id, "tmdb_129", 30, true);

  return db;
}
