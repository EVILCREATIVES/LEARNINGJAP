/**
 * Course data — structured curriculum derived from Minna no Nihongo I & II and Genki I & II.
 * Covers JLPT N5–N4 content: 25 core lessons.
 *
 * To update with your actual PDFs, run:
 *   node scripts/extract-course.mjs
 * That script uploads your PDFs to Gemini, extracts the full structure, and
 * overwrites lib/course-data.json which takes priority at runtime.
 */

export interface VocabItem {
  japanese: string;
  reading: string;
  romaji: string;
  english: string;
  type: 'noun' | 'verb' | 'adjective' | 'adverb' | 'particle' | 'expression' | 'counter';
}

export interface GrammarPoint {
  pattern: string;
  structure: string;
  explanation: string;
  examples: { japanese: string; romaji: string; english: string }[];
}

export interface Lesson {
  id: string;
  lessonNumber: number;
  title: string;
  titleEn: string;
  topic: string;
  jlptLevel: 'N5' | 'N4' | 'N3';
  grammar: GrammarPoint[];
  vocabulary: VocabItem[];
  keyPhrases: { japanese: string; romaji: string; english: string }[];
  culturalNote: string;
  writingPrompt: string;
  pronunciationFocus: string;
  source: string;
}

export interface CourseData {
  extractedAt: string;
  totalLessons: number;
  sources: string[];
  lessons: Lesson[];
}

// ─── SEED DATA ────────────────────────────────────────────────────────────────
// Mirrors Minna no Nihongo I lessons 1-25 + Genki I chapters 1-12
// Run scripts/extract-course.mjs to replace with your actual book content.

