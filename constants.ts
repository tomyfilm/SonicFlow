
export const CATEGORIES = {
  region: { label: 'Region', zh: '地区' },
  emotionalProfile: { label: 'Emotion', zh: '情感走向' },
  genre: { label: 'Genre', zh: '曲风' },
  rhythm: { label: 'Rhythm', zh: '节奏/律动' },
  melody: { label: 'Melody', zh: '旋律线' },
  harmony: { label: 'Harmony', zh: '和声进行' },
  tempo: { label: 'Tempo', zh: '速度' },
  dynamics: { label: 'Dynamics', zh: '动态/力度' },
  form: { label: 'Form', zh: '曲式结构' },
  texture: { label: 'Texture', zh: '织体/音色' },
  tonality: { label: 'Tonality', zh: '调性' },
  era: { label: 'Era', zh: '年代' },
  vocalStyle: { label: 'Vocal', zh: '人声特色' },
  lyricalStyle: { label: 'Lyrics', zh: '作词风格' },
};

export const AI_MODELS = [
  { value: 'Suno AI', label: 'Suno AI' },
  { value: 'Udio', label: 'Udio' },
  { value: 'Sponge Music', label: '海绵音乐' },
  { value: 'Yinchao', label: '音巢 (Yinchao)' },
  { value: 'Tunee', label: 'Tunee' },
];

export const LANGUAGES = [
  { value: 'English', label: 'English' },
  { value: 'Chinese', label: '中文 (Chinese)' },
  { value: 'Japanese', label: '日本語 (Japanese)' },
  { value: 'Korean', label: '한국어 (Korean)' },
  { value: 'French', label: 'Français (French)' },
];

export const REGION_OPTIONS = [
  { value: 'US', label: 'US', zh: '欧美(US)' },
  { value: 'UK', label: 'UK', zh: '英国(UK)' },
  { value: 'Mainland China', label: 'Mainland China', zh: '中国大陆' },
  { value: 'Taiwan', label: 'Taiwan', zh: '港台' },
  { value: 'Hong Kong', label: 'Hong Kong', zh: '香港' },
  { value: 'Japan', label: 'Japan', zh: '日本' },
  { value: 'Korea', label: 'Korea', zh: '韩国' },
  { value: 'Latin America', label: 'Latin America', zh: '拉美' },
  { value: 'Europe', label: 'Europe', zh: '欧洲' },
  { value: 'India', label: 'India', zh: '印度' },
  { value: 'Africa', label: 'Africa', zh: '非洲' },
  { value: 'Southeast Asia', label: 'Southeast Asia', zh: '东南亚' },
];

export const EMOTIONAL_PROFILE_OPTIONS = [
  { value: 'Consistent Joy', label: 'Consistent Joy', zh: '欢快愉悦' },
  { value: 'Melancholic', label: 'Melancholic', zh: '忧伤/蓝调' },
  { value: 'Building Tension', label: 'Building Tension', zh: '紧张铺垫' },
  { value: 'Cathartic Release', label: 'Cathartic Release', zh: '情感爆发' },
  { value: 'Aggressive Energy', label: 'Aggressive Energy', zh: '激烈昂扬' },
  { value: 'Chill & Relaxed', label: 'Chill & Relaxed', zh: '轻松惬意' },
  { value: 'Romantic', label: 'Romantic', zh: '浪漫深情' },
  { value: 'Dark & Mysterious', label: 'Dark & Mysterious', zh: '黑暗神秘' },
  { value: 'Nostalgic', label: 'Nostalgic', zh: '怀旧感伤' },
  { value: 'Hopeful', label: 'Hopeful', zh: '充满希望' },
  { value: 'Bittersweet', label: 'Bittersweet', zh: '苦乐参半' },
  { value: 'Ethereal', label: 'Ethereal', zh: '空灵超脱' },
];

