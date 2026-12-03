(() => {
  if (location.hostname !== 'fm.ardasaplioglu.com') return;

  const storage = globalThis.localStorage;
  const prefix = 'forma:';
  globalThis.formaStorage = Object.freeze({
    getItem: key => storage.getItem(prefix + key),
    setItem: (key, value) => storage.setItem(prefix + key, value),
    removeItem: key => storage.removeItem(prefix + key)
  });

  const marker = prefix + 'unified-practice-migration-v1';
  const read = (namespace, key, fallback) => {
    try { return JSON.parse(storage.getItem(`${namespace}:${key}`)) ?? fallback; }
    catch { return fallback; }
  };
  try {
    if (storage.getItem(marker)) return;
    const keys = {notes:'forma-v1', folders:'forma-folders', studies:'forma-study-sessions-v1', selections:'forma-university-program-selections'};
    const notes = read('forma', keys.notes, {});
    const folders = new Map(read('forma', keys.folders, []).map(folder => [folder.id, folder]));
    const studies = read('forma', keys.studies, {sessions:{}, byScope:{}});
    const selections = read('forma', keys.selections, {});

    for (const namespace of ['kavis', 'aci']) {
      const previous = read(namespace, keys.studies, {});
      for (const [id, session] of Object.entries(previous.sessions || {})) studies.sessions[id] ??= session;
      for (const [scope, id] of Object.entries(previous.byScope || {})) studies.byScope[scope] ??= id;
      for (const [id, note] of Object.entries(read(namespace, keys.notes, {}))) notes[id] ??= note;
      for (const folder of read(namespace, keys.folders, [])) if (!folders.has(folder.id)) folders.set(folder.id, folder);

      const programs = read(namespace, keys.selections, {});
      const current = read(namespace, 'forma-university-selection', {});
      if (current.program) programs[current.program] = current;
      for (const [program, selection] of Object.entries(programs)) selections[program] ??= selection;
    }

    for (const [key, value] of [[keys.studies, studies], [keys.folders, [...folders.values()]], [keys.notes, notes], [keys.selections, selections]]) {
      globalThis.formaStorage.setItem(key, JSON.stringify(value));
    }
    storage.setItem(marker, '1');
  } catch (error) {
    console.warn('Forma could not import earlier browser data.', error);
  }
})();
