-- クリエイティブ

INSERT INTO creatives (cr_id, cr_name, media_type, data_source, image_url, delivery_start_date, delivery_end_date, medium) VALUES
('g534', '超高額カード 純金製 青眼の白龍(20thANNIVERSARYGOLDEDITION)入', 'image', 'インフォイド', '/api/images?path=creatives/g534.png', '2026-03-05', '2026-03-13', 'メルカリ'),
('g532', '超高額カード ミュウきらデルタ種(1ED)【★】(015/068)', 'image', 'インフォイド', '/api/images?path=creatives/g532.png', '2026-03-05', '2026-03-13', 'メルカリ'),
('g541', '[高騰中!?] Pikachu with Grey Felt Hat(未開封ゴッホピカチュウ)', 'image', 'インフォイド', '/api/images?path=creatives/g541.png', '2026-03-05', '2026-03-13', 'メルカリ'),
('g537', '超高額カード ひかるリザードン [☆] (旧裏)', 'image', 'インフォイド', '/api/images?path=creatives/g537.png', '2026-03-05', '2026-03-13', 'メルカリ'),
('g536', '超高額カード ブラッキー☆【】(026/PLAY)', 'image', 'インフォイド', '/api/images?path=creatives/g536.png', '2026-03-05', '2026-03-13', 'メルカリ'),
('g535', '超高額カード ピカチュウ純金製カード(20周年記念)', 'image', 'インフォイド', '/api/images?path=creatives/g535.png', '2026-03-05', '2026-03-13', 'メルカリ');

-- メトリクス（日次データ）
INSERT INTO cr_metrics (cr_id, metrics_date, imp, click, cv, cost, ctr, cpc, cvr, cpa, roas) VALUES
('g534', '2026-03-13', 2455791, 1569, 3, 50720, 0.0639, 32.33, 0.1912, 16906.67, 0),
('g532', '2026-03-13', 866232, 707, 0, 21210, 0.0816, 30.00, 0, 0, 0),
('g541', '2026-03-13', 1692451, 1489, 3, 44670, 0.0880, 30.00, 0.2015, 14890, 0),
('g537', '2026-03-13', 1190787, 1258, 1, 37740, 0.1056, 30.00, 0.0795, 37740, 0),
('g536', '2026-03-13', 562348, 435, 1, 13050, 0.0774, 30.00, 0.2299, 13050, 0),
('g535', '2026-03-13', 2515968, 1731, 3, 57670, 0.0688, 33.32, 0.1733, 19223.33, 0);

-- タグマスタ
INSERT INTO tags (axis_name, value_name, media_type) VALUES
-- 背景（場所）
('背景（場所）', '都会', 'image'),
('背景（場所）', '街並み', 'image'),
('背景（場所）', 'ショーケース', 'image'),
('背景（場所）', '展示風', 'image'),
('背景（場所）', '自然', 'image'),
('背景（場所）', '都会の夜景', 'image'),
-- 背景（テイスト）
('背景（テイスト）', 'ポップ', 'image'),
('背景（テイスト）', '上品', 'image'),
('背景（テイスト）', 'かっこいい', 'image'),
('背景（テイスト）', 'ラグジュアリー', 'image'),
('背景（テイスト）', 'パチンコ風', 'image'),
('背景（テイスト）', '無機質', 'image'),
-- 背景（パターン）
('背景（パターン）', 'バイカラー', 'image'),
('背景（パターン）', 'ストライプ', 'image'),
('背景（パターン）', '幾何学', 'image'),
-- 背景（カラー）
('背景（カラー）', '赤', 'image'),
('背景（カラー）', '虹', 'image'),
('背景（カラー）', 'パステルカラー', 'image'),
('背景（カラー）', 'ニュートラルな色', 'image'),
('背景（カラー）', 'ダークグレー', 'image'),
-- 背景（素材）
('背景（素材）', '大理石', 'image'),
('背景（素材）', 'メタリック', 'image'),
('背景（素材）', 'コンクリート壁', 'image'),
('背景（素材）', '水しぶき', 'image'),
-- 枠
('枠', '虹', 'image'),
-- エフェクト
('エフェクト', '光彩', 'image'),
('エフェクト', '反射', 'image'),
('エフェクト', '影', 'image'),
('エフェクト', 'ドロップシャドウ', 'image'),
('エフェクト', '衝撃波', 'image'),
('エフェクト', '陰影', 'image'),
-- 画像内テキスト
('画像内テキスト', 'スニーカーオリパ', 'image'),
('画像内テキスト', '1/319', 'image'),
('画像内テキスト', 'オンラインオリパ', 'image'),
('画像内テキスト', '争奪戦', 'image'),
('画像内テキスト', 'Tiffany', 'image'),
('画像内テキスト', 'AIR FORCE', 'image'),
-- フォント
('フォント', 'ゴシック体', 'image'),
('フォント', '明朝体', 'image'),
('フォント', '角ゴシック体', 'image'),
-- フォントカラー
('フォントカラー', 'ゴールド', 'image'),
('フォントカラー', 'ブラック', 'image'),
('フォントカラー', 'ホワイト', 'image'),
('フォントカラー', 'ネオン', 'image'),
-- ロゴ
('ロゴ', 'ロゴあり白', 'image'),
('ロゴ', 'ロゴあり黒', 'image'),
('ロゴ', 'ロゴカラー', 'image'),
-- CTA
('CTA', '今すぐチェック', 'image'),
-- 大カテゴリ
('大カテゴリ', 'ポケカ', 'image'),
('大カテゴリ', '遊戯王', 'image'),
-- 中カテゴリ
('中カテゴリ', 'ピカチュウ', 'image'),
('中カテゴリ', 'リザードン', 'image'),
('中カテゴリ', 'ゲンガー', 'image'),
('中カテゴリ', 'レックウザ', 'image'),
('中カテゴリ', 'カイリュー', 'image'),
('中カテゴリ', 'ブラッキー', 'image'),
('中カテゴリ', 'イーブイ', 'image'),
('中カテゴリ', 'シャワーズ', 'image'),
('中カテゴリ', 'ブルーアイズホワイトドラゴン', 'image'),
('中カテゴリ', 'ミュウ', 'image');

