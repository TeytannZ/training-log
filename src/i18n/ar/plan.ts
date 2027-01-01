// Words of the schedule, its editor, the exercise list, sharing and the account.
import type { Part } from '../../domain/bodyParts'
import type { Kind } from '../../domain/types'
import * as n from './numbers'

export const PLAN = {
  now: 'جدولك الآن', mine: 'جدولك الخاص',
  line: (name: string, days: number) => `${name}، ${n.days(days)} في الأسبوع.`,
  weekDone: 'أنهيت هذا الأسبوع', today: 'اليوم', trained: 'تمرّنت',
  none: 'لم تتمرّن', noneLine: 'لا مشكلة. لم تخسر شيئاً، والجدول يكمل من حيث توقفت.', log: 'بل تمرّنت، سجّله',
  rest: 'راحة', restLine: 'دع عضلاتك ترتاح اليوم.', expected: 'متوقّع. إن تغيّر يومك، تحرّك الجدول معك.', isToday: 'تمرينك اليوم',
  change: 'غيّر الجدول', share: 'شاركه', library: 'كل التمارين', edit: 'عدّل جدولك', editLine: 'أيامه وتمارينه ومجموعاته',
  blank: 'ابدأ جدولاً من الصفر', blankLine: 'أضف التمارين بنفسك', other: 'أو اختر جدولاً آخر',
  changed: 'غيّرنا جدولك. أوزانك محفوظة.',
  editor: {
    days: 'أيام الأسبوع', daysLine: 'اضغط على أي يوم لتغيّره.', what: (day: string) => `ماذا تلعب يوم ${day}؟`, last: 'الجدول يحتاج إلى يوم تمرين واحد على الأقل.',
    workouts: 'تمارين الأسبوع', addDay: 'أضف تمريناً جديداً للأسبوع', noDay: 'ليس له يوم بعد', about: (count: number, minutes: number) => `${n.exercises(count)}، ${n.times(minutes)} تقريباً`, empty: 'بدون تمارين',
    add: 'أضف تمريناً', name: 'اسم التمرين', rename: 'غيّر الاسم', removeDay: 'احذف هذا التمرين من جدولك', removed: (x: string) => `حذفنا ${x}.`,
    earlier: 'قدّمه', later: 'أخّره', remove: 'احذفه من هنا', look: 'شاهد التمرين', emptyWorkout: 'ما زال فارغاً. أضف أول تمرين.', moreRow: (x: string) => `${x}، خيارات`,
    muchWeek: (muscle: string, sets: number) => `${muscle}: ${n.sets(sets)} في الأسبوع`, muchOnce: (muscle: string, sets: number) => `${muscle}: ${n.sets(sets)} في تمرين واحد`,
    muchLine: 'هذا أكثر مما يفيدك.', muchTitle: 'لماذا هذا كثير؟',
    muchText: ['كل مجموعة تزيدها تفيدك أقل من التي قبلها، ويصبح تعبك أكبر.', 'ننبّهك بعد 10 مجموعات للعضلة في تمرين واحد، وبعد 20 في الأسبوع. العضلة التي تساعد فقط نحسب لها نصف مجموعة.', 'هذه حدود اخترناها لك من الدراسات، وليست قاعدة. جدولك يبقى كما تريد.'],
    noRest: 'لم تترك يوم راحة. ننصحك بيوم واحد على الأقل. هذه نصيحة شائعة، وليست قاعدة علمية.',
  },
}
const PARTS: Record<Part, string> = { chest: 'صدر', back: 'ظهر', shoulders: 'كتف', arms: 'ذراع', legs: 'أرجل', core: 'بطن' }
const KINDS: Record<Exclude<Kind, 'assisted'>, string> = { weight: 'بوزن', body: 'بدون وزن', timed: 'بالثواني' }
export const LIBRARY = {
  title: 'كل التمارين', choose: 'اختر تمريناً', search: 'ابحث بالعربي أو الإنجليزي', parts: PARTS, nothing: 'لا يوجد تمرين بهذا الاسم.',
  helper: 'ليس وحدك', learn: 'مع مدرب', missing: 'غير موجود في ناديك', already: 'موجود في تمرينك', mine: 'أضفته أنت',
  add: 'أضف تمريناً غير موجود هنا', edit: 'عدّل', signLine: 'اسمه المكتوب في النادي',
  learned: 'تعلّمته مع مدرب', learnedLine: 'نقترحه لك بعدها', instead: 'بدلاً منه',
  own: {
    title: 'تمرين جديد', editTitle: 'عدّل التمرين', name: 'ما اسمه؟', like: 'هل يشبه أحد هذه التمارين؟', likeLine: 'نأخذ منه الصورة والعضلات.', none: 'لا يشبه أي واحد', part: 'ماذا يمرّن؟', kind: 'كيف تلعبه؟', kinds: KINDS,
    remove: 'احذف هذا التمرين', removeAsk: 'هل تحذفه؟', removeLine: 'يخرج من جدولك. ما لعبته من قبل يبقى محفوظاً.', yes: 'نعم، احذفه', chosen: (x: string) => `يشبه: ${x}`,
  },
}
export const SHARE = {
  title: 'شارك جدولك', line: 'افتح كاميرا الهاتف الآخر، ووجّهها إلى هذا الرمز.', long: 'جدولك أطول مما يتسع له رمز، فأرسل الرابط.', without: 'يصل جدولك فقط. أوزانك وتمارينك السابقة لا تُرسل.', code: 'رمز جدولك', send: 'أرسل الرابط', copied: 'نسخنا الرابط. الصقه في أي محادثة.',
  message: 'هذا جدولي للتمرين:', empty: 'أضف تمارين إلى جدولك أولاً.',
  got: 'وصلك جدول', gotLine: 'هذه نسخة لك. تقدر أن تغيّر فيها ما تريد.', take: 'ابدأ بهذا الجدول', no: 'لا، شكراً', replaces: 'يحلّ محلّ جدولك الحالي. أوزانك محفوظة.',
  careful: 'فيه تمارين تحتاج إلى مدرب أو مساعد. تجد تنبيهاً أحمر عندها.', broken: 'الرابط غير كامل', brokenLine: 'اطلب من صاحبه أن يرسله مرة أخرى.', home: 'افتح التطبيق',
}
export const ACCOUNT = {
  language: 'اللغة', unit: 'وحدة الوزن', units: { kg: 'كيلو', lb: 'باوند' }, unitLine: 'أوزانك السابقة تبقى كما هي، ونكتبها بالوحدة التي تختارها.', digits: 'شكل الأرقام', twoLanguages: 'Language',
  open: 'الإعدادات', title: 'الإعدادات', gym: 'أجهزة ناديك', gymLine: 'أخبرنا بما ليس موجوداً، فنبدّله في جدولك', 
  training: 'تمرينك', trainingLine: (gym: boolean, phone: boolean) => `${gym ? 'الأجهزة و' : ''}الأيام والشرح${phone ? ' والتذكير' : ''}`,
  colours: { pine: 'صنوبر', mint: 'نعناع', coal: 'فحم', berry: 'توت', violet: 'بنفسج', coffee: 'قهوة' }, light: 'فاتح أو داكن؟',
  gymAsk: 'أطفئ كل جهاز غير موجود في ناديك.', gymMissing: (count: number) => `غير موجود: ${count}`,
  lesson: 'اقترح الشرح أول مرة', lessonLine: 'الشرح لا يفتح وحده أبداً', firstDay: 'أول يوم في الأسبوع', look: 'الألوان', looks: { auto: 'مثل الهاتف', light: 'فاتح', dark: 'داكن' },
  film: 'شاهد المقدمة', again: 'أعد الأسئلة الأولى', againLine: 'إن تغيّر مكان تمرينك أو أيامك', saved: 'تمارينك محفوظة على هذا الهاتف.',
}