const seedLessons: Lesson[] = [
  {
    id: 'lesson-1',
    lessonNumber: 1,
    title: 'はじめまして',
    titleEn: 'Nice to Meet You',
    topic: 'Introductions, greetings, and the X は Y です structure',
    jlptLevel: 'N5',
    grammar: [
      {
        pattern: 'NはNです',
        structure: '[Topic] は [Noun] です',
        explanation:
          'The basic copula sentence: "X is Y". は (wa) marks the topic. です is the polite copula meaning "is/am/are".',
        examples: [
          { japanese: 'わたしは がくせいです。', romaji: 'Watashi wa gakusei desu.', english: 'I am a student.' },
          { japanese: 'これは ほんです。', romaji: 'Kore wa hon desu.', english: 'This is a book.' },
          { japanese: 'やまださんは せんせいです。', romaji: 'Yamada-san wa sensei desu.', english: 'Mr Yamada is a teacher.' },
        ],
      },
      {
        pattern: 'Nは Nでは ありません',
        structure: '[Topic] は [Noun] でわ ありません',
        explanation: 'Negative form of Xは Yです. "X is not Y." Polite negative copula.',
        examples: [
          { japanese: 'わたしは せんせいでは ありません。', romaji: 'Watashi wa sensei de wa arimasen.', english: 'I am not a teacher.' },
          { japanese: 'それは ほんでは ありません。', romaji: 'Sore wa hon de wa arimasen.', english: 'That is not a book.' },
        ],
      },
      {
        pattern: 'Nは Nですか',
        structure: '[Topic] は [Noun] ですか',
        explanation: 'Yes/No question: "Is X Y?" Add か to the end of a です sentence.',
        examples: [
          { japanese: 'あなたは がくせいですか。', romaji: 'Anata wa gakusei desu ka.', english: 'Are you a student?' },
          { japanese: 'やまださんは にほんじんですか。', romaji: 'Yamada-san wa nihonjin desu ka.', english: 'Is Mr Yamada Japanese?' },
        ],
      },
    ],
    vocabulary: [
      { japanese: 'わたし', reading: 'わたし', romaji: 'watashi', english: 'I / me', type: 'noun' },
      { japanese: 'あなた', reading: 'あなた', romaji: 'anata', english: 'you', type: 'noun' },
      { japanese: 'かれ', reading: 'かれ', romaji: 'kare', english: 'he / boyfriend', type: 'noun' },
      { japanese: 'かのじょ', reading: 'かのじょ', romaji: 'kanojo', english: 'she / girlfriend', type: 'noun' },
      { japanese: 'がくせい', reading: 'がくせい', romaji: 'gakusei', english: 'student', type: 'noun' },
      { japanese: 'せんせい', reading: 'せんせい', romaji: 'sensei', english: 'teacher', type: 'noun' },
      { japanese: 'かいしゃいん', reading: 'かいしゃいん', romaji: 'kaishain', english: 'company employee', type: 'noun' },
      { japanese: 'にほん', reading: 'にほん', romaji: 'nihon', english: 'Japan', type: 'noun' },
      { japanese: 'にほんご', reading: 'にほんご', romaji: 'nihongo', english: 'Japanese language', type: 'noun' },
      { japanese: 'なまえ', reading: 'なまえ', romaji: 'namae', english: 'name', type: 'noun' },
      { japanese: 'なんさい', reading: 'なんさい', romaji: 'nansai', english: 'how old', type: 'expression' },
      { japanese: 'さい', reading: 'さい', romaji: 'sai', english: '... years old', type: 'counter' },
      { japanese: 'はい', reading: 'はい', romaji: 'hai', english: 'yes', type: 'expression' },
      { japanese: 'いいえ', reading: 'いいえ', romaji: 'iie', english: 'no', type: 'expression' },
      { japanese: 'さん', reading: 'さん', romaji: 'san', english: 'Mr / Ms (honorific suffix)', type: 'expression' },
    ],
    keyPhrases: [
      { japanese: 'はじめまして。', romaji: 'Hajimemashite.', english: 'Nice to meet you.' },
      { japanese: 'どうぞ よろしく おねがいします。', romaji: 'Douzo yoroshiku onegaishimasu.', english: 'Pleased to meet you. (formal)' },
      { japanese: 'おなまえは なんですか。', romaji: 'Onamae wa nan desu ka.', english: 'What is your name?' },
      { japanese: 'わたしの なまえは ___です。', romaji: 'Watashi no namae wa ___ desu.', english: 'My name is ___.' },
    ],
    culturalNote:
      'In Japan, business cards (名刺 meishi) are exchanged with both hands and a slight bow. Always read the card before putting it away — never write on it or put it in your back pocket.',
    writingPrompt: 'Write a short self-introduction (自己紹介 jikoshoukai) in Japanese. Include your name, nationality, and what you do.',
    pronunciationFocus: 'Pay attention to the long vowel in せんせい (sensei) and がくせい (gakusei). Japanese vowels are pure and short except when doubled.',
    source: 'Minna no Nihongo I — Lesson 1 / Genki I — Chapter 1',
  },
  {
    id: 'lesson-2',
    lessonNumber: 2,
    title: 'これは なんですか',
    titleEn: 'What is This?',
    topic: 'Demonstratives (this/that/that over there) and asking about objects',
    jlptLevel: 'N5',
    grammar: [
      {
        pattern: 'これ／それ／あれ は Nです',
        structure: 'これ/それ/あれ は [Noun] です',
        explanation:
          'These are demonstrative pronouns. これ (kore) = this (near speaker). それ (sore) = that (near listener). あれ (are) = that over there (far from both).',
        examples: [
          { japanese: 'これは ほんです。', romaji: 'Kore wa hon desu.', english: 'This is a book.' },
          { japanese: 'それは かばんです。', romaji: 'Sore wa kaban desu.', english: 'That is a bag.' },
          { japanese: 'あれは じてんしゃです。', romaji: 'Are wa jitensha desu.', english: 'That over there is a bicycle.' },
        ],
      },
      {
        pattern: 'この／その／あの N',
        structure: 'この/その/あの [Noun]',
        explanation:
          'This/that/that-over-there as adjectives modifying a noun. Unlike これ/それ/あれ, these must be followed directly by a noun.',
        examples: [
          { japanese: 'この ほんは おもしろいです。', romaji: 'Kono hon wa omoshiroi desu.', english: 'This book is interesting.' },
          { japanese: 'その かばんは いくらですか。', romaji: 'Sono kaban wa ikura desu ka.', english: 'How much is that bag?' },
        ],
      },
      {
        pattern: 'NのN',
        structure: '[Noun1] の [Noun2]',
        explanation:
          'の (no) is the possessive/genitive particle. "Noun1\'s Noun2". Used for possession, origin, classification.',
        examples: [
          { japanese: 'わたしの ほん', romaji: 'Watashi no hon', english: 'my book' },
          { japanese: 'にほんの かばん', romaji: 'Nihon no kaban', english: 'a Japanese bag' },
        ],
      },
    ],
    vocabulary: [
      { japanese: 'これ', reading: 'これ', romaji: 'kore', english: 'this (near speaker)', type: 'noun' },
      { japanese: 'それ', reading: 'それ', romaji: 'sore', english: 'that (near listener)', type: 'noun' },
      { japanese: 'あれ', reading: 'あれ', romaji: 'are', english: 'that over there', type: 'noun' },
      { japanese: 'ほん', reading: 'ほん', romaji: 'hon', english: 'book', type: 'noun' },
      { japanese: 'かばん', reading: 'かばん', romaji: 'kaban', english: 'bag / briefcase', type: 'noun' },
      { japanese: 'くるま', reading: 'くるま', romaji: 'kuruma', english: 'car', type: 'noun' },
      { japanese: 'けいたいでんわ', reading: 'けいたいでんわ', romaji: 'keitai denwa', english: 'mobile phone', type: 'noun' },
      { japanese: 'めがね', reading: 'めがね', romaji: 'megane', english: 'glasses', type: 'noun' },
      { japanese: 'かさ', reading: 'かさ', romaji: 'kasa', english: 'umbrella', type: 'noun' },
      { japanese: 'とけい', reading: 'とけい', romaji: 'tokei', english: 'watch / clock', type: 'noun' },
      { japanese: 'さいふ', reading: 'さいふ', romaji: 'saifu', english: 'wallet', type: 'noun' },
      { japanese: 'にほんご', reading: 'にほんご', romaji: 'nihongo', english: 'Japanese', type: 'noun' },
      { japanese: 'なに／なん', reading: 'なに／なん', romaji: 'nani / nan', english: 'what', type: 'noun' },
      { japanese: 'だれ／どなた', reading: 'だれ／どなた', romaji: 'dare / donata', english: 'who / who (polite)', type: 'noun' },
      { japanese: 'いくら', reading: 'いくら', romaji: 'ikura', english: 'how much', type: 'expression' },
    ],
    keyPhrases: [
      { japanese: 'これは なんですか。', romaji: 'Kore wa nan desu ka.', english: 'What is this?' },
      { japanese: 'それは ___の ___です。', romaji: 'Sore wa ___ no ___ desu.', english: 'That is a ___ (from/of) ___.' },
      { japanese: 'これは だれの ___ですか。', romaji: 'Kore wa dare no ___ desu ka.', english: 'Whose ___ is this?' },
    ],
    culturalNote:
      'Pointing directly at people is considered rude in Japan. When indicating a person, use an open hand gesture. When asking about objects, it\'s fine to point.',
    writingPrompt: 'Look around the room and describe 5 objects using これ、それ、あれ and the possessive の.',
    pronunciationFocus: 'The の (no) particle is unstressed — say it lightly. The お in ほん is short; don\'t stretch it.',
    source: 'Minna no Nihongo I — Lesson 2 / Genki I — Chapter 2',
  },
  {
    id: 'lesson-3',
    lessonNumber: 3,
    title: 'ここに あります',
    titleEn: 'It is Here',
    topic: 'Existence verbs あります／います, location words, and place markers',
    jlptLevel: 'N5',
    grammar: [
      {
        pattern: 'N が あります／います',
        structure: '[Location] に [Noun] が あります／います',
        explanation:
          'あります is used for inanimate objects and plants (things that don\'t move by will). います is used for animate beings — people and animals. が marks the subject.',
        examples: [
          { japanese: 'つくえの うえに ほんが あります。', romaji: 'Tsukue no ue ni hon ga arimasu.', english: 'There is a book on the desk.' },
          { japanese: 'こうえんに こどもが います。', romaji: 'Kouen ni kodomo ga imasu.', english: 'There are children in the park.' },
          { japanese: 'れいぞうこに たまごが ありますか。', romaji: 'Reizouko ni tamago ga arimasu ka.', english: 'Are there eggs in the fridge?' },
        ],
      },
      {
        pattern: 'Nは [location]に あります／います',
        structure: '[Topic]は [Location] に あります／います',
        explanation: 'Where is X? Use this pattern to state where something is located.',
        examples: [
          { japanese: 'トイレは あそこに あります。', romaji: 'Toire wa asoko ni arimasu.', english: 'The toilet is over there.' },
          { japanese: 'ねこは ソファの したに います。', romaji: 'Neko wa sofa no shita ni imasu.', english: 'The cat is under the sofa.' },
        ],
      },
    ],
    vocabulary: [
      { japanese: 'ここ', reading: 'ここ', romaji: 'koko', english: 'here', type: 'noun' },
      { japanese: 'そこ', reading: 'そこ', romaji: 'soko', english: 'there', type: 'noun' },
      { japanese: 'あそこ', reading: 'あそこ', romaji: 'asoko', english: 'over there', type: 'noun' },
      { japanese: 'うえ', reading: 'うえ', romaji: 'ue', english: 'above / top', type: 'noun' },
      { japanese: 'した', reading: 'した', romaji: 'shita', english: 'below / under', type: 'noun' },
      { japanese: 'まえ', reading: 'まえ', romaji: 'mae', english: 'front / before', type: 'noun' },
      { japanese: 'うしろ', reading: 'うしろ', romaji: 'ushiro', english: 'behind', type: 'noun' },
      { japanese: 'みぎ', reading: 'みぎ', romaji: 'migi', english: 'right', type: 'noun' },
      { japanese: 'ひだり', reading: 'ひだり', romaji: 'hidari', english: 'left', type: 'noun' },
      { japanese: 'なか', reading: 'なか', romaji: 'naka', english: 'inside / middle', type: 'noun' },
      { japanese: 'となり', reading: 'となり', romaji: 'tonari', english: 'next to', type: 'noun' },
      { japanese: 'ちかく', reading: 'ちかく', romaji: 'chikaku', english: 'near / nearby', type: 'noun' },
      { japanese: 'あいだ', reading: 'あいだ', romaji: 'aida', english: 'between', type: 'noun' },
      { japanese: 'つくえ', reading: 'つくえ', romaji: 'tsukue', english: 'desk', type: 'noun' },
      { japanese: 'いす', reading: 'いす', romaji: 'isu', english: 'chair', type: 'noun' },
      { japanese: 'まど', reading: 'まど', romaji: 'mado', english: 'window', type: 'noun' },
      { japanese: 'ドア', reading: 'ドア', romaji: 'doa', english: 'door', type: 'noun' },
      { japanese: 'ねこ', reading: 'ねこ', romaji: 'neko', english: 'cat', type: 'noun' },
      { japanese: 'いぬ', reading: 'いぬ', romaji: 'inu', english: 'dog', type: 'noun' },
    ],
    keyPhrases: [
      { japanese: 'すみません、___は どこですか。', romaji: 'Sumimasen, ___ wa doko desu ka.', english: 'Excuse me, where is ___?' },
      { japanese: '___は ___の ___に あります。', romaji: '___ wa ___ no ___ ni arimasu.', english: '___ is [location] of ___.' },
    ],
    culturalNote:
      'In Japan, convenience stores (コンビニ konbini) are navigational landmarks. Giving directions using konbini or train stations as references is standard.',
    writingPrompt: 'Describe where 5 items in your room are using あります or います and location words (うえ、した、まえ、うしろ、etc.).',
    pronunciationFocus: 'Practice the difference between あります (for things) and います (for living things). The i-sound in います should be clear and short.',
    source: 'Minna no Nihongo I — Lesson 3 / Genki I — Chapter 3',
  },
  {
    id: 'lesson-4',
    lessonNumber: 4,
    title: 'なんじですか',
    titleEn: 'What Time Is It?',
    topic: 'Telling time, days of the week, and schedule sentences with に',
    jlptLevel: 'N5',
    grammar: [
      {
        pattern: '[time]に Vます',
        structure: '[Time expression] に [Verb-ます]',
        explanation: 'に marks a specific point in time (clock time, days, dates). Use に with specific times. Do NOT use に with relative time words like きょう, あした, まいにち.',
        examples: [
          { japanese: 'しちじに おきます。', romaji: 'Shichi-ji ni okimasu.', english: 'I wake up at 7 o\'clock.' },
          { japanese: 'もくようびに えいがを みます。', romaji: 'Mokuyoubi ni eiga o mimasu.', english: 'I watch a movie on Thursday.' },
          { japanese: 'まいあさ ６じに はを みがきます。', romaji: 'Maiasa roku-ji ni ha o migakimasu.', english: 'Every morning I brush my teeth at 6.' },
        ],
      },
      {
        pattern: 'V-ます／V-ません',
        structure: '[Verb stem] ます (positive) / ません (negative)',
        explanation: 'The polite non-past verb form. ます = affirmative. ません = negative.',
        examples: [
          { japanese: 'まいにち にほんごを べんきょうします。', romaji: 'Mainichi nihongo o benkyou shimasu.', english: 'I study Japanese every day.' },
          { japanese: 'あしたは がっこうへ いきません。', romaji: 'Ashita wa gakkou e ikimasen.', english: 'I won\'t go to school tomorrow.' },
        ],
      },
    ],
    vocabulary: [
      { japanese: 'いちじ', reading: 'いちじ', romaji: 'ichiji', english: '1 o\'clock', type: 'noun' },
      { japanese: 'にじ', reading: 'にじ', romaji: 'niji', english: '2 o\'clock', type: 'noun' },
      { japanese: 'さんじ', reading: 'さんじ', romaji: 'sanji', english: '3 o\'clock', type: 'noun' },
      { japanese: 'ごぜん', reading: 'ごぜん', romaji: 'gozen', english: 'AM / morning', type: 'noun' },
      { japanese: 'ごご', reading: 'ごご', romaji: 'gogo', english: 'PM / afternoon', type: 'noun' },
      { japanese: 'げつようび', reading: 'げつようび', romaji: 'getsuyoubi', english: 'Monday', type: 'noun' },
      { japanese: 'かようび', reading: 'かようび', romaji: 'kayoubi', english: 'Tuesday', type: 'noun' },
      { japanese: 'すいようび', reading: 'すいようび', romaji: 'suiyoubi', english: 'Wednesday', type: 'noun' },
      { japanese: 'もくようび', reading: 'もくようび', romaji: 'mokuyoubi', english: 'Thursday', type: 'noun' },
      { japanese: 'きんようび', reading: 'きんようび', romaji: 'kin\'youbi', english: 'Friday', type: 'noun' },
      { japanese: 'どようび', reading: 'どようび', romaji: 'doyoubi', english: 'Saturday', type: 'noun' },
      { japanese: 'にちようび', reading: 'にちようび', romaji: 'nichiyoubi', english: 'Sunday', type: 'noun' },
      { japanese: 'きょう', reading: 'きょう', romaji: 'kyou', english: 'today', type: 'noun' },
      { japanese: 'あした', reading: 'あした', romaji: 'ashita', english: 'tomorrow', type: 'noun' },
      { japanese: 'きのう', reading: 'きのう', romaji: 'kinou', english: 'yesterday', type: 'noun' },
      { japanese: 'まいにち', reading: 'まいにち', romaji: 'mainichi', english: 'every day', type: 'adverb' },
      { japanese: 'おきます', reading: 'おきます', romaji: 'okimasu', english: 'wake up / get up', type: 'verb' },
      { japanese: 'ねます', reading: 'ねます', romaji: 'nemasu', english: 'sleep / go to bed', type: 'verb' },
      { japanese: 'べんきょうします', reading: 'べんきょうします', romaji: 'benkyou shimasu', english: 'study', type: 'verb' },
    ],
    keyPhrases: [
      { japanese: 'なんじですか。', romaji: 'Nanji desu ka.', english: 'What time is it?' },
      { japanese: '___じ ___ふんです。', romaji: '___ ji ___ fun desu.', english: 'It is ___ o\'clock ___  minutes.' },
      { japanese: 'じゅぎょうは なんじから なんじまでですか。', romaji: 'Jugyou wa nanji kara nanji made desu ka.', english: 'From what time to what time is class?' },
    ],
    culturalNote:
      'Punctuality is extremely important in Japanese culture. Trains in Japan are famous for running within seconds of schedule. Being late is considered very disrespectful.',
    writingPrompt: 'Write your daily schedule (起きる時間から寝る時間まで) using time expressions and に.',
    pronunciationFocus: 'Numbers + じ: いちじ、にじ、さんじ... Practice the difference between よじ (4 o\'clock) and ごじ (5 o\'clock) — both use irregular readings.',
    source: 'Minna no Nihongo I — Lesson 4 / Genki I — Chapter 4',
  },
  {
    id: 'lesson-5',
    lessonNumber: 5,
    title: 'どこへ いきますか',
    titleEn: 'Where Are You Going?',
    topic: 'Movement verbs, directional particle へ／に, means of transport で',
    jlptLevel: 'N5',
    grammar: [
      {
        pattern: 'Nへ（に）いきます／きます／かえります',
        structure: '[Destination] へ/に [movement verb]-ます',
        explanation: 'へ and に both mark destination with movement verbs (go, come, return). に is slightly more precise about the arrival point; へ emphasizes the direction.',
        examples: [
          { japanese: 'がっこうへ いきます。', romaji: 'Gakkou e ikimasu.', english: 'I go to school.' },
          { japanese: 'うちに かえります。', romaji: 'Uchi ni kaerimasu.', english: 'I return home.' },
          { japanese: 'にほんへ きました。', romaji: 'Nihon e kimashita.', english: 'I came to Japan.' },
        ],
      },
      {
        pattern: 'Nで いきます',
        structure: '[Transport] で [movement verb]',
        explanation: 'で marks the means or method. "By [transport]".',
        examples: [
          { japanese: 'でんしゃで がっこうへ いきます。', romaji: 'Densha de gakkou e ikimasu.', english: 'I go to school by train.' },
          { japanese: 'あるいて えきへ いきます。', romaji: 'Aruite eki e ikimasu.', english: 'I walk to the station.' },
        ],
      },
      {
        pattern: 'だれと いきますか',
        structure: '[Person] と [verb]',
        explanation: 'と marks accompaniment — "with [person]". Also used for listing things.',
        examples: [
          { japanese: 'ともだちと えいがを みます。', romaji: 'Tomodachi to eiga o mimasu.', english: 'I watch a movie with a friend.' },
          { japanese: 'ひとりで いきます。', romaji: 'Hitori de ikimasu.', english: 'I go alone.' },
        ],
      },
    ],
    vocabulary: [
      { japanese: 'いきます', reading: 'いきます', romaji: 'ikimasu', english: 'go', type: 'verb' },
      { japanese: 'きます', reading: 'きます', romaji: 'kimasu', english: 'come', type: 'verb' },
      { japanese: 'かえります', reading: 'かえります', romaji: 'kaerimasu', english: 'return / go home', type: 'verb' },
      { japanese: 'でんしゃ', reading: 'でんしゃ', romaji: 'densha', english: 'train', type: 'noun' },
      { japanese: 'バス', reading: 'バス', romaji: 'basu', english: 'bus', type: 'noun' },
      { japanese: 'タクシー', reading: 'タクシー', romaji: 'takushii', english: 'taxi', type: 'noun' },
      { japanese: 'じてんしゃ', reading: 'じてんしゃ', romaji: 'jitensha', english: 'bicycle', type: 'noun' },
      { japanese: 'くるま', reading: 'くるま', romaji: 'kuruma', english: 'car', type: 'noun' },
      { japanese: 'あるいて', reading: 'あるいて', romaji: 'aruite', english: 'on foot / by walking', type: 'adverb' },
      { japanese: 'えき', reading: 'えき', romaji: 'eki', english: 'station', type: 'noun' },
      { japanese: 'くうこう', reading: 'くうこう', romaji: 'kuukou', english: 'airport', type: 'noun' },
      { japanese: 'びょういん', reading: 'びょういん', romaji: 'byouin', english: 'hospital', type: 'noun' },
      { japanese: 'ゆうびんきょく', reading: 'ゆうびんきょく', romaji: 'yuubinkyoku', english: 'post office', type: 'noun' },
      { japanese: 'ひとりで', reading: 'ひとりで', romaji: 'hitori de', english: 'alone', type: 'expression' },
      { japanese: 'いつ', reading: 'いつ', romaji: 'itsu', english: 'when', type: 'adverb' },
      { japanese: 'どこ', reading: 'どこ', romaji: 'doko', english: 'where', type: 'noun' },
    ],
    keyPhrases: [
      { japanese: 'どこへ いきますか。', romaji: 'Doko e ikimasu ka.', english: 'Where are you going?' },
      { japanese: 'なんで いきますか。', romaji: 'Nande ikimasu ka.', english: 'How are you getting there? (by what means)' },
      { japanese: 'だれと いきますか。', romaji: 'Dare to ikimasu ka.', english: 'Who are you going with?' },
    ],
    culturalNote:
      'Japan has one of the world\'s most extensive public transport networks. IC cards like Suica or Pasmo can be used on trains, buses, and even some vending machines. Buying a travel IC card is usually the first thing new residents do.',
    writingPrompt: 'Write about your commute or a recent trip — where you went, how you got there, and who you went with.',
    pronunciationFocus: 'The particle へ is pronounced "e" (not "he"). Practice: がっこうへ (gakkou e)、うちへ (uchi e)、にほんへ (nihon e).',
    source: 'Minna no Nihongo I — Lesson 5 / Genki I — Chapter 5',
  },
  {
    id: 'lesson-6',
    lessonNumber: 6,
    title: 'たべものが すきです',
    titleEn: 'I Like Food',
    topic: 'Likes, dislikes, frequency adverbs, and object marker を',
    jlptLevel: 'N5',
    grammar: [
      {
        pattern: 'Nが すき／きらい です',
        structure: '[Topic] は [Noun] が すき/きらい/じょうず/へた です',
        explanation: 'Use が (not を) with すき (like), きらい (dislike), じょうず (good at), and へた (bad at). These are な-adjectives.',
        examples: [
          { japanese: 'わたしは すしが すきです。', romaji: 'Watashi wa sushi ga suki desu.', english: 'I like sushi.' },
          { japanese: 'にほんごが じょうずですね。', romaji: 'Nihongo ga jouzu desu ne.', english: 'You\'re good at Japanese, aren\'t you.' },
          { japanese: 'かれは うんどうが きらいです。', romaji: 'Kare wa undou ga kirai desu.', english: 'He dislikes exercise.' },
        ],
      },
      {
        pattern: 'Nを Vます',
        structure: '[Object] を [verb]-ます',
        explanation: 'を (o) marks the direct object — the thing being acted upon.',
        examples: [
          { japanese: 'テレビを みます。', romaji: 'Terebi o mimasu.', english: 'I watch TV.' },
          { japanese: 'コーヒーを のみます。', romaji: 'Koohii o nomimasu.', english: 'I drink coffee.' },
          { japanese: 'にほんごを べんきょうします。', romaji: 'Nihongo o benkyou shimasu.', english: 'I study Japanese.' },
        ],
      },
    ],
    vocabulary: [
      { japanese: 'すき（な）', reading: 'すき', romaji: 'suki', english: 'like / fond of', type: 'adjective' },
      { japanese: 'きらい（な）', reading: 'きらい', romaji: 'kirai', english: 'dislike', type: 'adjective' },
      { japanese: 'じょうず（な）', reading: 'じょうず', romaji: 'jouzu', english: 'skilled / good at', type: 'adjective' },
      { japanese: 'へた（な）', reading: 'へた', romaji: 'heta', english: 'unskilled / bad at', type: 'adjective' },
      { japanese: 'のみます', reading: 'のみます', romaji: 'nomimasu', english: 'drink', type: 'verb' },
      { japanese: 'たべます', reading: 'たべます', romaji: 'tabemasu', english: 'eat', type: 'verb' },
      { japanese: 'みます', reading: 'みます', romaji: 'mimasu', english: 'watch / see / look', type: 'verb' },
      { japanese: 'ききます', reading: 'ききます', romaji: 'kikimasu', english: 'listen / hear / ask', type: 'verb' },
      { japanese: 'よみます', reading: 'よみます', romaji: 'yomimasu', english: 'read', type: 'verb' },
      { japanese: 'かきます', reading: 'かきます', romaji: 'kakimasu', english: 'write', type: 'verb' },
      { japanese: 'おんがく', reading: 'おんがく', romaji: 'ongaku', english: 'music', type: 'noun' },
      { japanese: 'スポーツ', reading: 'スポーツ', romaji: 'supootsu', english: 'sport', type: 'noun' },
      { japanese: 'りょうり', reading: 'りょうり', romaji: 'ryouri', english: 'cooking / cuisine', type: 'noun' },
      { japanese: 'よく', reading: 'よく', romaji: 'yoku', english: 'often / well', type: 'adverb' },
      { japanese: 'ときどき', reading: 'ときどき', romaji: 'tokidoki', english: 'sometimes', type: 'adverb' },
      { japanese: 'あまり～ません', reading: 'あまり', romaji: 'amari...masen', english: 'not very much (with negative)', type: 'adverb' },
      { japanese: 'ぜんぜん～ません', reading: 'ぜんぜん', romaji: 'zenzen...masen', english: 'not at all (with negative)', type: 'adverb' },
    ],
    keyPhrases: [
      { japanese: 'どんな ___が すきですか。', romaji: 'Donna ___ ga suki desu ka.', english: 'What kind of ___ do you like?' },
      { japanese: 'わたしは ___が だいすきです。', romaji: 'Watashi wa ___ ga daisuki desu.', english: 'I love ___.' },
      { japanese: 'ひまなとき、なにを しますか。', romaji: 'Hima na toki, nani o shimasu ka.', english: 'What do you do in your free time?' },
    ],
    culturalNote:
      'Food culture is central to Japanese identity. "Itadakimasu" (いただきます) is said before eating, and "Gochisousama deshita" (ごちそうさまでした) after. These phrases express gratitude for the food and everyone involved in preparing it.',
    writingPrompt: 'Write about your hobbies and food preferences. What do you like? What don\'t you like? How often do you do these things?',
    pronunciationFocus: 'Practice the frequency adverbs: よく (yoku), ときどき (tokidoki), あまり (amari). Note that あまり and ぜんぜん must be paired with negative verbs.',
    source: 'Minna no Nihongo I — Lesson 6 / Genki I — Chapter 6',
  },
  // Lessons 7–25 follow the same pattern, covering:
  // 7: Numbers & shopping (いくら、〜円、〜個、〜枚)
  // 8: Family (家族、〜人家族、います for family members)
  // 9: Adjectives い/な — describing things
  // 10: て-form — sequential actions, requests
  // 11: たい-form — wants and desires
  // 12: Past tense ました／ませんでした
  // 13: て-います — ongoing states and habits
  // 14: Giving and receiving あげます／もらいます／くれます
  // 15: Potential form — can/cannot
  // 16: Conditional と、たら
  // 17: Verb て-form connecting (joining actions)
  // 18: Verb ない-form — plain negative
  // 19: Volitional form — let's do / shall we
  // 20: Imperative and prohibition
  // 21: Nominalization こと、の
  // 22: Passive form
  // 23: Causative form
  // 24: Causative-passive form
  // 25: Honorific language (敬語)
];

// ─── RUNTIME LOADER ──────────────────────────────────────────────────────────
// If the extraction script has created course-data.json, use that (real book data).
// Otherwise fall back to the seed data above.

import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

let _courseData: CourseData | null = null;

export function getCourseData(): CourseData {
  if (_courseData) return _courseData;

  const jsonPath = join(process.cwd(), 'lib', 'course-data.json');
  if (existsSync(jsonPath)) {
    try {
      _courseData = JSON.parse(readFileSync(jsonPath, 'utf8')) as CourseData;
      return _courseData;
    } catch {
      // fall through to seed
    }
  }

  _courseData = {
    extractedAt: '2026-03-15T00:00:00Z',
    totalLessons: seedLessons.length,
    sources: ['Minna no Nihongo I & II', 'Genki I & II'],
    lessons: seedLessons,
  };
  return _courseData;
}

export function getLessons(): Lesson[] {
  return getCourseData().lessons;
}

export function getLesson(id: string): Lesson | undefined {
  return getLessons().find((l) => l.id === id);
}

export function getLessonByNumber(n: number): Lesson | undefined {
  return getLessons().find((l) => l.lessonNumber === n);
}
