// LocalStorage helper with JSON parsing/stringifying safeguards
const Storage = (() => {
  const getKey = (key) => key;

  const load = (key, fallback) => {
    try {
      const raw = window.localStorage.getItem(getKey(key));
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (error) {
      console.warn("Storage load failed", key, error);
      return fallback;
    }
  };

  const save = (key, value) => {
    try {
      window.localStorage.setItem(getKey(key), JSON.stringify(value));
    } catch (error) {
      console.warn("Storage save failed", key, error);
    }
  };

  const toggleItem = (key, id) => {
    const current = load(key, []);
    const exists = current.includes(id);
    const next = exists ? current.filter((item) => item !== id) : [...current, id];
    save(key, next);
    return next;
  };

  const addRecent = (key, id, limit = 10) => {
    const current = load(key, []);
    const filtered = current.filter((item) => item !== id);
    filtered.unshift(id);
    const next = filtered.slice(0, limit);
    save(key, next);
    return next;
  };

  return {
    load,
    save,
    toggleItem,
    addRecent
  };
})();
