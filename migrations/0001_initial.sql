-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 场景表
CREATE TABLE IF NOT EXISTS scenarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  is_featured INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 收藏表
CREATE TABLE IF NOT EXISTS favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT,
  user_input TEXT NOT NULL,
  ai_reply TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_scenarios_category ON scenarios(category);

-- 初始场景数据
INSERT INTO scenarios (category, title, description, is_featured) VALUES
('职场', '领导批评你的方案', '领导在会议上说你的方案不行，要重新做', 1),
('职场', '同事抢了你的功劳', '项目成功后，同事向上级汇报时略去了你的贡献', 1),
('情感', '对方只回"哦"', '你发了很长的消息，对方只回了"哦"', 1),
('情感', '朋友临时取消约定', '朋友以"有事"为由取消了约好的见面', 1),
('社交', '被排除在群聊之外', '发现同事有另一个你不在的小群', 0),
('商务', '客户拒绝报价', '客户说价格太高，已找到更便宜的供应商', 1),
('商务', '合作方突然要求降价', '合同谈到最后，对方突然提出再降 10%', 0);