export const GENRE_OPTIONS = [
  { value: 'Pop', label: 'Pop', zh: '流行' },
  { value: 'Mandopop', label: 'Mandopop', zh: '华语流行' },
  { value: 'Cantopop', label: 'Cantopop', zh: '粤语流行' },
  { value: 'K-Pop', label: 'K-Pop', zh: '韩国流行' },
  { value: 'J-Pop', label: 'J-Pop', zh: '日本流行' },
  { value: 'City Pop', label: 'City Pop', zh: '城市流行' },
  { value: 'R&B', label: 'R&B', zh: '节奏蓝调' },
  { value: 'Neo-Soul', label: 'Neo-Soul', zh: '新灵魂乐' },
  { value: 'Hip Hop', label: 'Hip Hop', zh: '嘻哈' },
  { value: 'Trap', label: 'Trap', zh: '陷阱音乐' },
  { value: 'Rock', label: 'Rock', zh: '摇滚' },
  { value: 'Alternative Rock', label: 'Alternative Rock', zh: '另类摇滚' },
  { value: 'Indie Pop', label: 'Indie Pop', zh: '独立流行' },
  { value: 'Folk', label: 'Folk', zh: '民谣' },
  { value: 'Electronic', label: 'Electronic', zh: '电子' },
  { value: 'EDM', label: 'EDM', zh: '舞曲' },
  { value: 'House', label: 'House', zh: '浩室' },
  { value: 'Synthwave', label: 'Synthwave', zh: '合成器波' },
  { value: 'Jazz', label: 'Jazz', zh: '爵士' },
  { value: 'Ballad', label: 'Ballad', zh: '抒情歌' },
  { value: 'Classical', label: 'Classical', zh: '古典' },
  { value: 'Metal', label: 'Metal', zh: '金属' },
  { value: 'Punk', label: 'Punk', zh: '朋克' },
  { value: 'Reggae', label: 'Reggae', zh: '雷鬼' },
  { value: 'Chinese Traditional', label: 'Chinese Traditional', zh: '中国古风' },
  { value: 'Soundtrack', label: 'Soundtrack', zh: '原声/配乐' },
];

export const RHYTHM_OPTIONS = [
  { value: '4/4 Straight', label: '4/4 Straight', zh: '4/4 抒情/平直' },
  { value: 'Four-on-the-floor', label: 'Four-on-the-floor', zh: '四四拍重音(舞曲)' },
  { value: 'Trap Beat', label: 'Trap Beat', zh: 'Trap节奏(密集踩镲)' },
  { value: 'Boom Bap', label: 'Boom Bap', zh: '老派嘻哈节奏' },
  { value: 'Shuffle/Swing', label: 'Shuffle/Swing', zh: '摇摆节奏' },
  { value: 'Syncopated', label: 'Syncopated', zh: '切分音(反拍)' },
  { value: 'Breakbeat', label: 'Breakbeat', zh: '碎拍' },
  { value: 'Waltz (3/4)', label: 'Waltz (3/4)', zh: '华尔兹(3/4拍)' },
  { value: 'Compound (6/8)', label: 'Compound (6/8)', zh: '复拍子(6/8拍)' },
  { value: 'Polyrhythm', label: 'Polyrhythm', zh: '复节奏' },
  { value: 'Rubato', label: 'Rubato', zh: '自由节奏' },
];

export const MELODY_OPTIONS = [
  { value: 'Stepwise (Conjunct)', label: 'Stepwise', zh: '级进(平稳)' },
  { value: 'Leaping (Disjunct)', label: 'Leaping', zh: '跳进(起伏大)' },
  { value: 'Catchy Hook', label: 'Catchy Hook', zh: '洗脑记忆点' },
  { value: 'Lyrical/Flowing', label: 'Lyrical/Flowing', zh: '如歌/流动' },
  { value: 'Staccato/Rhythmic', label: 'Staccato/Rhythmic', zh: '断奏/节奏感强' },
  { value: 'Pentatonic', label: 'Pentatonic', zh: '五声调式' },
  { value: 'Bluesy', label: 'Bluesy', zh: '蓝调风味' },
  { value: 'Virtuosic', label: 'Virtuosic', zh: '炫技/复杂' },
];

