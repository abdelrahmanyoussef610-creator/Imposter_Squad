/* content.js - phase 4 preview: more words inside the game's original categories only.
   Keeps the category list exactly as the live game has it (Mix, Jobs, Animals, Places, Countries, Food)
   so the category screen shows the original six tiles and nothing else.
   Data only: it extends the objects the game already reads. */
(function () {
  'use strict';

  var WORDS_ADD = {
    'أكل': ['كشري', 'بيتزا', 'سوشي', 'نودلز', 'برجر', 'شاورما', 'ملوخية', 'باستا', 'كبسة', 'فطير', 'حمص', 'فلافل', 'سمك مشوي', 'آيس كريم', 'كنافة', 'بطاطس مقلية'],
    'وظائف': ['طبيب', 'مهندس', 'مدرس', 'طيار', 'موسيقي', 'محامي', 'شرطي', 'طباخ', 'صيدلي', 'نجار', 'سواق', 'ممرض', 'صحفي', 'مصور', 'حلاق', 'مهندس معماري'],
    'حيوانات': ['أسد', 'فيل', 'قطة', 'كلب', 'نمر', 'زرافة', 'حصان', 'دلفين', 'تمساح', 'بومة', 'غوريلا', 'بطريق', 'ثعبان', 'خفاش', 'جمل', 'ذئب'],
    'أماكن': ['كافيه', 'فندق', 'مول', 'سوبر ماركت', 'مطار', 'مستشفى', 'شاطئ', 'مدرسة', 'ملعب', 'متحف', 'مكتبة', 'محطة قطار', 'حديقة حيوان', 'برج', 'صحراء', 'جزيرة'],
    'دول': ['مصر', 'السعودية', 'سوريا', 'إيطاليا', 'فرنسا', 'إسبانيا', 'الصين', 'الهند', 'أمريكا', 'اليابان', 'البرازيل', 'تركيا', 'المغرب', 'كندا', 'ألمانيا', 'الأرجنتين']
  };

  try {
    if (typeof WORDS === 'object' && WORDS) {
      for (var k in WORDS_ADD) WORDS[k] = WORDS_ADD[k];
    }
  } catch (e) {}
})();