-- CRとタグの紐付け
-- g534: 青眼の白龍 → 遊戯王, ブルーアイズ, 都会, ポップ, バイカラー, 赤, 大理石, 虹, ゴシック体, ゴールド, ロゴあり白, 今すぐチェック
INSERT INTO cr_tags (cr_id, tag_id, analyzed_at) VALUES
('g534', (SELECT tag_id FROM tags WHERE axis_name='大カテゴリ' AND value_name='遊戯王'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='中カテゴリ' AND value_name='ブルーアイズホワイトドラゴン'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='背景（場所）' AND value_name='都会'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='背景（テイスト）' AND value_name='ポップ'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='背景（パターン）' AND value_name='バイカラー'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='背景（カラー）' AND value_name='赤'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='背景（素材）' AND value_name='大理石'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='枠' AND value_name='虹'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='フォント' AND value_name='ゴシック体'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='フォントカラー' AND value_name='ゴールド'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='ロゴ' AND value_name='ロゴあり白'), 1710892800),
('g534', (SELECT tag_id FROM tags WHERE axis_name='CTA' AND value_name='今すぐチェック'), 1710892800);

-- g532: ミュウ → ポケカ, ミュウ, 街並み, 上品, ストライプ, 虹, メタリック, 光彩, 明朝体, ブラック, ロゴあり黒
INSERT INTO cr_tags (cr_id, tag_id, analyzed_at) VALUES
('g532', (SELECT tag_id FROM tags WHERE axis_name='大カテゴリ' AND value_name='ポケカ'), 1710892800),
('g532', (SELECT tag_id FROM tags WHERE axis_name='中カテゴリ' AND value_name='ミュウ'), 1710892800),
('g532', (SELECT tag_id FROM tags WHERE axis_name='背景（場所）' AND value_name='街並み'), 1710892800),
('g532', (SELECT tag_id FROM tags WHERE axis_name='背景（テイスト）' AND value_name='上品'), 1710892800),
('g532', (SELECT tag_id FROM tags WHERE axis_name='背景（パターン）' AND value_name='ストライプ'), 1710892800),
('g532', (SELECT tag_id FROM tags WHERE axis_name='背景（カラー）' AND value_name='虹'), 1710892800),
('g532', (SELECT tag_id FROM tags WHERE axis_name='背景（素材）' AND value_name='メタリック'), 1710892800),
('g532', (SELECT tag_id FROM tags WHERE axis_name='エフェクト' AND value_name='光彩'), 1710892800),
('g532', (SELECT tag_id FROM tags WHERE axis_name='フォント' AND value_name='明朝体'), 1710892800),
('g532', (SELECT tag_id FROM tags WHERE axis_name='フォントカラー' AND value_name='ブラック'), 1710892800),
('g532', (SELECT tag_id FROM tags WHERE axis_name='ロゴ' AND value_name='ロゴあり黒'), 1710892800);