export const HARMONY_OPTIONS = [
  { value: 'Simple/Diatonic', label: 'Simple/Diatonic', zh: '简单/自然调内' },
  { value: 'Complex/Jazz', label: 'Complex/Jazz', zh: '复杂/爵士和弦' },
  { value: 'Power Chords', label: 'Power Chords', zh: '强力和弦(摇滚)' },
  { value: 'Modal', label: 'Modal', zh: '教会调式' },
  { value: 'Chromatic', label: 'Chromatic', zh: '半音阶/离调' },
  { value: 'Atonal/Dissonant', label: 'Atonal/Dissonant', zh: '无调性/不协和' },
  { value: 'Lush/Extended', label: 'Lush/Extended', zh: '丰满/延伸和弦' },
  { value: 'Minimal/Drone', label: 'Minimal/Drone', zh: '极简/持续音' },
];

export const TEMPO_OPTIONS = [
  { value: 'Slow (60-80 BPM)', label: 'Slow (60-80)', zh: '慢板/抒情' },
  { value: 'Mid-Tempo (80-110 BPM)', label: 'Mid (80-110)', zh: '中速/律动' },
  { value: 'Upbeat (110-130 BPM)', label: 'Upbeat (110-130)', zh: '轻快/流行' },
  { value: 'Fast (130-160 BPM)', label: 'Fast (130-160)', zh: '快速/高能' },
  { value: 'Very Fast (160+ BPM)', label: 'Very Fast (160+)', zh: '极速/疾走' },
  { value: 'Variable', label: 'Variable', zh: '变速' },
  { value: 'Rubato', label: 'Rubato', zh: '自由速度' },
];

export const DYNAMICS_OPTIONS = [
  { value: 'Consistent', label: 'Consistent', zh: '平稳' },
  { value: 'Building', label: 'Building', zh: '层层递进' },
  { value: 'Soft/Intimate', label: 'Soft/Intimate', zh: '轻柔/亲密' },
  { value: 'Loud/Powerful', label: 'Loud/Powerful', zh: '响亮/有力' },
  { value: 'Dynamic Contrast', label: 'Dynamic Contrast', zh: '强弱对比明显' },
  { value: 'Explosive', label: 'Explosive', zh: '爆发性' },
];

export const FORM_OPTIONS = [
  { value: 'Verse-Chorus', label: 'Verse-Chorus', zh: '主副歌标准结构' },
  { value: 'Verse-Chorus-Bridge', label: 'Verse-Chorus-Bridge', zh: '带桥段的流行结构' },
  { value: 'AABA', label: 'AABA', zh: 'AABA曲式' },
  { value: 'Strophic', label: 'Strophic', zh: '分节歌(无副歌)' },
  { value: 'Through-Composed', label: 'Through-Composed', zh: '通谱歌(不重复)' },
  { value: 'Electronic/Build-Drop', label: 'Build-Drop', zh: '电音结构(铺垫-Drop)' },
];

export const TEXTURE_OPTIONS = [
  { value: 'Sparse/Minimal', label: 'Sparse/Minimal', zh: '稀疏/极简' },
  { value: 'Band (Drums/Bass/Gtr)', label: 'Band', zh: '乐队编制' },
  { value: 'Orchestral', label: 'Orchestral', zh: '管弦乐' },
  { value: 'Electronic/Synthetic', label: 'Electronic', zh: '电子音色' },
  { value: 'Acoustic/Unplugged', label: 'Acoustic', zh: '原声乐器' },
  { value: 'Wall of Sound', label: 'Wall of Sound', zh: '音墙/饱满' },
  { value: 'Atmospheric', label: 'Atmospheric', zh: '氛围感' },
  { value: 'Lo-Fi', label: 'Lo-Fi', zh: '低保真/颗粒感' },
];

