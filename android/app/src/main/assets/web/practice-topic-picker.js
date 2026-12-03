(() => {
  const dialog = $('practice-topic-dialog');
  const form = $('practice-topic-form');
  const list = $('practice-topic-list');
  const status = $('practice-topic-status');
  const apply = $('practice-topics-apply');
  const triggers = [$('practice-topics-home'), $('practice-topics-tool')];
  let draft = [];

  function update() {
    const count = PracticeCourses.bankFor(universitySelection.program).available(draft).length;
    status.textContent = count ? `${count} ${t('soru şablonu')}` : t('Bir soru üretilebilmesi için birbiriyle uyumlu konular seç.');
    apply.disabled = count === 0;
  }

  function render() {
    const bank = PracticeCourses.bankFor(universitySelection.program);
    list.replaceChildren();
    for (const group of bank.topicGroups) {
      if (!group.topics.length) continue;
      const section = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = t(group.level === 'high-school' ? 'Lise konuları' : 'Üniversite konuları');
      section.append(legend);
      for (const topic of group.topics) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.value = topic.id;
        input.checked = draft.includes(topic.id);
        label.append(input, t(topic.label));
        section.append(label);
      }
      list.append(section);
    }
    update();
  }

  for (const trigger of triggers) trigger.onclick = () => {
    settleDrawing();
    closePenPalette(false);
    closeEraserPalette(false);
    window.closeRulerPalette?.();
    draft = universitySelection.topics.slice();
    for (const node of dialog.querySelectorAll('[data-practice-label]')) node.textContent = t(node.dataset.practiceLabel);
    render();
    dialog.showModal();
  };

  list.onchange = () => {
    draft = [...list.querySelectorAll('input:checked')].map(input => input.value);
    update();
  };
  $('practice-topics-all').onclick = () => {
    draft = PracticeCourses.bankFor(universitySelection.program).defaults.slice();
    render();
  };
  $('practice-topics-none').onclick = () => {draft = []; render();};
  $('practice-topics-cancel').onclick = () => dialog.close();
  form.onsubmit = event => {
    event.preventDefault();
    if (apply.disabled) return;
    const selection = PracticeCourses.normalize({...universitySelection, topics:draft});
    const workspace = !$('workspace').hidden;
    if (selection.topics.join(',') !== universitySelection.topics.join(',')) {
      if (workspace) {
        clearTimeout(saveTimeout);
        if (!save()) return;
        window.ModuleWorkspace?.suspend();
        closeAllFloatingWindows();
      }
      universitySelection = selection;
      storeUniversitySelection();
      setSubject(subject);
      if (workspace) loadQuestion();
    }
    dialog.close();
  };
})();
