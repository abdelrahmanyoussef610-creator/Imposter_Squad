/* content.js - phase 4 preview: more words inside the existing categories only.
   Keeps the category list exactly as the live game has it (Mix, Jobs, Animals, Places, Countries)
   and drops the food category, so the category screen shows five tiles and nothing else.
   Data only: it extends the objects the game already reads. */
(function () {
  'use strict';

  var WORDS_ADD = {
    'وظائف': ['طبيب', 'مهندس', 'مدرس', 'طيار', 'موسيقي', 'محامي', 'شرطي', 'طباخ', 'صيدلي', 'نجار', 'سواق', 'ممرض', 'صحفي', 'مصور', 'حلاق', 'مهندس معماري'],
    'حيوانات': ['أسد', 'فيل', 'قطة', 'كلب', 'نمر', 'زرافة', 'حصان', 'دلفين', 'تمساح', 'بومة', 'غوريلا', 'بطريق', 'ثعبان', 'خفاش', 'جمل', 'ذئب'],
    'أماكن': ['كافيه', 'فندق', 'مول', 'سوبر ماركت', 'مطار', 'مستشفى', 'شاطئ', 'مدرسة', 'ملعب', 'متحف', 'مكتبة', 'محطة قطار', 'حديقة حيوان', 'برج', 'صحراء', 'جزيرة'],
    'دول': ['مصر', 'السعودية', 'سوريا', 'إيطاليا', 'فرنسا', 'إسبانيا', 'الصين', 'الهند', 'أمريكا', 'اليابان', 'البرازيل', 'تركيا', 'المغرب', 'كندا', 'ألمانيا', 'الأرجنتين']
  };

  // categories that are not in the kept set are removed from the game's list
  var DROP = ['أكل'];

  try {
    if (typeof WORDS === 'object' && WORDS) {
      DROP.forEach(function (c) { try { delete WORDS[c]; } catch (e) {} });
      for (var k in WORDS_ADD) WORDS[k] = WORDS_ADD[k];
    }
  } catch (e) {}
})();
