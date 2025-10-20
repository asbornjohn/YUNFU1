BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS about_content (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  body TEXT NOT NULL,
  mission TEXT,
  vision TEXT,
  timeline TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS about_media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  image_url TEXT NOT NULL,
  caption TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS contact_info (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  company_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  contact_person TEXT,
  contact_title TEXT,
  address TEXT,
  map_embed_url TEXT,
  hotline_hours TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO about_content (id, body, mission, vision, timeline)
VALUES (
  1,
  '允孚电子成立于2012年，聚焦存储器件、功率半导体、MCU 与图像传感器等核心器件代理，设立深圳总部及珠三角技术支持中心，为客户提供从选型到量产的全链路交付服务。

2015 年起，我们与佰维存储、新洁能、杰华特等品牌建立深度合作，积累多场景量产案例，并在车规与工业领域搭建联合实验室，覆盖电源、EMC、热仿真等验证能力。

面向 AIoT 与智能终端，允孚电子持续完善软硬件生态：联合芯力特 MCU、格科微 CMOS 传感器推出边缘计算方案；与紫光同芯、泰科天润共建高可靠存储与高压功率平台，为客户提供参考设计、BSP、量产测试脚本等配套资源。

如今，我们在新能源车载、储能、电机驱动、工业视觉、智能零售等领域保持长期技术和供应链支持，帮助客户对接原厂资源、完成定制化器件选型，并在项目各阶段提供现场与远程协作能力。',
  '让先进的芯片技术更快速地落地产业场景，为合作伙伴创造持续竞争力。',
  '成为华南区域最可信赖的半导体解决方案伙伴，与合作品牌共建长期价值。',
  '[{"year":"2012","title":"允孚电子成立","details":"在深圳南山区注册成立，搭建技术与运营团队。"},{"year":"2015","title":"联合实验室投运","details":"携手佰维、新洁能成立功率与存储联合实验室，提供样机验证服务。"},{"year":"2018","title":"行业方案拓展","details":"推出工业视觉与智能零售参考设计，提供软硬件协同交付。"},{"year":"2021","title":"车规平台完善","details":"导入泰科天润 SiC、维安车规防护器件，建立车载电子供货与质量体系。"},{"year":"2024","title":"边缘算力布局","details":"与芯力特、格科微共建边缘 AI 方案，加速 AIoT 定制落地。"}]'
);

INSERT OR IGNORE INTO about_media (id, image_url, caption, sort_order) VALUES
  (1, 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=960&q=80', '晶圆制造与工艺协同', 10),
  (2, 'https://images.unsplash.com/photo-1580894894320-95b3cf971d5b?auto=format&fit=crop&w=960&q=80', '功率器件测试与验证', 20),
  (3, 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=960&q=80', '边缘计算与智能终端研发', 30);

INSERT OR IGNORE INTO contact_info (
  id,
  company_name,
  phone,
  email,
  contact_person,
  contact_title,
  address,
  map_embed_url,
  hotline_hours
) VALUES (
  1,
  '允孚电子技术有限公司',
  '+86 755 2608 9001',
  'sales@yfun-tech.com',
  '林泽宇',
  '渠道与方案总监',
  '深圳市南山区科苑大道 15 号允孚产业中心 8F',
  'https://maps.google.com/maps?q=%E6%B7%B1%E5%9C%B3%E5%B8%82%E5%8D%97%E5%B1%B1%E5%8C%BA%E7%A7%91%E8%8B%91%E5%A4%A7%E9%81%93%2015%20%E5%8F%B7&z=16&output=embed',
  '工作日 09:30-18:30（节假日请邮件预约）'
);

COMMIT;