-- g541: ピカチュウ(ゴッホ) → ポケカ, ピカチュウ, ショーケース, かっこいい, 幾何学, パステルカラー, コンクリート壁, 反射, 角ゴシック体, ホワイト, ロゴカラー
INSERT INTO cr_tags (cr_id, tag_id, analyzed_at) VALUES
('g541', (SELECT tag_id FROM tags WHERE axis_name='大カテゴリ' AND value_name='ポケカ'), 1710892800),
('g541', (SELECT tag_id FROM tags WHERE axis_name='中カテゴリ' AND value_name='ピカチュウ'), 1710892800),
('g541', (SELECT tag_id FROM tags WHERE axis_name='背景（場所）' AND value_name='ショーケース'), 1710892800),
('g541', (SELECT tag_id FROM tags WHERE axis_name='背景（テイスト）' AND value_name='かっこいい'), 1710892800),
('g541', (SELECT tag_id FROM tags WHERE axis_name='背景（パターン）' AND value_name='幾何学'), 1710892800),
('g541', (SELECT tag_id FROM tags WHERE axis_name='背景（カラー）' AND value_name='パステルカラー'), 1710892800),
('g541', (SELECT tag_id FROM tags WHERE axis_name='背景（素材）' AND value_name='コンクリート壁'), 1710892800),
('g541', (SELECT tag_id FROM tags WHERE axis_name='エフェクト' AND value_name='反射'), 1710892800),
('g541', (SELECT tag_id FROM tags WHERE axis_name='フォント' AND value_name='角ゴシック体'), 1710892800),
('g541', (SELECT tag_id FROM tags WHERE axis_name='フォントカラー' AND value_name='ホワイト'), 1710892800),
('g541', (SELECT tag_id FROM tags WHERE axis_name='ロゴ' AND value_name='ロゴカラー'), 1710892800);

-- g537: リザードン → ポケカ, リザードン, 展示風, ラグジュアリー, ニュートラルな色, 水しぶき, 影, ネオン
INSERT INTO cr_tags (cr_id, tag_id, analyzed_at) VALUES
('g537', (SELECT tag_id FROM tags WHERE axis_name='大カテゴリ' AND value_name='ポケカ'), 1710892800),
('g537', (SELECT tag_id FROM tags WHERE axis_name='中カテゴリ' AND value_name='リザードン'), 1710892800),
('g537', (SELECT tag_id FROM tags WHERE axis_name='背景（場所）' AND value_name='展示風'), 1710892800),
('g537', (SELECT tag_id FROM tags WHERE axis_name='背景（テイスト）' AND value_name='ラグジュアリー'), 1710892800),
('g537', (SELECT tag_id FROM tags WHERE axis_name='背景（カラー）' AND value_name='ニュートラルな色'), 1710892800),
('g537', (SELECT tag_id FROM tags WHERE axis_name='背景（素材）' AND value_name='水しぶき'), 1710892800),
('g537', (SELECT tag_id FROM tags WHERE axis_name='エフェクト' AND value_name='影'), 1710892800),
('g537', (SELECT tag_id FROM tags WHERE axis_name='フォントカラー' AND value_name='ネオン'), 1710892800);

-- g536: ブラッキー → ポケカ, ブラッキー, 自然, パチンコ風, ダークグレー, ドロップシャドウ
INSERT INTO cr_tags (cr_id, tag_id, analyzed_at) VALUES
('g536', (SELECT tag_id FROM tags WHERE axis_name='大カテゴリ' AND value_name='ポケカ'), 1710892800),
('g536', (SELECT tag_id FROM tags WHERE axis_name='中カテゴリ' AND value_name='ブラッキー'), 1710892800),
('g536', (SELECT tag_id FROM tags WHERE axis_name='背景（場所）' AND value_name='自然'), 1710892800),
('g536', (SELECT tag_id FROM tags WHERE axis_name='背景（テイスト）' AND value_name='パチンコ風'), 1710892800),
('g536', (SELECT tag_id FROM tags WHERE axis_name='背景（カラー）' AND value_name='ダークグレー'), 1710892800),
('g536', (SELECT tag_id FROM tags WHERE axis_name='エフェクト' AND value_name='ドロップシャドウ'), 1710892800);

-- g535: ピカチュウ純金製 → ポケカ, ピカチュウ, 都会の夜景, 無機質, 衝撃波
INSERT INTO cr_tags (cr_id, tag_id, analyzed_at) VALUES
('g535', (SELECT tag_id FROM tags WHERE axis_name='大カテゴリ' AND value_name='ポケカ'), 1710892800),
('g535', (SELECT tag_id FROM tags WHERE axis_name='中カテゴリ' AND value_name='ピカチュウ'), 1710892800),
('g535', (SELECT tag_id FROM tags WHERE axis_name='背景（場所）' AND value_name='都会の夜景'), 1710892800),
('g535', (SELECT tag_id FROM tags WHERE axis_name='背景（テイスト）' AND value_name='無機質'), 1710892800),
('g535', (SELECT tag_id FROM tags WHERE axis_name='エフェクト' AND value_name='衝撃波'), 1710892800);
