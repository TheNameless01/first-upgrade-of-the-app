import type { AnatomicalSystemId, LanguageCode, LearningLevel } from '../types/anatomy';

export interface JourneyCheck {
  question: Record<LanguageCode, string>;
  options: Record<LanguageCode, string[]>;
  correctIndex: number;
  explanation: Record<LanguageCode, string>;
}

export interface JourneyStep {
  id: string;
  structureId: string;
  system: AnatomicalSystemId;
  title: Record<LanguageCode, string>;
  hook: Record<LanguageCode, string>;
  narrative: Record<LanguageCode, string>;
  observationPrompt: Record<LanguageCode, string>;
  check?: JourneyCheck;
}

export interface GuidedJourney {
  id: string;
  speciesId: string;
  recommendedLevel: LearningLevel;
  estimatedMinutes: number;
  featured?: boolean;
  title: Record<LanguageCode, string>;
  subtitle: Record<LanguageCode, string>;
  objective: Record<LanguageCode, string>;
  conclusion: Record<LanguageCode, string>;
  steps: JourneyStep[];
}

/**
 * Reusable Guided Anatomical Journeys across all 7 supported species.
 * Every structureId points directly to a validated structure in the atlas.
 * Free exploration remains permanently available alongside these optional paths.
 */
export const GUIDED_JOURNEYS: readonly GuidedJourney[] = [
  {
    id: 'human-inside-body',
    speciesId: 'human',
    recommendedLevel: 'beginner',
    estimatedMinutes: 7,
    featured: true,
    title: {
      en: 'Inside the Human Body',
      fr: 'À l’intérieur du corps humain',
      ar: 'داخل جسم الإنسان',
    },
    subtitle: {
      en: 'From bony scaffold to thinking brain — see how seven interconnected systems form one living organism.',
      fr: 'De la charpente osseuse au cerveau pensant — découvrez comment les systèmes s’assemblent en un organisme vivant.',
      ar: 'من الدعامة العظمية إلى الدماغ المفكر — اكتشف كيف تتكامل الأجهزة لتكوين كائن حي واحد.',
    },
    objective: {
      en: 'Trace the structural and functional progression from skeletal support through movement, circulation, respiration, digestion, and neural control.',
      fr: 'Suivre la progression du soutien squelettique vers le mouvement, la circulation, la respiration, la digestion et le contrôle nerveux.',
      ar: 'تتبع التدرج البنيوي والوظيفي من الدعم الهيكلي إلى الحركة والدوران والتنفس والهضم والتحكم العصبي.',
    },
    conclusion: {
      en: 'No anatomical system works in isolation: bones leverage muscles, lungs load blood driven by the heart, digestion fuels every cell, and the cortex coordinates the whole.',
      fr: 'Aucun système ne fonctionne seul : les os guident les muscles, les poumons oxygènent le sang propulsé par le cœur, et le cortex coordonne l’ensemble.',
      ar: 'لا يعمل أي جهاز بمعزل عن غيره: العظام ترفع العضلات، والرئتان تزودان الدم بالأكسجين بضخ القلب، والقشرة الدماغية تنسق الكل.',
    },
    steps: [
      {
        id: 'hib-cranium',
        structureId: 'human-skel-cranium',
        system: 'skeleton',
        title: { en: 'The Protective Vault', fr: 'La voûte protectrice', ar: 'القبة الواقية' },
        hook: {
          en: 'Why is the skull built as a fused dome rather than a single hinged jaw?',
          fr: 'Pourquoi le crâne forme-t-il une voûte soudée plutôt qu’un os mobile ?',
          ar: 'لماذا يتكون القحف من قبة ملتحمة بدلاً من عظام متحركة؟',
        },
        narrative: {
          en: 'The cranium shields the brain against blunt force while anchoring sensory capsules for vision, hearing, and balance.',
          fr: 'Le crâne protège l’encéphale des chocs tout en abritant les organes de la vision, de l’audition et de l’équilibre.',
          ar: 'يحمي القحف الدماغ من الصدمات ويثبت تجاويف الإبصار والسمع والتوازن.',
        },
        observationPrompt: {
          en: 'Inspect how the cranium meets the upper face and orbits in the 3D view.',
          fr: 'Observez en 3D la jonction entre la boîte crânienne et les orbites.',
          ar: 'لاحظ في النموذج ثلاثي الأبعاد كيف يتصل القحف بالوجه والمحجرين.',
        },
      },
      {
        id: 'hib-knee',
        structureId: 'human-joint-knee',
        system: 'skeleton',
        title: { en: 'Where Bones Meet Motion', fr: 'Là où les os permettent le mouvement', ar: 'حيث تلتقي العظام بالحركة' },
        hook: {
          en: 'How does the body stay rigid enough to stand yet flexible enough to run?',
          fr: 'Comment le corps reste-t-il rigide debout tout en permettant de courir ?',
          ar: 'كيف يبقى الجسم صلباً للوقوف ومرناً للركض في آنٍ واحد؟',
        },
        narrative: {
          en: 'The knee joint bridges the femur and tibia, balancing stability through ligaments and menisci with smooth low-friction gliding.',
          fr: 'L’articulation du genou unit le fémur et le tibia, conciliant stabilité ligamentaire et glissement fluide.',
          ar: 'يربط مفصل الركبة عظم الفخذ بالظنبوب، محققاً التوازن بين الثبات بالأربطة وسلاسة الحركة.',
        },
        observationPrompt: {
          en: 'Focus on the knee joint and note its relationship to the femur above.',
          fr: 'Zoomez sur le genou et repérez sa position sous le fémur.',
          ar: 'ركز على مفصل الركبة ولاحظ علاقته بعظم الفخذ أعلاه.',
        },
      },
      {
        id: 'hib-quads',
        structureId: 'human-musc-quadriceps',
        system: 'muscles',
        title: { en: 'The Engine of Extension', fr: 'Le moteur de l’extension', ar: 'محرك البسط' },
        hook: {
          en: 'What pulls on the tibia when you rise from a chair or climb stairs?',
          fr: 'Qu’est-ce qui tire le tibia lorsque vous vous levez ou montez un escalier ?',
          ar: 'ما الذي يسحب عظم الظنبوب عند الوقوف أو صعود الدرج؟',
        },
        narrative: {
          en: 'The quadriceps femoris groups four powerful anterior thigh muscles that converge onto the patella and tibial tuberosity to extend the knee.',
          fr: 'Le quadriceps fémoral réunit quatre muscles puissants convergeant sur la patella pour étendre le genou.',
          ar: 'تجمع عضلة الفخذ الرباعية أربع عضلات أمامية قوية تجتمع نحو الرضفة لبسط الركبة.',
        },
        observationPrompt: {
          en: 'Toggle muscles and skeleton layers to see how muscle fiber direction aligns with the femur.',
          fr: 'Comparez les couches musculaire et osseuse pour suivre l’axe de traction.',
          ar: 'بدّل بين طبقتي العضلات والهيكل لترى توازي الألياف مع عظم الفخذ.',
        },
        check: {
          question: {
            en: 'Which primary action does the quadriceps femoris perform at the knee?',
            fr: 'Quelle action principale le quadriceps réalise-t-il au genou ?',
            ar: 'ما الوظيفة الأساسية لعضلة الفخذ الرباعية في الركبة؟',
          },
          options: {
            en: ['Extension of the knee', 'Lateral rotation of the neck', 'Elevation of the ribs'],
            fr: ['Extension du genou', 'Rotation du cou', 'Élévation des côtes'],
            ar: ['بسط الركبة', 'تدوير الرقبة جانبياً', 'رفع الأضلاع'],
          },
          correctIndex: 0,
          explanation: {
            en: 'Correct — crossing anterior to the knee axis, the quadriceps extends the leg.',
            fr: 'Exact — placé en avant de l’axe articulaire, le quadriceps étend la jambe.',
            ar: 'صحيح — بموقعها أمام محور الركبة تقوم العضلة الرباعية ببسط الساق.',
          },
        },
      },
      {
        id: 'hib-heart',
        structureId: 'human-cv-left-ventricle',
        system: 'organs',
        title: { en: 'The High-Pressure Pump', fr: 'La pompe à haute pression', ar: 'المضخة عالية الضغط' },
        hook: {
          en: 'Why is the left ventricular wall far thicker than the right?',
          fr: 'Pourquoi la paroi du ventricule gauche est-elle plus épaisse que la droite ?',
          ar: 'لماذا يكون جدار البطين الأيسر أكثر سماكة من البطين الأيمن؟',
        },
        narrative: {
          en: 'The left ventricle drives oxygenated blood through the aorta to the entire systemic circulation, requiring thick myocardium to overcome vascular resistance.',
          fr: 'Le ventricule gauche propulse le sang oxygéné dans l’aorte vers tout l’organisme, exigeant un myocarde épais.',
          ar: 'يدفع البطين الأيسر الدم المؤكسج عبر الأبهر إلى كامل الجسم، مما يتطلب عضلة قلبية سميكة.',
        },
        observationPrompt: {
          en: 'Use the cardiac window toggle in the explorer to inspect the heart behind the lungs.',
          fr: 'Activez la fenêtre cardiaque pour visualiser le cœur derrière les poumons.',
          ar: 'فعّل نافذة القلب في المستكشف لمشاهدة القلب خلف الرئتين.',
        },
      },
      {
        id: 'hib-lung',
        structureId: 'human-resp-right-lung',
        system: 'organs',
        title: { en: 'Exchange With the Atmosphere', fr: 'L’échange avec l’atmosphère', ar: 'التبادل مع الهواء' },
        hook: {
          en: 'How does oxygen move from ambient air into the bloodstream without a mechanical pump?',
          fr: 'Comment l’oxygène passe-t-il de l’air vers le sang ?',
          ar: 'كيف ينتقل الأكسجين من الهواء إلى مجرى الدم؟',
        },
        narrative: {
          en: 'Inside the right lung, millions of thin-walled alveoli bring inhaled air within a fraction of a micrometer of capillary blood for rapid passive diffusion.',
          fr: 'Dans le poumon droit, des millions d’alvéoles placent l’air inspiré à proximité immédiate des capillaires sanguins.',
          ar: 'داخل الرئة اليمنى تتيح ملايين الحويصلات الهوائية انتشاراً سريعاً للغازات نحو الشعيرات الدموية.',
        },
        observationPrompt: {
          en: 'Rotate to an anterior 3/4 view to observe how the lungs wrap around the mediastinum.',
          fr: 'Placez la vue en trois-quarts antérieur pour observer les poumons autour du médiastin.',
          ar: 'ادر النموذج لزاوية ثلاثة أرباع لملاحظة إحاطة الرئتين بالمنصف.',
        },
      },
      {
        id: 'hib-brain',
        structureId: 'human-nerv-frontal-lobe',
        system: 'organs',
        title: { en: 'Planning & Voluntary Control', fr: 'Planification et commande volontaire', ar: 'التخطيط والتحكم الإرادي' },
        hook: {
          en: 'Which region decides to initiate a step before the quadriceps ever contracts?',
          fr: 'Quelle région déclenche le mouvement avant même la contraction musculaire ?',
          ar: 'أي منطقة تقرر الخطوة قبل أن تنقبض عضلة الفخذ؟',
        },
        narrative: {
          en: 'The frontal lobe integrates executive planning, decision-making, and primary motor output — sending commands down the spinal cord to skeletal muscles.',
          fr: 'Le lobe frontal intègre la planification, la décision et la motricité volontaire vers les muscles.',
          ar: 'يدمج الفص الجبهي التخطيط واتخاذ القرار والأوامر الحركية الإرادية نحو العضلات.',
        },
        observationPrompt: {
          en: 'Locate the frontal lobe inside the anterior cranial vault.',
          fr: 'Repérez le lobe frontal dans la partie antérieure du crâne.',
          ar: 'حدد موقع الفص الجبهي في الجزء الأمامي من تجويف القحف.',
        },
      },
      {
        id: 'hib-skin',
        structureId: 'human-skin-body',
        system: 'skin',
        title: { en: 'The Living Boundary', fr: 'La frontière vivante', ar: 'الحد الحي' },
        hook: {
          en: 'Is skin merely a passive wrapper around internal organs?',
          fr: 'La peau est-elle une simple enveloppe passive ?',
          ar: 'هل الجلد مجرد غلاف خارجي سلبي؟',
        },
        narrative: {
          en: 'The integumentary envelope forms a dynamic barrier against pathogens and dehydration while regulating temperature and housing tactile receptors.',
          fr: 'Le tégument protège contre les agents extérieurs et la déshydratation tout en régulant la température.',
          ar: 'يشكل الجلد حاجزاً حياً ضد العوامل الخارجية والجفاف وينظم الحرارة ويضم مستقبلات اللمس.',
        },
        observationPrompt: {
          en: 'Switch the skin layer between translucent and visible to appreciate organ depth.',
          fr: 'Alternez la transparence cutanée pour percevoir la profondeur des organes.',
          ar: 'بدّل بين شفافية الجلد وظهوره الكامل لاستيعاب عمق الأعضاء.',
        },
      },
    ],
  },
  {
    id: 'human-journey-breath',
    speciesId: 'human',
    recommendedLevel: 'intermediate',
    estimatedMinutes: 5,
    title: {
      en: 'The Journey of a Breath',
      fr: 'Le voyage d’une respiration',
      ar: 'رحلة نَفَس واحد',
    },
    subtitle: {
      en: 'Follow inhaled oxygen from the airway through alveolar exchange into systemic circulation.',
      fr: 'Suivez l’oxygène inspiré des voies aériennes jusqu’aux organes irrigués par le sang.',
      ar: 'تتبع مسار الأكسجين المستنشق من المجرى الهوائي إلى الرئتين ثم الدورة الدموية.',
    },
    objective: {
      en: 'Connect airway anatomy, pulmonary tissue, cardiac pumping, and brain oxygen consumption into one physiological loop.',
      fr: 'Relier les voies aériennes, les poumons, le cœur et les besoins cérébraux en une boucle physiologique.',
      ar: 'ربط المسالك التنفسية والرئتين والقلب وحاجة الدماغ إلى الأكسجين في حلقة فسيولوجية واحدة.',
    },
    conclusion: {
      en: 'Every breath links the external atmosphere to cellular energy across a continuous airway–lung–heart–brain axis.',
      fr: 'Chaque inspiration relie l’air ambiant à l’énergie cellulaire grâce à l’axe voies aériennes–poumons–cœur–cerveau.',
      ar: 'يربط كل نفس الهواء الخارجي بالطاقة الخلوية عبر محور المسالك التنفسية والرئتين والقلب والدماغ.',
    },
    steps: [
      {
        id: 'jb-airway',
        structureId: 'human-resp-larynx-trachea',
        system: 'organs',
        title: { en: 'Conducting the Air', fr: 'Conduire l’air', ar: 'توصيل الهواء' },
        hook: {
          en: 'What keeps the airway from collapsing when you inhale forcefully?',
          fr: 'Qu’est-ce qui empêche la trachée de s’affaisser à l’inspiration ?',
          ar: 'ما الذي يمنع القصبة الهوائية من الانخماص أثناء الشهيق القوي؟',
        },
        narrative: {
          en: 'C-shaped hyaline cartilage rings keep the trachea patent while warming, humidifying, and filtering incoming air toward the bronchi.',
          fr: 'Des anneaux cartilagineux maintiennent la trachée ouverte tout en filtrant et réchauffant l’air inspiré.',
          ar: 'تحافظ حلقات الغضروف الهياليني على بقاء القصبة الهوائية مفتوحة مع ترطيب الهواء وتنقيته.',
        },
        observationPrompt: {
          en: 'Examine the vertical path descending from the neck into the upper thorax.',
          fr: 'Suivez le trajet vertical descendant du cou vers le haut du thorax.',
          ar: 'تأمل المسار العمودي النازل من الرقبة نحو أعلى الصدر.',
        },
      },
      {
        id: 'jb-lungs',
        structureId: 'human-resp-right-lung',
        system: 'organs',
        title: { en: 'The Gas Exchange Interface', fr: 'L’interface d’échange gazeux', ar: 'سطح تبادل الغازات' },
        hook: {
          en: 'Why do healthy lungs feel spongy rather than hollow like balloons?',
          fr: 'Pourquoi les poumons sont-ils spongieux plutôt que creux ?',
          ar: 'لماذا تبدو الرئتان إسفنجيتين وليستا كبالون فارغ؟',
        },
        narrative: {
          en: 'Subdividing into millions of alveoli multiplies surface area dramatically, accelerating oxygen uptake and carbon dioxide release.',
          fr: 'La division en millions d’alvéoles démultiplie la surface de contact air–sang.',
          ar: 'يزيد الانقسام إلى ملايين الحويصلات مساحة التلامس بين الهواء والدم بشكل هائل.',
        },
        observationPrompt: {
          en: 'Inspect how the right lung fills the thoracic cavity lateral to the heart.',
          fr: 'Observez le volume pulmonaire droit latéralement au cœur.',
          ar: 'لاحظ كيف تملأ الرئة اليمنى التجويف الصدري بجانب القلب.',
        },
        check: {
          question: {
            en: 'Which gas diffuses out of capillary blood into the alveoli to be exhaled?',
            fr: 'Quel gaz quitte le sang capillaire vers les alvéoles pour être expiré ?',
            ar: 'أي غاز ينتشر من الشعيرات الدموية إلى الحويصلات ليخرج في الزفير؟',
          },
          options: {
            en: ['Carbon dioxide (CO₂)', 'Nitrogen fixation gas', 'Calcium vapor'],
            fr: ['Dioxyde de carbone (CO₂)', 'Azote fixé', 'Vapeur de calcium'],
            ar: ['ثاني أكسيد الكربون (CO₂)', 'نيتروجين مثبت', 'بخار الكالسيوم'],
          },
          correctIndex: 0,
          explanation: {
            en: 'Exact — CO₂ moves down its pressure gradient from venous blood into alveolar air.',
            fr: 'Exact — le CO₂ diffuse selon son gradient du sang vers l’air alvéolaire.',
            ar: 'صحيح — ينتقل ثاني أكسيد الكربون تبعاً لتدرج الضغط من الدم إلى الهواء الحويصلي.',
          },
        },
      },
      {
        id: 'jb-heart',
        structureId: 'human-cv-left-ventricle',
        system: 'organs',
        title: { en: 'Delivering Oxygen Everywhere', fr: 'Distribuer l’oxygène partout', ar: 'إيصال الأكسجين إلى كل الجسم' },
        hook: {
          en: 'Once oxygen binds hemoglobin in the lungs, what sends it to the fingertips and brain?',
          fr: 'Une fois l’oxygène capté, qu’est-ce qui le propulse vers le cerveau ?',
          ar: 'بعد ارتباط الأكسجين بالهيموغلوبين، ما الذي يدفعه إلى الدماغ والأطراف؟',
        },
        narrative: {
          en: 'Freshly oxygenated blood returns via pulmonary veins to the left atrium, enters the left ventricle, and is ejected into systemic arteries.',
          fr: 'Le sang oxygéné rejoint le cœur gauche avant d’être éjecté dans la circulation systémique.',
          ar: 'يعود الدم المؤكسج إلى الأذين الأيسر ثم البطين الأيسر ليُضخ في الشرايين الجهازية.',
        },
        observationPrompt: {
          en: 'Keep the lungs ghosted to trace the tight proximity of heart and pulmonary vessels.',
          fr: 'Gardez les poumons translucides pour saisir la proximité cœur–poumons.',
          ar: 'أبقِ الرئتين شفاقتين لتلاحظ التقارب الوثيق بين القلب والأوعية الرئوية.',
        },
      },
      {
        id: 'jb-brain',
        structureId: 'human-nerv-frontal-lobe',
        system: 'organs',
        title: { en: 'The Highest Metabolic Consumer', fr: 'Un organe avide d’oxygène', ar: 'أعلى مستهلك للأكسجين' },
        hook: {
          en: 'Why does the brain depend on uninterrupted blood flow every single second?',
          fr: 'Pourquoi le cerveau dépend-il d’un flux sanguin constant ?',
          ar: 'لماذا يعتمد الدماغ على تدفق دموي مستمر دون انقطاع؟',
        },
        narrative: {
          en: 'Neural signaling demands substantial ATP generated aerobically; even brief oxygen interruption disrupts cortical activity rapidly.',
          fr: 'L’activité neuronale consomme une grande quantité d’ATP aérobie et tolère mal toute hypoxie.',
          ar: 'يتطلب النشاط العصبي كميات كبيرة من الطاقة الهوائية، ما يجعله شديد الحساسية لنقص الأكسجين.',
        },
        observationPrompt: {
          en: 'Return to overview to appreciate the vertical pathway between thorax and cranium.',
          fr: 'Revenez à la vue globale pour visualiser l’axe thorax–crâne.',
          ar: 'عد إلى النظرة الشاملة لتقدّر المحور الممتد بين الصدر والقحف.',
        },
      },
    ],
  },
  {
    id: 'cow-four-chambers',
    speciesId: 'cow',
    recommendedLevel: 'beginner',
    estimatedMinutes: 6,
    featured: true,
    title: {
      en: 'Four Chambers of the Ruminant',
      fr: 'Les quatre compartiments du ruminant',
      ar: 'الحجرات الأربع لدى المجترات',
    },
    subtitle: {
      en: 'Discover how cattle turn fibrous grass into energy using a microbial fermentation factory.',
      fr: 'Découvrez comment la vache transforme les fibres végétales grâce à une fermentation microbienne.',
      ar: 'اكتشف كيف تحوّل الأبقار الأعشاب الليفية إلى طاقة عبر مصنع تخمير ميكروبي مدهش.',
    },
    objective: {
      en: 'Follow digesta sequentially through the rumen, reticulum, omasum, abomasum, and intestines.',
      fr: 'Suivre le bol alimentaire dans le rumen, le réticulum, l’omasum, l’abomasum et l’intestin.',
      ar: 'تتبع مسار الغذاء بالترتيب عبر الكرش والشبكية والأم التلافيف والمنفحة والأمعاء.',
    },
    conclusion: {
      en: 'Only the abomasum acts like a true acid stomach — the first three chambers orchestrate sorting, fermentation, and water recovery.',
      fr: 'Seul l’abomasum est un véritable estomac acide ; les trois premiers compartiments assurent tri, fermentation et réabsorption.',
      ar: 'المنفحة وحدها تمثل المعدة الحقيقية المفرزة للحمض، بينما تنجز الحجرات الثلاث الأولى الفرز والتخمير وامتصاص الماء.',
    },
    steps: [
      {
        id: 'cow-j-rumen',
        structureId: 'cow-org-rumen',
        system: 'organs',
        title: { en: '1. Rumen — The Fermentation Vat', fr: '1. Rumen — La cuve de fermentation', ar: '١. الكرش — خزان التخمير' },
        hook: {
          en: 'How does a cow digest cellulose when mammalian enzymes cannot break it down?',
          fr: 'Comment la vache digère-t-elle la cellulose sans enzyme dédiée ?',
          ar: 'كيف تهضم البقرة السليلوز رغم غياب إنزيمات هضمه لدى الثدييات؟',
        },
        narrative: {
          en: 'Filling much of the left abdomen, the capacious rumen hosts dense microbial populations that ferment plant fiber into volatile fatty acids.',
          fr: 'Occupant presque tout le flanc gauche, le rumen héberge des milliards de microbes fermentant les fibres végétales.',
          ar: 'يملأ الكرش معظم الجانب الأيسر للبطن ويحتضن ميكروبات تخمّر الألياف النباتية إلى أحماض دهنية طيّارة.',
        },
        observationPrompt: {
          en: 'View from the left side to appreciate the dominance of the rumen.',
          fr: 'Regardez le modèle du côté gauche pour mesurer l’ampleur du rumen.',
          ar: 'شاهد النموذج من الجانب الأيسر لتقدّر ضخامة الكرش.',
        },
      },
      {
        id: 'cow-j-reticulum',
        structureId: 'cow-org-reticulum',
        system: 'organs',
        title: { en: '2. Reticulum — The Sorter', fr: '2. Réticulum — Le trieur', ar: '٢. الشبكية — وحدة الفرز' },
        hook: {
          en: 'Why does a cow regurgitate and re-chew rough forage?',
          fr: 'Pourquoi la vache régurgite-t-elle et remastique-t-elle son fourrage ?',
          ar: 'لماذا تعيد البقرة مضغ العلف الخشن؟',
        },
        narrative: {
          en: 'Positioned cranially against the diaphragm, the reticulum works closely with the rumen to sort particles and initiate rumination.',
          fr: 'Placé crânialement contre le diaphragme, le réticulum trie les particules et déclenche la rumination.',
          ar: 'تقع الشبكية أمام الكرش بمحاذاة الحجاب الحاجز وتفرز الجزيئات وتطلق عملية الاجترار.',
        },
        observationPrompt: {
          en: 'Note its close cranial proximity to the diaphragm and heart.',
          fr: 'Repérez sa proximité directe avec le diaphragme et le cœur.',
          ar: 'لاحظ قربها الأمامي المباشر من الحجاب الحاجز والقلب.',
        },
      },
      {
        id: 'cow-j-omasum',
        structureId: 'cow-org-omasum',
        system: 'organs',
        title: { en: '3. Omasum — The Water Press', fr: '3. Omasum — Le feuillet absorbeur', ar: '٣. أم التلافيف — مكبس الماء' },
        hook: {
          en: 'What removes excess water before enzymatic acid digestion begins?',
          fr: 'Qu’est-ce qui retire l’excès d’eau avant la digestion acide ?',
          ar: 'ما العضو الذي يمتص الماء الزائد قبل بدء الهضم الحمضي؟',
        },
        narrative: {
          en: 'Its book-like internal leaves maximize absorptive surface area, recovering water and electrolytes as digesta passes rightward.',
          fr: 'Ses lamelles internes multiplient la surface pour absorber l’eau et les électrolytes.',
          ar: 'تضاعف طياتها الورقية مساحة الامتصاص لاسترداد الماء والأملاح المعدنية.',
        },
        observationPrompt: {
          en: 'Orbit to the right flank to locate this compact spherical chamber.',
          fr: 'Tournez vers le flanc droit pour localiser cette poche sphérique.',
          ar: 'أدر النموذج للجانب الأيمن لتحديد هذه الحجرة الكروية المدمجة.',
        },
      },
      {
        id: 'cow-j-abomasum',
        structureId: 'cow-org-abomasum',
        system: 'organs',
        title: { en: '4. Abomasum — The True Stomach', fr: '4. Abomasum — L’estomac vrai', ar: '٤. المنفحة — المعدة الحقيقية' },
        hook: {
          en: 'Which chamber mirrors the acidic stomach of humans and dogs?',
          fr: 'Quel compartiment correspond à l’estomac acide des humains ?',
          ar: 'أي حجرة تشبه المعدة الحمضية في الإنسان والكلب؟',
        },
        narrative: {
          en: 'The abomasum secretes hydrochloric acid and digestive enzymes, breaking down both dietary nutrients and microbial protein before the duodenum.',
          fr: 'L’abomasum sécrète acide et enzymes pour digérer les nutriments et les protéines microbiennes.',
          ar: 'تفرز المنفحة الحمض والإنزيمات لهضم العناصر الغذائية والبروتين الميكروبي قبل الأمعاء الدقيقة.',
        },
        observationPrompt: {
          en: 'Locate the abomasum ventrally on the right side leading to the intestines.',
          fr: 'Situez l’abomasum ventralement à droite vers les intestins.',
          ar: 'حدد المنفحة في الأسفل واليمين متصلة بالأمعاء.',
        },
        check: {
          question: {
            en: 'Which bovine stomach chamber secretes acid and enzymes like a monogastric stomach?',
            fr: 'Quel compartiment bovin sécrète acide et enzymes comme un estomac simple ?',
            ar: 'أي حجرة لدى البقرة تفرز الحمض والإنزيمات مثل المعدة البسيطة؟',
          },
          options: {
            en: ['Abomasum', 'Rumen', 'Omasum'],
            fr: ['Abomasum', 'Rumen', 'Omasum'],
            ar: ['المنفحة', 'الكرش', 'أم التلافيف'],
          },
          correctIndex: 0,
          explanation: {
            en: 'Correct — the abomasum is the true glandular stomach.',
            fr: 'Exact — l’abomasum est le véritable estomac glandulaire.',
            ar: 'صحيح — المنفحة هي المعدة الغدية الحقيقية.',
          },
        },
      },
      {
        id: 'cow-j-intestines',
        structureId: 'cow-org-intestines',
        system: 'organs',
        title: { en: '5. Absorption on the Right', fr: '5. Absorption sur le flanc droit', ar: '٥. الامتصاص في الجانب الأيمن' },
        hook: {
          en: 'Why are the cow’s intestines displaced predominantly to the right side?',
          fr: 'Pourquoi l’intestin bovin est-il repoussé à droite ?',
          ar: 'لماذا تتجمع أمعاء البقرة غالباً في الجانب الأيمن؟',
        },
        narrative: {
          en: 'Because the enormous rumen occupies the left abdominal wall, the coiled intestinal mass sits on the right completing nutrient and water uptake.',
          fr: 'L’énorme rumen occupant la gauche, la masse intestinale se loge à droite pour achever l’absorption.',
          ar: 'بسبب حجم الكرش الهائل في اليسار، تستقر الأمعاء في اليمين لإكمال امتصاص المغذيات والماء.',
        },
        observationPrompt: {
          en: 'Compare left vs. right flank views to see this dramatic asymmetry.',
          fr: 'Comparez les vues gauche et droite pour saisir cette asymétrie marquée.',
          ar: 'قارن بين الجانبين الأيسر والأيمن لترى هذا التباين الواضح.',
        },
      },
    ],
  },
  {
    id: 'horse-built-for-speed',
    speciesId: 'horse',
    recommendedLevel: 'beginner',
    estimatedMinutes: 5,
    title: {
      en: 'Built for Speed',
      fr: 'Conçu pour la vitesse',
      ar: 'مُصمَّم للسرعة',
    },
    subtitle: {
      en: 'See how monodactyl limbs, elastic tendons, and hindgut fermentation power the domestic horse.',
      fr: 'Découvrez comment les membres monodactyles, tendons élastiques et gros côlon propulsent le cheval.',
      ar: 'شاهد كيف تدفع الأطراف وحيدة الإصبع والأوتار المرنة والتخمير الخلفي الحصان بسرعة فائقة.',
    },
    objective: {
      en: 'Connect distal limb specialization, cardiovascular capacity, and hoof protection.',
      fr: 'Relier la spécialisation des membres distaux, la capacité cardiaque et le sabot.',
      ar: 'ربط تخصص الأطراف السفلية والقدرة القلبية وحماية الحافر.',
    },
    conclusion: {
      en: 'Standing and galloping on a single reinforced digit turns the equine limb into an energy-saving biological spring.',
      fr: 'Courir sur un seul doigt renforcé transforme le membre du cheval en ressort élastique.',
      ar: 'يحول الارتكاز على إصبع واحد مقوّى طرف الحصان إلى نابض حيوي موفر للطاقة.',
    },
    steps: [
      {
        id: 'h-j-cannon',
        structureId: 'horse-skel-metacarpus',
        system: 'skeleton',
        title: { en: 'The Single Cannon Bone', fr: 'L’os canon unique', ar: 'عظم المشط الوحيد' },
        hook: {
          en: 'Why does a horse stand on the equivalent of a single enlarged middle finger?',
          fr: 'Pourquoi le cheval s’appuie-t-il sur un seul doigt central hypertrophié ?',
          ar: 'لماذا يقف الحصان على ما يعادل إصبعاً وسطياً واحداً مكبراً؟',
        },
        narrative: {
          en: 'Reducing distal digits lightens the swinging limb while concentrating weight down the sturdy third metacarpal bone.',
          fr: 'La réduction des doigts allège le membre tout en concentrant la charge sur le troisième métacarpien.',
          ar: 'يخفف اختزال الأصابع وزن الطرف المتأرجح ويركز الحمل على عظم المشط الثالث المتين.',
        },
        observationPrompt: {
          en: 'Zoom onto the forelimb between the carpus and fetlock.',
          fr: 'Zoomez sur le membre antérieur entre le carpe et le boulet.',
          ar: 'قرّب الصورة على الطرف الأمامي بين الرسغ والفتلة.',
        },
      },
      {
        id: 'h-j-heart',
        structureId: 'horse-org-heart',
        system: 'organs',
        title: { en: 'A High-Output Engine', fr: 'Un moteur à grand débit', ar: 'محرك عالي الضخ' },
        hook: {
          en: 'How does the horse fuel sustained galloping over long distances?',
          fr: 'Comment le cheval soutient-il un galop prolongé ?',
          ar: 'كيف يدعم الحصان الجري المتواصل لمسافات طويلة؟',
        },
        narrative: {
          en: 'An exceptionally capable equine heart partners with vast lungs to supply oxygen-rich blood rapidly to locomotory muscles.',
          fr: 'Un cœur très performant coopère avec de vastes poumons pour oxygéner les muscles.',
          ar: 'يتعاون قلب الحصان القوي مع رئتيه الواسعتين لإمداد العضلات بالدم المؤكسج بسرعة.',
        },
        observationPrompt: {
          en: 'Inspect the thoracic position of the heart with ribs ghosted.',
          fr: 'Observez le cœur dans le thorax en rendant les côtes translucides.',
          ar: 'تأمل موقع القلب داخل الصدر عند جعل الأضلاع شفافة.',
        },
      },
      {
        id: 'h-j-cecum',
        structureId: 'horse-org-cecum',
        system: 'organs',
        title: { en: 'Hindgut Fermentation', fr: 'La fermentation postérieure', ar: 'التخمير المعوي الخلفي' },
        hook: {
          en: 'Unlike a cow, where does a horse ferment fibrous hay?',
          fr: 'Contrairement à la vache, où le cheval fermente-t-il le foin ?',
          ar: 'بخلاف البقرة، أين يخمّر الحصان الألياف النباتية؟',
        },
        narrative: {
          en: 'Horses are hindgut fermenters: a voluminous comma-shaped cecum and folded large colon digest cellulose after the small stomach.',
          fr: 'Le cheval possède un cæcum volumineux et un grand côlon qui fermentent la cellulose après l’estomac.',
          ar: 'يمتلك الحصان أعوراً ضخماً وقولوناً كبيراً يخمران الألياف بعد المعدة الصغيرة.',
        },
        observationPrompt: {
          en: 'Inspect the right abdominal flank to see the large cecum.',
          fr: 'Observez le flanc droit pour repérer le volumineux cæcum.',
          ar: 'افحص الجانب الأيمن للبطن لرؤية الأعور الضخم.',
        },
      },
      {
        id: 'h-j-hooves',
        structureId: 'horse-skin-hooves',
        system: 'skin',
        title: { en: 'Keratin Shock Absorbers', fr: 'Amortisseurs en kératine', ar: 'ممتصات الصدمات القرنية' },
        hook: {
          en: 'What shields the delicate distal phalanx from high-speed impact?',
          fr: 'Qu’est-ce qui protège la phalange distale lors des impacts rapides ?',
          ar: 'ما الذي يحمي السلامية البعيدة الحساسة عند الارتطام السريع بالأرض؟',
        },
        narrative: {
          en: 'Each hoof capsule encases the distal phalanx in resilient keratin, dissipating force and providing traction on varied terrain.',
          fr: 'Le sabot en kératine résistante enveloppe la phalange distale et absorbe les chocs.',
          ar: 'يغلف الحافر القرني المتين السلامية البعيدة مبدداً الصدمات ومانحاً الثبات على التضاريس.',
        },
        observationPrompt: {
          en: 'Inspect the four hoof capsules at ground contact.',
          fr: 'Observez les quatre sabots au niveau de l’appui au sol.',
          ar: 'افحص الحوافر الأربعة عند موضع ملامسة الأرض.',
        },
      },
    ],
  },
  {
    id: 'dog-runner-architecture',
    speciesId: 'dog',
    recommendedLevel: 'beginner',
    estimatedMinutes: 4,
    title: {
      en: 'Endurance of the Canine',
      fr: 'L’endurance du chien',
      ar: 'قدرة التحمل لدى الكلب',
    },
    subtitle: {
      en: 'Explore how skeletal frame, deep chest, and muscular drive adapt the dog for sustained trotting.',
      fr: 'Explorez comment le squelette, le thorax profond et les muscles adaptent le chien au trot endurant.',
      ar: 'استكشف كيف يكيّف الهيكل والصدر العميق والعضلات الكلب للجري المستمر.',
    },
    objective: {
      en: 'Connect thoracic protection, hindlimb propulsion, and cardiac output in a cursorial mammal.',
      fr: 'Relier protection thoracique, propulsion postérieure et débit cardiaque.',
      ar: 'ربط الحماية الصدرية ودفع الطرف الخلفي والقدرة القلبية.',
    },
    conclusion: {
      en: 'The dog pairs a flexible vertebral axis with a deep protective ribcage and elastic hindlimb drive.',
      fr: 'Le chien associe une colonne souple, une cage thoracique profonde et une propulsion postérieure efficace.',
      ar: 'يجمع الكلب بين عمود فقري مرن وقفص صدري عميق ودفع خلفي فعّال.',
    },
    steps: [
      {
        id: 'd-j-ribs',
        structureId: 'dog-skel-ribs',
        system: 'skeleton',
        title: { en: 'The Deep Ribcage', fr: 'La cage thoracique profonde', ar: 'القفص الصدري العميق' },
        hook: {
          en: 'How do ribs protect vital organs without locking breathing?',
          fr: 'Comment les côtes protègent-elles les organes tout en permettant de respirer ?',
          ar: 'كيف تحمي الأضلاع الأعضاء الحيوية دون منع التنفس؟',
        },
        narrative: {
          en: 'Thirteen pairs of curved ribs shield the heart and lungs while pivoting to expand thoracic volume during exercise.',
          fr: 'Treize paires de côtes courbes protègent le cœur et les poumons tout en s’ouvrant à l’inspiration.',
          ar: 'تحمي ثلاثة عشر زوجاً من الأضلاع القلب والرئتين وتتحرك لتوسيع الصدر عند الجهد.',
        },
        observationPrompt: {
          en: 'Observe the arch of the ribcage from a 3/4 lateral angle.',
          fr: 'Observez la courbure des côtes en vue latérale trois-quarts.',
          ar: 'لاحظ تقوس القفص الصدري من زاوية جانبية ثلاثة أرباع.',
        },
      },
      {
        id: 'd-j-quads',
        structureId: 'dog-musc-quadriceps-femoris',
        system: 'muscles',
        title: { en: 'Power From the Hindlimb', fr: 'La puissance des postérieurs', ar: 'قوة الطرف الخلفي' },
        hook: {
          en: 'Which thigh muscle group drives knee extension on every stride?',
          fr: 'Quel groupe musculaire étend le genou à chaque foulée ?',
          ar: 'أي مجموعة عضلية تبسط الركبة في كل خطوة؟',
        },
        narrative: {
          en: 'The quadriceps femoris provides strong extension across the stifle joint to propel the body forward.',
          fr: 'Le quadriceps fémoral assure une puissante extension du genou pour propulser l’animal.',
          ar: 'توفر عضلة الفخذ الرباعية بسطاً قوياً للركبة لدفع الجسم نحو الأمام.',
        },
        observationPrompt: {
          en: 'Inspect the anterior thigh muscle mass over the femur.',
          fr: 'Observez la masse musculaire antérieure de la cuisse.',
          ar: 'افحص الكتلة العضلية الأمامية للفخذ فوق عظم الفخذ.',
        },
      },
      {
        id: 'd-j-heart',
        structureId: 'dog-org-heart',
        system: 'organs',
        title: { en: 'Continuous Circulation', fr: 'Circulation continue', ar: 'دوران مستمر' },
        hook: {
          en: 'How does the heart sit inside the narrow canine thorax?',
          fr: 'Comment le cœur est-il logé dans le thorax du chien ?',
          ar: 'كيف يستقر القلب داخل الصدر الضيق للكلب؟',
        },
        narrative: {
          en: 'Tucked obliquely between the lungs, the four-chambered heart pumps oxygenated blood efficiently across high-endurance tissues.',
          fr: 'Logé obliquement entre les poumons, le cœur à quatre cavités irrigue l’organisme durant l’effort.',
          ar: 'يقع القلب رباعي الحجرات مائلاً بين الرئتين ليضخ الدم بكفاءة أثناء الجري.',
        },
        observationPrompt: {
          en: 'Ghost the skeleton and view the heart from the left thorax.',
          fr: 'Rendez le squelette translucide et observez le cœur à gauche.',
          ar: 'اجعل الهيكل شفافاً وشاهد القلب من يسار الصدر.',
        },
      },
    ],
  },
  {
    id: 'cat-predator-precision',
    speciesId: 'cat',
    recommendedLevel: 'beginner',
    estimatedMinutes: 4,
    title: {
      en: 'Precision of the Feline',
      fr: 'La précision du félin',
      ar: 'دقة السنوريات',
    },
    subtitle: {
      en: 'Uncover how a floating clavicle and agile musculature enable stealth and leaping.',
      fr: 'Découvrez comment la clavicule flottante et une musculature souple permettent agilité et bond.',
      ar: 'اكتشف كيف تتيح الترقوة العائمة والعضلات المرنة الرشاقة والقفز الدقيق.',
    },
    objective: {
      en: 'Recognize key feline specializations in shoulder mobility, thigh acceleration, and visceral layout.',
      fr: 'Identifier les spécialisations félines de l’épaule, de la cuisse et des viscères.',
      ar: 'التعرف على التخصصات السنورية في حركة الكتف وتسارع الفخذ وترتيب الأحشاء.',
    },
    conclusion: {
      en: 'Minimal skeletal restriction at the shoulder pairs with explosive hindlimb power to define feline agility.',
      fr: 'Une épaule très libre et des postérieurs explosifs définissent l’agilité féline.',
      ar: 'يمنح الكتف الحر مع الدفع الخلفي القوي القط رشاقته الاستثنائية.',
    },
    steps: [
      {
        id: 'c-j-clavicle',
        structureId: 'cat-skel-clavicle',
        system: 'skeleton',
        title: { en: 'The Floating Clavicle', fr: 'La clavicule flottante', ar: 'الترقوة العائمة' },
        hook: {
          en: 'How can a cat squeeze through openings barely wider than its head?',
          fr: 'Comment le chat passe-t-il dans un espace à peine plus large que sa tête ?',
          ar: 'كيف يعبر القط من فتحات تكاد تتسع لرأسه فقط؟',
        },
        narrative: {
          en: 'Unlike humans, the cat’s reduced clavicle floats in muscle rather than rigidly locking the shoulder to the sternum.',
          fr: 'Réduite et libre dans le muscle, la clavicule du chat libère largement la ceinture scapulaire.',
          ar: 'تبقى الترقوة المختزلة لدى القط حرة في العضلات مما يمنح الكتف حرية حركة واسعة.',
        },
        observationPrompt: {
          en: 'Look anteriorly near the shoulder girdle to spot this tiny bone.',
          fr: 'Regardez la face avant près de l’épaule pour repérer ce petit os.',
          ar: 'انظر من الأمام قرب الكتف لتحديد هذه العظمة الصغيرة.',
        },
      },
      {
        id: 'c-j-caudo',
        structureId: 'cat-musc-caudofemoralis',
        system: 'muscles',
        title: { en: 'Leaping Accelerator', fr: 'Accélérateur du bond', ar: 'مسرّع القفز' },
        hook: {
          en: 'Which specialized hindlimb muscle helps cats burst upward instantly?',
          fr: 'Quel muscle spécialisé aide le chat à bondir instantanément ?',
          ar: 'أي عضلة متخصصة تساعد القط على الانطلاق والقفز الفوري؟',
        },
        narrative: {
          en: 'The caudofemoralis links the tail base region to the femur, assisting rapid hip extension during agile leaps.',
          fr: 'Le muscle caudofémoral relie la base de la queue au fémur pour accélérer l’extension de la hanche.',
          ar: 'تربط العضلة الذنبية الفخذية قاعدة الذيل بالفخذ لتسريع بسط الورك عند القفز.',
        },
        observationPrompt: {
          en: 'Inspect the lateral hip region between tail base and thigh.',
          fr: 'Observez la hanche latérale entre la base caudale et la cuisse.',
          ar: 'افحص جانب الورك بين قاعدة الذيل والفخذ.',
        },
      },
      {
        id: 'c-j-heart',
        structureId: 'cat-org-heart',
        system: 'organs',
        title: { en: 'Compact Cardiac Core', fr: 'Cœur compact', ar: 'مركز قلبي مدمج' },
        hook: {
          en: 'How does the feline heart fuel sudden bursts of energy?',
          fr: 'Comment le cœur félin alimente-t-il les accélérations brusques ?',
          ar: 'كيف يغذي قلب القط الدفعات المفاجئة من الطاقة؟',
        },
        narrative: {
          en: 'Positioned centrally in the narrow chest, the heart drives rapid oxygen delivery to fast-twitch limb muscles.',
          fr: 'Placé dans la cage thoracique fine, le cœur assure une irrigation rapide des muscles actifs.',
          ar: 'يدفع القلب داخل الصدر الضيق الدم المؤكسج بسرعة نحو العضلات النشطة.',
        },
        observationPrompt: {
          en: 'Rotate to a left lateral view to examine the heart placement.',
          fr: 'Tournez en vue latérale gauche pour observer la position du cœur.',
          ar: 'أدر النموذج للجانب الأيسر لمعاينة موقع القلب.',
        },
      },
    ],
  },
  {
    id: 'salmon-aquatic-propulsion',
    speciesId: 'salmon',
    recommendedLevel: 'beginner',
    estimatedMinutes: 4,
    title: {
      en: 'Architecture of Swimming',
      fr: 'L’architecture de la nage',
      ar: 'هندسة السباحة',
    },
    subtitle: {
      en: 'Follow how undulating spine, W-shaped myomeres, gills, and swim bladder master life underwater.',
      fr: 'Découvrez comment la colonne ondulante, les myomères, branchies et vessie natatoire dominent l’eau.',
      ar: 'شاهد كيف تتحكم الفقرات المتموجة والعضلات والمخاطيم الغلصمية ومثانة العوم بالحياة المائية.',
    },
    objective: {
      en: 'Understand propulsion, aqueous respiration, and neutral buoyancy in a bony fish.',
      fr: 'Comprendre la propulsion, la respiration branchiale et la flottabilité neutre.',
      ar: 'فهم الدفع المائي والتنفس الخيشومي والطفو المتوازن لدى الأسماك العظمية.',
    },
    conclusion: {
      en: 'Every major system in the salmon minimizes drag while extracting oxygen efficiently from water.',
      fr: 'Chaque système du saumon réduit la traînée tout en extrayant l’oxygène de l’eau.',
      ar: 'يعمل كل جهاز في السلمون على تقليل المقاومة واستخلاص الأكسجين من الماء بكفاءة.',
    },
    steps: [
      {
        id: 's-j-spine',
        structureId: 'fish-skel-spine-trunk',
        system: 'skeleton',
        title: { en: 'Flexible Undulating Axis', fr: 'Axe flexible ondulant', ar: 'محور مرن متموج' },
        hook: {
          en: 'Why does a fish’s spine bend laterally so cleanly during swimming?',
          fr: 'Pourquoi la colonne du poisson ondule-t-elle si aisément latéralement ?',
          ar: 'لماذا ينحني عمود السمكة جانبياً بهذه المرونة أثناء السباحة؟',
        },
        narrative: {
          en: 'Trunk vertebrae anchor protective ribs while acting as an elastic spring translating muscular waves toward the tail fin.',
          fr: 'Les vertèbres du tronc transmettent les ondes musculaires jusqu’à la nageoire caudale.',
          ar: 'تثبت فقرات الجذع الأضلاع وتنقل الموجات العضلية نحو الزعنفة الذيلية.',
        },
        observationPrompt: {
          en: 'Examine the segmented rhythm along the vertebral column.',
          fr: 'Observez la répétition segmentaire le long de la colonne.',
          ar: 'لاحظ الترتيب القطعي على طول العمود الفقري.',
        },
      },
      {
        id: 's-j-gills',
        structureId: 'fish-org-gills',
        system: 'organs',
        title: { en: 'Breathing Water', fr: 'Respirer dans l’eau', ar: 'التنفس في الماء' },
        hook: {
          en: 'How can salmon extract enough oxygen when water holds far less O₂ than air?',
          fr: 'Comment le saumon extrait-il l’oxygène d’un milieu pauvre en O₂ ?',
          ar: 'كيف يستخلص السلمون ما يكفي من الأكسجين رغم قلته في الماء؟',
        },
        narrative: {
          en: 'Thin vascularized gill filaments use counter-current flow to pull dissolved oxygen efficiently from passing water.',
          fr: 'Les filaments branchiaux exploitent un échange à contre-courant ultra-efficace.',
          ar: 'تستخدم خيوط الخياشيم الرقيقة تبادلاً عكسي الاتجاه لاستخلاص الأكسجين المذاب بكفاءة.',
        },
        observationPrompt: {
          en: 'Look just behind the cranial region where the gill arches sit.',
          fr: 'Regardez juste derrière la tête à l’emplacement des arcs branchiaux.',
          ar: 'انظر خلف الرأس مباشرة عند موقع الأقواس الخيشومية.',
        },
      },
      {
        id: 's-j-bladder',
        structureId: 'fish-org-swim-bladder',
        system: 'organs',
        title: { en: 'Effortless Neutral Buoyancy', fr: 'Flottabilité neutre', ar: 'الطفو المتوازن دون جهد' },
        hook: {
          en: 'Why doesn’t a salmon sink the moment it stops flapping its fins?',
          fr: 'Pourquoi le saumon ne coule-t-il pas dès qu’il s’arrête de nager ?',
          ar: 'لماذا لا يغوص السلمون فوراً عندما يتوقف عن تحريك زعانفه؟',
        },
        narrative: {
          en: 'The gas-filled swim bladder fine-tunes body density so the fish hovers effortlessly at its target depth.',
          fr: 'La vessie natatoire ajuste la densité du corps pour maintenir la profondeur souhaitée.',
          ar: 'تضبط مثانة العوم المملوءة بالغاز كثافة الجسم ليطفو السلمون عند العمق المناسب دون جهد.',
        },
        observationPrompt: {
          en: 'Locate the elongated gas sac nestled beneath the spine.',
          fr: 'Repérez ce sac allongé logé directement sous la colonne vertébrale.',
          ar: 'حدد موقع الكيس الطويل المستقر أسفل العمود الفقري مباشرة.',
        },
      },
    ],
  },
  {
    id: 'frog-dual-life',
    speciesId: 'frog',
    recommendedLevel: 'beginner',
    estimatedMinutes: 4,
    title: {
      en: 'Between Water and Land',
      fr: 'Entre l’eau et la terre',
      ar: 'بين الماء واليابسة',
    },
    subtitle: {
      en: 'Discover how the common frog’s urostyle, powerful legs, lungs, and webbed feet bridge two worlds.',
      fr: 'Découvrez comment l’urostyle, les pattes puissantes et les pieds palmés unissent deux milieux.',
      ar: 'اكتشف كيف يربط العصعص والأرجل القوية والرئتان والأقدام المكففة الضفدع بعالمين مختلفين.',
    },
    objective: {
      en: 'Identify amphibious adaptations in jumping mechanics, respiration, and locomotion.',
      fr: 'Identifier les adaptations amphibies du saut, de la respiration et de la locomotion.',
      ar: 'التعرف على التكيفات البرمائية في القفز والتنفس والحركة.',
    },
    conclusion: {
      en: 'A fused pelvic shock absorber, elastic calves, and dual cutaneous–pulmonary breathing equip the frog for both pond and meadow.',
      fr: 'Un bassin renforcé, des mollets puissants et une respiration double adaptent la grenouille à la mare et au sol.',
      ar: 'يجمع الضفدع بين دعامة حوضية ملتحمة وعضلات ساق قوية وتنفس رئوي جلدي مزدوج للحياة في الماء واليابسة.',
    },
    steps: [
      {
        id: 'f-j-urostyle',
        structureId: 'frog-skel-urostyle',
        system: 'skeleton',
        title: { en: 'The Launching Rod', fr: 'La tige de propulsion', ar: 'قضيب الانطلاق' },
        hook: {
          en: 'What reinforces a frog’s lower back against the massive force of a leap?',
          fr: 'Qu’est-ce qui rigidifie le bas du dos lors de la poussée du saut ?',
          ar: 'ما الذي يقوّي أسفل ظهر الضفدع لمقاومة قوة القفزة الهائلة؟',
        },
        narrative: {
          en: 'The urostyle fuses ancestral tail vertebrae into a rigid midline rod transmitting explosive thrust from hindlegs into the trunk.',
          fr: 'L’urostyle fusionne les vertèbres caudales en une tige rigide transmettant la poussée du saut.',
          ar: 'يلتحم العصعص على شكل قضيب صلب ينقل دفع الأرجل الخلفية إلى الجذع دون فقدان الطاقة.',
        },
        observationPrompt: {
          en: 'Inspect the dorsal midline between the long iliac shafts.',
          fr: 'Observez l’axe médian dorsal entre les longs ilions.',
          ar: 'افحص المحور الظهري الأوسط بين عظمي الحرقفة الطويلين.',
        },
      },
      {
        id: 'f-j-calf',
        structureId: 'frog-musc-gastrocnemius',
        system: 'muscles',
        title: { en: 'Catapult Calf Muscle', fr: 'Le muscle catapulte', ar: 'عضلة القفز الدافعة' },
        hook: {
          en: 'Where does the rapid extension of the ankle originate during a jump?',
          fr: 'D’où vient l’extension rapide de la cheville lors du saut ?',
          ar: 'من أين ينبع البسط السريع للكاحل أثناء القفز؟',
        },
        narrative: {
          en: 'The prominent gastrocnemius powers forceful plantar extension across the elongated hindfoot.',
          fr: 'Le gastrocnémien produit une extension puissante sur le long pied postérieur.',
          ar: 'تولد عضلة الساق البارزة بسطاً قوياً عبر القدم الخلفية الطويلة.',
        },
        observationPrompt: {
          en: 'View the hindlimb from the side to notice its muscular bulk.',
          fr: 'Observez la patte postérieure de profil pour voir son volume musculaire.',
          ar: 'شاهد الطرف الخلفي جانبياً لملاحظة حجمه العضلي.',
        },
      },
      {
        id: 'f-j-feet',
        structureId: 'frog-skin-webbed-feet',
        system: 'skin',
        title: { en: 'Built-In Paddles', fr: 'Des palmes intégrées', ar: 'مجاديف طبيعية' },
        hook: {
          en: 'How does the frog transition seamlessly from jumping on grass to swimming?',
          fr: 'Comment la grenouille passe-t-elle sans effort du saut à la nage ?',
          ar: 'كيف ينتقل الضفدع بسلاسة من القفز على اليابسة إلى السباحة في الماء؟',
        },
        narrative: {
          en: 'Interdigital webbing expands surface area dramatically underwater, pushing efficiently on every stroke.',
          fr: 'La palmure interdigitale augmente fortement la surface d’appui dans l’eau.',
          ar: 'يزيد الغشاء بين الأصابع مساحة الدفع في الماء بفاعلية عالية مع كل ضربة.',
        },
        observationPrompt: {
          en: 'Inspect the hindfeet with the skin layer visible.',
          fr: 'Inspectez les pattes postérieures avec la couche cutanée visible.',
          ar: 'افحص الأقدام الخلفية مع إظهار طبقة الجلد.',
        },
      },
    ],
  },
];

export function getJourneysForSpecies(speciesId: string): GuidedJourney[] {
  return GUIDED_JOURNEYS.filter((j) => j.speciesId === speciesId);
}

export function getJourneyById(id: string): GuidedJourney | undefined {
  return GUIDED_JOURNEYS.find((j) => j.id === id);
}

/**
 * Deterministic daily discovery selector (educational curiosity, never manipulative urgency).
 */
export function getDailyDiscovery(): { journey: GuidedJourney; step: JourneyStep } {
  const now = new Date();
  const daySeed = Math.floor(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86_400_000,
  );
  const allSteps: { journey: GuidedJourney; step: JourneyStep }[] = [];
  for (const journey of GUIDED_JOURNEYS) {
    for (const step of journey.steps) {
      allSteps.push({ journey, step });
    }
  }
  return allSteps[Math.abs(daySeed) % allSteps.length];
}
