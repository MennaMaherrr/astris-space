import type { Locale } from '../context/languageContext';
import type { WaypointId } from '../types/cosmos';

export interface LocalizedWaypointCopy {
  code: string;
  name: string;
  shortName: string;
  classification: string;
  headline: string;
  narrative: string;
  facts: { label: string; value: string }[];
}

export interface Translations {
  brandTag: string;
  boot: {
    apertureLabel: string;
    stages: [string, string, string];
    skip: string;
  };
  hero: {
    headlineLine1: string;
    headlineLine2: string;
    lead: string;
    primaryCta: string;
    secondaryCta: string;
    plateRight: string;
    scrollHint: string;
  };
  hud: {
    distanceUnit: string;
    audioOn: string;
    audioOff: string;
    autoPilot: string;
    pause: string;
    physicsLab: string;
    cinemaOn: string;
    cinemaOff: string;
    meteors: string;
    timeSuffix: string;
    sandboxTitle: string;
    timeSpeedLabel: string;
    launchMeteors: string;
    radarTitle: string;
    orbitBannerPrefix: string;
    orbitHint: string;
    exitOrbit: string;
    orbitAction: string;
    physicsAction: string;
    launchLabAction: string;
    restartAction: string;
  };
  inspector: {
    eyebrow: string;
    title: string;
    closeAria: string;
    temperature: string;
    escapeVelocity: string;
    surfaceGravity: string;
    radius: string;
    weightTitle: string;
    weightLabel: string;
    weightError: string;
    apparentWeight: string;
    gravityMult: string;
    dilationTitle: string;
    dilationDesc: string;
    orbitHoursLabel: string;
    orbitRadiusLabel: string;
    extremeEdge: string;
    safeEdge: string;
    earthElapsed: string;
    dilationFactor: string;
    hoursUnit: string;
    flyTo: string;
    lyUnit: string;
    kmsUnit: string;
  };
  waypoints: Record<WaypointId, LocalizedWaypointCopy>;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  en: {
    brandTag: 'Astris Deep Space Observatory',
    boot: {
      apertureLabel: 'Optical Aperture · J2000.0',
      stages: ['Aligning primary mirror', 'Indexing four celestial sectors', 'Opening shutter'],
      skip: 'Skip',
    },
    hero: {
      headlineLine1: 'Beyond the quiet',
      headlineLine2: 'horizon of light.',
      lead: 'Pilot an interactive WebGL observatory across four procedural worlds — from boiling stellar fire to a relativistic event horizon.',
      primaryCta: 'Begin voyage',
      secondaryCta: 'Auto-pilot tour',
      plateRight: 'Epoch J2000.0 · 6,500 Spectral Stars · 4 GLSL Worlds',
      scrollHint: 'Scroll to descend',
    },
    hud: {
      distanceUnit: 'LY',
      audioOn: 'Sound On',
      audioOff: 'Sound',
      autoPilot: 'Auto-Pilot',
      pause: 'Pause',
      physicsLab: 'Physics Lab',
      cinemaOn: 'Show HUD',
      cinemaOff: 'Cinema Mode',
      meteors: 'Meteors',
      timeSuffix: 'Time',
      sandboxTitle: 'Universe Controls',
      timeSpeedLabel: 'Cosmic time flow',
      launchMeteors: 'Trigger meteor shower',
      radarTitle: 'Radar',
      orbitBannerPrefix: '360° Inspect',
      orbitHint: 'Drag to orbit · Scroll to zoom',
      exitOrbit: 'Exit orbit',
      orbitAction: 'Orbit 360°',
      physicsAction: 'Physics',
      launchLabAction: 'Open Physics Lab',
      restartAction: 'Return to origin',
    },
    inspector: {
      eyebrow: 'Astris Telemetry',
      title: 'Astrophysics Lab',
      closeAria: 'Close Physics Lab',
      temperature: 'Temperature',
      escapeVelocity: 'Escape Velocity',
      surfaceGravity: 'Surface Gravity',
      radius: 'Radius',
      weightTitle: 'Gravity Weight Simulator',
      weightLabel: 'Your Earth mass (kg)',
      weightError: 'Enter a valid mass between 1 and 10,000 kg.',
      apparentWeight: 'Apparent weight on',
      gravityMult: 'Gravity multiplier',
      dilationTitle: 'Gargantua-04 Time Dilation',
      dilationDesc: 'Schwarzschild metric: see how fast Earth ages while orbiting near the Event Horizon.',
      orbitHoursLabel: 'Time spent in orbit (hours)',
      orbitRadiusLabel: 'Orbit radius',
      extremeEdge: '1.02 Rs (Extreme)',
      safeEdge: '5.00 Rs (Safe)',
      earthElapsed: 'Elapsed time on Earth',
      dilationFactor: 'Relativistic dilation factor',
      hoursUnit: 'hrs',
      flyTo: 'Fly camera to',
      lyUnit: 'LY',
      kmsUnit: 'km/s',
    },
    waypoints: {
      arrival: {
        code: '00 · Origin',
        name: 'ASTRIS',
        shortName: 'Origin',
        classification: 'Deep Space Optical Observatory',
        headline: 'Beyond the quiet horizon of light.',
        narrative:
          'Pilot an interactive WebGL observatory across four procedural worlds — from boiling stellar fire to a relativistic event horizon.',
        facts: [
          { label: 'Stars', value: '6,500 spectral' },
          { label: 'Optics', value: 'HDR Bloom' },
          { label: 'Worlds', value: '4 GLSL bodies' },
        ],
      },
      solaris: {
        code: '01 · Star',
        name: 'SOLARIS-IX',
        shortName: 'Solaris',
        classification: 'K1V Main-Sequence Plasma Star',
        headline: 'Living magnetic fire.',
        narrative:
          'Convective plasma cells churn across a 5,780 K photosphere while coronal loops radiate golden light across forty-two light-years.',
        facts: [
          { label: 'Photosphere', value: '5,780 K' },
          { label: 'Gravity', value: '27.9 g' },
          { label: 'Luminosity', value: '1.14 L☉' },
        ],
      },
      aurelia: {
        code: '02 · Exoplanet',
        name: 'AURELIA',
        shortName: 'Aurelia',
        classification: 'Ringed Pelagic Super-Earth',
        headline: 'Sapphire oceans beneath crystalline rings.',
        narrative:
          'Wrapped in Rayleigh-scattered azure skies and multi-band icy rings, Aurelia orbits cleanly inside the temperate habitable zone.',
        facts: [
          { label: 'Habitability', value: '0.89 ESI' },
          { label: 'Gravity', value: '1.24 g' },
          { label: 'Ring Span', value: '148,000 km' },
        ],
      },
      nyx: {
        code: '03 · Volcanic',
        name: 'NYX-07',
        shortName: 'Nyx-07',
        classification: 'Tidally Locked Obsidian Magma World',
        headline: 'Molten fractures beneath an asteroid veil.',
        narrative:
          'Extreme tidal shear splits a dark basalt crust into incandescent lava canyons while 280 captured asteroids orbit through its crimson haze.',
        facts: [
          { label: 'Magma Temp', value: '1,420 K' },
          { label: 'Gravity', value: '1.86 g' },
          { label: 'Asteroids', value: '280 bodies' },
        ],
      },
      gargantua: {
        code: '04 · Singularity',
        name: 'GARGANTUA-04',
        shortName: 'Gargantua',
        classification: 'Spinning Kerr Supermassive Black Hole',
        headline: 'Where light bends back on itself.',
        narrative:
          'Superheated plasma spirals at relativistic speeds around an absolute event horizon, lensing starlight into luminous photon arches.',
        facts: [
          { label: 'Mass', value: '4.2×10⁶ M☉' },
          { label: 'Spin', value: 'a* = 0.998' },
          { label: '1.05 Rs', value: '1h = 4.58h' },
        ],
      },
      observatory: {
        code: '05 · Panorama',
        name: 'OBSERVATORY',
        shortName: 'Core',
        classification: 'Full-Sector Orbital Astrolabe',
        headline: 'Command the observatory.',
        narrative:
          'Simulate planetary gravity and black hole time dilation in the Physics Lab, trigger a meteor shower, or enter 360° orbit around any world.',
        facts: [
          { label: 'Worlds', value: '4 GLSL bodies' },
          { label: 'Audio', value: 'Web Audio Synth' },
          { label: 'Engine', value: 'React · TS · 3D' },
        ],
      },
    },
  },
  ar: {
    brandTag: 'مرصد أستريس للفضاء العميق',
    boot: {
      apertureLabel: 'فتحة المرصد البصري · J2000.0',
      stages: ['معايرة المرآة الرئيسية', 'فهرسة القطاعات السماوية الأربعة', 'فتح عدسة المرصد'],
      skip: 'تخطي',
    },
    hero: {
      headlineLine1: 'ما وراء الأفق',
      headlineLine2: 'الصامت للضوء.',
      lead: 'تحكّمي في مرصد فضائي ثلاثي الأبعاد عبر أربعة عوالم حية — من نجم بلازما متوهج حتى أفق حدث ثقب أسود نسبي.',
      primaryCta: 'ابدأ الرحلة',
      secondaryCta: 'طيران تلقائي',
      plateRight: 'الحقبة J2000.0 · 6,500 نجمة طيفية · 4 عوالم GLSL',
      scrollHint: 'مرّر للغوص في الفضاء',
    },
    hud: {
      distanceUnit: 'سنة ضوئية',
      audioOn: 'الصوت مفعل',
      audioOff: 'الصوت',
      autoPilot: 'طيران تلقائي',
      pause: 'إيقاف',
      physicsLab: 'مختبر الفيزياء',
      cinemaOn: 'إظهار الواجهة',
      cinemaOff: 'وضع السينما',
      meteors: 'شهب',
      timeSuffix: 'الزمن',
      sandboxTitle: 'التحكم في الكون',
      timeSpeedLabel: 'سرعة تدفق الزمن',
      launchMeteors: 'إطلاق وابل شهب',
      radarTitle: 'الرادار',
      orbitBannerPrefix: 'فحص 360°',
      orbitHint: 'اسحب للتدوير · مرّر للتقريب',
      exitOrbit: 'إنهاء المدار',
      orbitAction: 'تدوير 360°',
      physicsAction: 'الفيزياء',
      launchLabAction: 'فتح مختبر الفيزياء',
      restartAction: 'العودة للبداية',
    },
    inspector: {
      eyebrow: 'قياسات أستريس',
      title: 'مختبر الفيزياء الفلكية',
      closeAria: 'إغلاق مختبر الفيزياء',
      temperature: 'درجة الحرارة',
      escapeVelocity: 'سرعة الإفلات',
      surfaceGravity: 'جاذبية السطح',
      radius: 'نصف القطر',
      weightTitle: 'محاكي الوزن والجاذبية',
      weightLabel: 'وزنك على الأرض (كجم)',
      weightError: 'أدخل وزنًا صحيحًا بين 1 و 10,000 كجم.',
      apparentWeight: 'وزنك الظاهري على',
      gravityMult: 'معامل الجاذبية',
      dilationTitle: 'تمدد الزمن عند GARGANTUA-04',
      dilationDesc: 'معادلة شوارزشيلد الحقيقية: احسب كم يمر على الأرض أثناء دورانك قرب أفق الحدث.',
      orbitHoursLabel: 'المدة في المدار (بالساعات)',
      orbitRadiusLabel: 'نصف قطر المدار',
      extremeEdge: '1.02 Rs (أقصى تمدد)',
      safeEdge: '5.00 Rs (مدار آمن)',
      earthElapsed: 'الوقت المنقضي على الأرض',
      dilationFactor: 'معامل التمدد النسبي',
      hoursUnit: 'ساعة',
      flyTo: 'وجّه الكاميرا إلى',
      lyUnit: 'س.ض',
      kmsUnit: 'كم/ث',
    },
    waypoints: {
      arrival: {
        code: '00 · نقطة البداية',
        name: 'أستريس',
        shortName: 'البداية',
        classification: 'مرصد بصري للفضاء العميق',
        headline: 'ما وراء الأفق الصامت للضوء.',
        narrative:
          'تحكّمي في مرصد فضائي ثلاثي الأبعاد عبر أربعة عوالم حية — من نجم بلازما متوهج حتى أفق حدث ثقب أسود نسبي.',
        facts: [
          { label: 'النجوم', value: '6,500 نجمة' },
          { label: 'البصريات', value: 'وهج HDR' },
          { label: 'العوالم', value: '4 عوالم GLSL' },
        ],
      },
      solaris: {
        code: '01 · نجم',
        name: 'SOLARIS-IX',
        shortName: 'سولاريس',
        classification: 'نجم بلازما من النسق الرئيسي K1V',
        headline: 'نار مغناطيسية حيّة.',
        narrative:
          'تغلي خلايا البلازما الحرارية على سطح تبلغ حرارته 5,780 كلفن بينما تشعّ الهالة الذهبية عبر اثنتين وأربعين سنة ضوئية.',
        facts: [
          { label: 'حرارة السطح', value: '5,780 K' },
          { label: 'الجاذبية', value: '27.9 g' },
          { label: 'السطوع', value: '1.14 L☉' },
        ],
      },
      aurelia: {
        code: '02 · كوكب خارجي',
        name: 'AURELIA',
        shortName: 'أوريليا',
        classification: 'أرض فائقة محيطية بحلقات جليدية',
        headline: 'محيطات ياقوتية تحت حلقات بلورية.',
        narrative:
          'يدور أوريليا في المنطقة الصالحة للحياة متلفّعًا بغلاف جوي أزرق بتشتت رايلي وحلقات جليدية متعددة الطبقات وقمر تابع.',
        facts: [
          { label: 'مؤشر الحياة', value: '0.89 ESI' },
          { label: 'الجاذبية', value: '1.24 g' },
          { label: 'امتداد الحلقات', value: '148,000 كم' },
        ],
      },
      nyx: {
        code: '03 · بركاني',
        name: 'NYX-07',
        shortName: 'نيكس-07',
        classification: 'عالم صهارة بركاني مقيد مدّيًا',
        headline: 'شقوق منصهرة تحت وشاح من الكويكبات.',
        narrative:
          'تمزّق قوى المدّ العنيفة قشرة البازلت الداكنة إلى أنهار حمم متوهجة بينما يدور حوله 280 كويكبًا معدنيًا في هالة قرمزية.',
        facts: [
          { label: 'حرارة الصهارة', value: '1,420 K' },
          { label: 'الجاذبية', value: '1.86 g' },
          { label: 'الكويكبات', value: '280 جرم' },
        ],
      },
      gargantua: {
        code: '04 · ثقب أسود',
        name: 'GARGANTUA-04',
        shortName: 'غارغانتوا',
        classification: 'ثقب أسود فائق الكتلة دوّار (Kerr)',
        headline: 'حيث ينحني الضوء على نفسه.',
        narrative:
          'تلتفّ البلازما فائقة الحرارة بسرعات نسبية حول أفق حدث مطلق، فتكسر ضوء النجوم في أقواس فوتونية مضيئة فوقه وتحته.',
        facts: [
          { label: 'الكتلة', value: '4.2×10⁶ M☉' },
          { label: 'الدوران', value: 'a* = 0.998' },
          { label: 'عند 1.05 Rs', value: '1س = 4.58س' },
        ],
      },
      observatory: {
        code: '05 · بانوراما',
        name: 'قلب المرصد',
        shortName: 'المرصد',
        classification: 'أسطرلاب مداري كامل للقطاع',
        headline: 'قيادة المرصد الفضائي.',
        narrative:
          'جرّبي محاكي الجاذبية وتمدد الزمن عند الثقب الأسود في مختبر الفيزياء، أو أطلقي وابل شهب، أو ادخلي مدار 360° حول أي عالم.',
        facts: [
          { label: 'العوالم', value: '4 عوالم GLSL' },
          { label: 'الصوت', value: 'توليد Web Audio' },
          { label: 'التقنية', value: 'React · TS · 3D' },
        ],
      },
    },
  },
};