export const TONALITY_OPTIONS = [
  { value: 'Major Key', label: 'Major', zh: '大调(明亮)' },
  { value: 'Minor Key', label: 'Minor', zh: '小调(伤感)' },
  { value: 'Modal', label: 'Modal', zh: '调式色彩' },
  { value: 'Pentatonic', label: 'Pentatonic', zh: '五声调式' },
  { value: 'Blues', label: 'Blues', zh: '蓝调' },
  { value: 'Ambiguous', label: 'Ambiguous', zh: '调性模糊' },
];

export const ERA_OPTIONS = [
  { value: '1960s', label: '1960s', zh: '60年代' },
  { value: '1970s', label: '1970s', zh: '70年代' },
  { value: '1980s', label: '1980s', zh: '80年代' },
  { value: '1990s', label: '1990s', zh: '90年代' },
  { value: '2000s', label: '2000s', zh: '00年代(Y2K)' },
  { value: '2010s', label: '2010s', zh: '10年代' },
  { value: '2020s', label: '2020s', zh: '20年代/当代' },
  { value: 'Classic Oldies', label: 'Classic Oldies', zh: '经典老歌' },
  { value: 'Futuristic', label: 'Futuristic', zh: '未来感' },
];

export const VOCAL_STYLE_OPTIONS = [
  { value: 'Male', label: 'Male', zh: '男声' },
  { value: 'Female', label: 'Female', zh: '女声' },
  { value: 'Duet', label: 'Duet', zh: '对唱' },
  { value: 'Group/Choir', label: 'Group/Choir', zh: '合唱/团体' },
  { value: 'Husky/Raspy', label: 'Husky', zh: '沙哑/烟嗓' },
  { value: 'Clear/Sweet', label: 'Clear', zh: '清澈/甜美' },
  { value: 'Powerful/Belting', label: 'Powerful', zh: '高亢/爆发力' },
  { value: 'Whisper/Airy', label: 'Airy', zh: '气声/低语' },
  { value: 'Rap/Flow', label: 'Rap', zh: '说唱' },
  { value: 'Autotuned', label: 'Autotuned', zh: '电音修饰' },
];

export const LYRICAL_STYLE_OPTIONS = [
  { value: 'Narrative/Story', label: 'Narrative', zh: '故事叙述' },
  { value: 'Emotional/Confessional', label: 'Emotional', zh: '情感宣泄' },
  { value: 'Poetic/Abstract', label: 'Poetic', zh: '诗意/抽象' },
  { value: 'Descriptive/Visual', label: 'Descriptive', zh: '画面描写' },
  { value: 'Conversational', label: 'Conversational', zh: '日常口语' },
  { value: 'Philosophical', label: 'Philosophical', zh: '哲理思考' },
  { value: 'Repetitive/Anthemic', label: 'Anthemic', zh: '重复洗脑/口号' },
  { value: 'Witty/Wordplay', label: 'Witty', zh: '俏皮/文字游戏' },
];

export const OPTION_MAP: Record<string, typeof GENRE_OPTIONS> = {
  region: REGION_OPTIONS,
  emotionalProfile: EMOTIONAL_PROFILE_OPTIONS,
  genre: GENRE_OPTIONS,
  rhythm: RHYTHM_OPTIONS,
  melody: MELODY_OPTIONS,
  harmony: HARMONY_OPTIONS,
  tempo: TEMPO_OPTIONS,
  dynamics: DYNAMICS_OPTIONS,
  form: FORM_OPTIONS,
  texture: TEXTURE_OPTIONS,
  tonality: TONALITY_OPTIONS,
  era: ERA_OPTIONS,
  vocalStyle: VOCAL_STYLE_OPTIONS,
  lyricalStyle: LYRICAL_STYLE_OPTIONS,
};
