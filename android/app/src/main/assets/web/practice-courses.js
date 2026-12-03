(() => {
  Object.assign(translations, {
    'Soru konularını seç':'Choose question topics', 'Tümünü seç':'Select all',
    'Seçimi temizle':'Clear selection', 'Uygula':'Apply',
    'soru şablonu':'question templates', 'Lise konuları':'High school topics',
    'Üniversite konuları':'University topics',
    'Bir soru üretilebilmesi için birbiriyle uyumlu konular seç.':'Select compatible topics to generate a question.'
  });
  const courses = Object.create(null);
  const general = {id:'general', label:'Genel karma', ready:true};
  const english = {limits:'Limits', derivatives:'Derivatives', integrals:'Integrals', trigonometry:'Trigonometry'};
  for (const [program, bank] of Object.entries(PracticeBanks)) {
    const label = PracticeLabels[program];
    translations[label] = english[program];
    UniversityQuestions.programs.push({id:program, label});
    const catalog = bank.topics.map(topic => {
      // Topic IDs such as "graphs" and "trig" are shared by several banks.
      const id = `${program}:${topic.id}`;
      const label = topic.label;
      translations[label] = topic.en;
      return {id, label, ready:true, formulas:topic.formulas.map(f => [f.title, f.expression, f.note, f.latex])};
    });
    courses[program] = {bank, catalog, topics:[general, ...catalog], subtopicsFor:() => []};
  }

  const originalBank = UniversityQuestions.bankFor;
  const originalLabel = UniversityQuestions.topicLabel;
  const originalGenerate = UniversityQuestions.generate;
  UniversityQuestions.bankFor = program => courses[program] || originalBank(program);
  UniversityQuestions.topicLabel = id => courses[id?.split(':')[0]]?.catalog.find(topic => topic.id === id)?.label || originalLabel(id);
  UniversityQuestions.generate = (subject, seed, index, selection, count) => {
    const bank = courses[selection?.program]?.bank;
    if (!bank || subject !== 'Matematik') return originalGenerate(subject, seed, index, selection, count);
    const question = bank.generate(seed, index, selection.topics);
    SolutionSteps.sanitize(question);
    return {...question, subject, hint:question.solution.split('\n')[0]};
  };

  globalThis.PracticeCourses = {
    bankFor: program => courses[program]?.bank,
    normalize(selection) {
      const bank = courses[selection.program].bank;
      const topics = bank.normalize(selection.topics);
      return {program:selection.program, topic:'general', subtopic:'mixed', topics:bank.available(topics).length ? topics : bank.defaults.slice()};
    },
    topicId: question => `${question.program}:${question.topicId}`,
    renderSolution(node, question, settings) {
      if (courses[question.program] && settings.language === 'tr') {
        SolutionSteps.render(node, question, settings.questionWriting, settings.language);
      } else {
        QuestionMath.render(node, question.solution, settings.questionWriting, courses[question.program] ? question.solutionLatex : null);
      }
    }
  };
})();
