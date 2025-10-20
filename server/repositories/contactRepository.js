const db = require("../db");

const getContactStmt = db.prepare(`
  SELECT
    id,
    company_name,
    phone,
    email,
    contact_person,
    contact_title,
    address,
    map_embed_url,
    hotline_hours,
    updated_at
  FROM contact_info
  WHERE id = 1
`);

const upsertContactStmt = db.prepare(`
  INSERT INTO contact_info (
    id,
    company_name,
    phone,
    email,
    contact_person,
    contact_title,
    address,
    map_embed_url,
    hotline_hours
  )
  VALUES (
    1,
    @company_name,
    @phone,
    @email,
    @contact_person,
    @contact_title,
    @address,
    @map_embed_url,
    @hotline_hours
  )
  ON CONFLICT(id) DO UPDATE SET
    company_name = excluded.company_name,
    phone = excluded.phone,
    email = excluded.email,
    contact_person = excluded.contact_person,
    contact_title = excluded.contact_title,
    address = excluded.address,
    map_embed_url = excluded.map_embed_url,
    hotline_hours = excluded.hotline_hours,
    updated_at = datetime('now')
`);

function getContact() {
  const contact = getContactStmt.get();
  if (!contact) {
    return null;
  }

  return {
    company_name: contact.company_name,
    phone: contact.phone,
    email: contact.email,
    contact_person: contact.contact_person,
    contact_title: contact.contact_title,
    address: contact.address,
    map_embed_url: contact.map_embed_url,
    hotline_hours: contact.hotline_hours,
    updated_at: contact.updated_at
  };
}

function updateContact(info) {
  upsertContactStmt.run({
    company_name: info.company_name ?? "允孚电子技术有限公司",
    phone: info.phone ?? "",
    email: info.email ?? "",
    contact_person: info.contact_person ?? "",
    contact_title: info.contact_title ?? "",
    address: info.address ?? "",
    map_embed_url: info.map_embed_url ?? "",
    hotline_hours: info.hotline_hours ?? ""
  });
}

module.exports = {
  getContact,
  updateContact
};
