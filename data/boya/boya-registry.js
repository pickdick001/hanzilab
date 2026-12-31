// Boya Chinese Textbooks Registry (Modular lesson loader for HanziLab)
// Loaded before elem1-*.js and ls1-*.js modules. Works offline & on GitHub Pages.
(function () {
  const BOOKS = {
    elem1: {
      id: 'elem1',
      shortTitle: 'Elementary I',
      title: 'Boya Chinese Elementary I (3rd Edition)',
      zhTitle: '博雅汉语 · 初级起步篇 I（第3版）',
      subtitle: 'Основной курс: 30 уроков — от знакомства до свободных бытовых историй',
      badge: 'Основной курс · 30 уроков',
      badgeCls: 'bg-red-50 text-[#C83E37] border-[#C83E37]/25',
      accent: '#C83E37',
      expectedLessons: 30,
      mode: 'story',
      lessons: []
    },
    ls1: {
      id: 'ls1',
      shortTitle: 'Listening & Speaking I',
      title: 'Boya Chinese: Listening and Speaking I',
      zhTitle: '博雅汉语听说 · 初级起步篇 I',
      subtitle: 'Аудирование и говорение: 25 уроков — живые диалоги, тоны и тренировка на слух',
      badge: 'На слух и речь · 25 уроков',
      badgeCls: 'bg-emerald-50 text-[#1F7A5C] border-[#1F7A5C]/25',
      accent: '#1F7A5C',
      expectedLessons: 25,
      mode: 'listening',
      lessons: []
    }
  };

  window.BOYA_BOOKS = BOOKS;

  window.registerBoyaLessons = function (bookId, lessonList) {
    const book = BOOKS[bookId];
    if (!book || !Array.isArray(lessonList)) return;
    const byNum = new Map(book.lessons.map(l => [l.num, l]));
    lessonList.forEach(lesson => {
      if (lesson && typeof lesson.num === 'number') {
        byNum.set(lesson.num, lesson);
      }
    });
    book.lessons = Array.from(byNum.values()).sort((a, b) => a.num - b.num);
  };
})();
