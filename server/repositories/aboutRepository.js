const db = require("../db");

const getAboutStmt = db.prepare(`
  SELECT id, body, mission, vision, timeline, updated_at
  FROM about_content
  WHERE id = 1
`);

const getMediaStmt = db.prepare(`
  SELECT id, image_url, caption, sort_order
  FROM about_media
  ORDER BY sort_order ASC, id ASC
`);

const updateAboutStmt = db.prepare(`
  INSERT INTO about_content (id, body, mission, vision, timeline)
  VALUES (1, @body, @mission, @vision, @timeline)
  ON CONFLICT(id) DO UPDATE SET
    body = excluded.body,
    mission = excluded.mission,
    vision = excluded.vision,
    timeline = excluded.timeline,
    updated_at = datetime('now')
`);

const deleteMediaStmt = db.prepare(`DELETE FROM about_media`);

const insertMediaStmt = db.prepare(`
  INSERT INTO about_media (image_url, caption, sort_order)
  VALUES (@image_url, @caption, @sort_order)
`);

function parseTimeline(raw) {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data)) {
      return data;
    }
    return [];
  } catch (error) {
    return [];
  }
}

function getAbout() {
  const about = getAboutStmt.get();
  const media = getMediaStmt.all();
  if (!about) {
    return {
      body: "",
      mission: "",
      vision: "",
      timeline: [],
      media: []
    };
  }

  return {
    body: about.body || "",
    mission: about.mission || "",
    vision: about.vision || "",
    timeline: parseTimeline(about.timeline),
    media,
    updated_at: about.updated_at
  };
}

function updateAbout(about) {
  updateAboutStmt.run({
    body: about.body ?? "",
    mission: about.mission ?? "",
    vision: about.vision ?? "",
    timeline: JSON.stringify(about.timeline ?? [])
  });
}

function replaceMedia(list) {
  const items = Array.isArray(list) ? list : [];
  const transaction = db.transaction(() => {
    deleteMediaStmt.run();
    items.forEach((item, index) => {
      insertMediaStmt.run({
        image_url: item.image_url,
        caption: item.caption ?? null,
        sort_order: Number.isFinite(item.sort_order)
          ? item.sort_order
          : index * 10
      });
    });
  });
  transaction();
}

module.exports = {
  getAbout,
  updateAbout,
  replaceMedia
};
