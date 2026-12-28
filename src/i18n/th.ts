import { en, type Messages } from '@/i18n/en'

/** Names of poker hands, modifiers, special cards, evolutions, contracts, opponents, and classes stay in English, as Thai players know them. */
export const th: Messages = {
  version: (version) => `เวอร์ชัน ${version}`,
  backToMenu: 'กลับเมนูหลัก',
  close: 'ปิด',

  replacedTab: {
    title: 'เกมเปิดอยู่ในแท็บอื่น',
    description: 'เล่นได้ทีละแท็บเท่านั้น ความคืบหน้าของคุณบันทึกไว้แล้ว',
    playHere: 'เล่นในแท็บนี้',
  },

  menu: {
    label: 'เมนูหลัก',
    chooseClass: 'เลือกอาชีพ',
    challengesIgnoreSetup: 'ชาเลนจ์ไม่ใช้อาชีพและเรลิกของคุณ',
    relics: 'เรลิก',
    chooseDifficulty: 'เลือกระดับความยาก',
    chooseChallenge: 'เลือกชาเลนจ์',
    runWillBeLost: 'เกมที่เล่นค้างไว้จะหายไป',
    targets: (first, last) => `เป้าหมาย ${first} ถึง ${last}`,
    completed: '(ผ่านแล้ว)',
    keepRun: 'เก็บเกมเดิมไว้',
    back: 'กลับ',
    continueRun: (round) => `เล่นต่อ (รอบ ${round})`,
    newRun: 'เริ่มเกมใหม่',
    challenges: 'ชาเลนจ์',
    settings: 'ตั้งค่า',
    mostRoundsWon: 'ชนะมากที่สุด (รอบ)',
    profile: (name, className) => `โปรไฟล์: ${name}, ${className}`,
    quests: 'ภารกิจ',
    lockedClass: (name) => `${name} (ยังไม่ปลดล็อก)`,
    unlockClasses: 'ทำภารกิจเพื่อปลดล็อกอาชีพ',
  },

  profiles: {
    title: 'โปรไฟล์',
    welcome: 'คุณชื่ออะไร',
    start: 'เริ่ม',
    count: (count, maximum) => `โปรไฟล์ในเครื่องนี้ ${count}/${maximum}`,
    full: 'ลบโปรไฟล์เดิมก่อน จึงจะสร้างใหม่ได้',
    active: 'กำลังใช้',
    select: 'ใช้',
    selectProfile: (name) => `ใช้ ${name}`,
    rename: 'เปลี่ยนชื่อ',
    renameProfile: (name) => `เปลี่ยนชื่อ ${name}`,
    delete: 'ลบ',
    deleteProfile: (name) => `ลบ ${name}`,
    deleteTitle: (name) => `ลบ ${name}?`,
    deleteWarning: 'เกมที่เล่นค้าง สถิติ ชาเลนจ์ ภารกิจ เหรียญ และเรลิกของโปรไฟล์นี้จะหายไปทั้งหมด และกู้คืนไม่ได้',
    confirmDelete: 'ลบ',
    cancel: 'ยกเลิก',
    newProfile: 'โปรไฟล์ใหม่',
    newName: 'ชื่อใหม่',
    create: 'สร้างและใช้',
    save: 'บันทึก',
    nameRule: (maximum) => `ใช้ได้ 1 ถึง ${maximum} ตัวอักษร`,
    nameTaken: 'มีโปรไฟล์ที่ใช้ชื่อนี้แล้ว',
    runInProgress: (round) => `เล่นค้างที่รอบ ${round}`,
  },

  settings: {
    title: 'ตั้งค่า',
    language: 'ภาษา',
    languageDescription: 'ชื่อมือ ไพ่พิเศษ และเรลิกเป็นภาษาอังกฤษเสมอ',
    sound: 'เสียง',
    soundDescription: 'เพลงและเสียงเอฟเฟกต์',
    volume: 'ระดับเสียง',
    volumes: { master: 'รวม', music: 'เพลง', effects: 'เอฟเฟกต์' },
    reducedMotion: 'ลดการเคลื่อนไหว',
    reducedMotionDescription: 'หยุดฉากหลังที่ขยับและการเคลื่อนที่ของไพ่',
  },

  game: {
    title: 'เล่นเกม',
    round: 'รอบ',
    target: 'เป้า',
    score: 'คะแนน',
    hands: 'เล่นได้',
    discards: 'ทิ้งได้',
    cardsDrawn: 'จั่วไปแล้ว',
    money: 'เงิน',
    hand: 'ไพ่ในมือ',
    selectedCount: (count, isMaximum) => `เลือกแล้ว ${count} ใบ${isMaximum ? ' ครบจำนวนแล้ว' : ''}`,
    playHand: 'เล่นไพ่',
    discard: 'ทิ้งไพ่',
    clear: 'ล้างที่เลือก',
    sortBySuit: 'เรียงตามดอก',
    sortByRank: 'เรียงตามแต้ม',
    nextRound: 'รอบถัดไป',
    continueInEndless: 'เล่นต่อในโหมดไม่รู้จบ',
    newRun: 'เริ่มเกมใหม่',
    replaySeed: 'เล่นซ้ำ seed เดิม',
  },

  sacrifice: {
    button: 'สละไพ่',
    left: (count) => `เหลือ ${count} ครั้ง`,
    evolves: (count) => `วิวัฒน์ ${count} ใบ`,
    used: 'ใช้ไปแล้ว',
    lastPlay: 'ครั้งสุดท้าย',
    cannotEvolve: 'วิวัฒน์ไม่ได้',
    title: (hand) => `สละ ${hand}?`,
    description: 'ใช้สิทธิ์เล่น 1 ครั้งและไม่ได้คะแนน ไพ่ที่วิวัฒน์แล้วยังอยู่ในมือ และมีผลไปจนจบเกมนี้',
    cost: (score, needed, playsLeft) =>
      `เสีย ${score} คะแนน ยังขาดอีก ${needed} และจะเหลือเล่นได้ ${playsLeft} ครั้ง`,
    chooseCards: (count) => `เลือกไพ่ที่จะวิวัฒน์ ${count} ใบ`,
    evolvingCards: (count) => `ไพ่ที่จะวิวัฒน์ ${count} ใบ`,
    chooseEvolution: 'เลือกเส้นทางวิวัฒน์',
    confirm: 'สละไพ่',
    cancel: 'เก็บไว้',
    done: (hand) => `สละ ${hand}`,
    evolved: (count, evolution) => `วิวัฒน์ ${count} ใบ: ${evolution}`,
  },

  errors: {
    cardCount: ({ minSelectedCards, maxSelectedCards }) =>
      `ต้องเลือก ${minSelectedCards} ถึง ${maxSelectedCards} ใบ`,
    noPlays: 'เล่นครบจำนวนครั้งแล้ว',
    noDiscards: 'ทิ้งไพ่ไม่ได้แล้ว',
    unavailable: 'ตอนนี้ยังทำไม่ได้',
  },

  result: {
    roundWon: 'ชนะรอบนี้',
    runWon: 'ชนะทั้งเกม',
    runLost: 'จบเกม',
    summary: (score, target, round) => `รอบ ${round}: ได้ ${score} จาก ${target} คะแนน`,
    earned: (money) => `ได้เงิน $${money}`,
    roundsWon: (count) => `ชนะไปแล้ว ${count} รอบ`,
    continue: 'ไปต่อ',
  },

  table: {
    label: 'โต๊ะไพ่',
    breakdown: 'ที่มาของคะแนน',
    selectedCards: 'ไพ่ที่เลือก',
    playedCards: 'ไพ่ที่เล่น',
    selected: 'ที่เลือก',
    lastPlayed: 'เล่นล่าสุด',
    skip: 'ข้าม',
    empty: 'เลือกไพ่เพื่อดูคะแนน',
    drawOptions: 'ไพ่',
    drawOption: (position, count) => `ไพ่ใบที่ ${position} จาก ${count}`,
    chooseCards: (count) => `เลือกไพ่ ${count} ใบ`,
    cardsChosen: 'ไพ่ใหม่ของคุณ',
    chooseForMe: 'เลือกให้เลย',
  },

  memo: {
    name: 'อัญเชิญเทพแห่งพฤกษา',
    selectFirst: 'เลือกไพ่ก่อนนะ',
    remember: 'จำชุดนี้ไว้เทียบ',
    replace: 'จำชุดนี้แทน',
    recall: 'เลือกชุดที่จำไว้',
    recallHand: (hand, score) => `เลือกชุดที่จำไว้: ${hand} ${score} คะแนน`,
    better: 'ชุดที่เลือกได้มากกว่า',
    worse: 'ชุดที่เลือกได้น้อยกว่า',
    equal: 'ได้คะแนนเท่ากัน',
  },

  effects: {
    addChips: (amount) => `+${amount} ชิป`,
    addMultiplier: (amount) => `ตัวคูณ +${amount}`,
    timesMultiplier: (amount) => `ตัวคูณ ×${amount}`,
    addMoney: (amount) => `+$${amount}`,
    again: 'คิดซ้ำ',
    extraTriggers: (count) => `คิดซ้ำ ${count} ครั้ง`,
  },

  modifierBar: {
    label: 'Modifier',
    empty: 'ยังไม่มี Modifier',
    relic: 'เรลิก:',
    count: (count) => `(นับได้ ${count})`,
    moveLeft: (name) => `ย้าย ${name} ไปทางซ้าย`,
    moveRight: (name) => `ย้าย ${name} ไปทางขวา`,
  },

  reward: {
    title: 'เลือกรางวัล',
    selectOne: 'เลือก 1 อย่าง',
    take: 'รับรางวัล',
    skip: 'ข้าม',
    modifier: 'Modifier',
    specialCard: 'ไพ่พิเศษ',
    handLevel: 'เลเวลมือ',
    handLevelName: (hand, level) => `${hand} เลเวล ${level}`,
    handLevelDescription: (before, after) => `คะแนนพื้นฐานเพิ่มจาก ${before} เป็น ${after}`,
  },

  shop: {
    title: 'ร้านค้า',
    closedTitle: 'ก่อนเริ่มรอบถัดไป',
    sold: 'ขายแล้ว',
    buy: 'ซื้อ',
    buyItem: (name, price) => `ซื้อ ${name} ราคา $${price}`,
    needMoney: (amount) => `ขาดอีก $${amount}`,
    newItems: (price) => (price === 0 ? 'เปลี่ยนสินค้าฟรี' : `เปลี่ยนสินค้า $${price}`),
    withReason: (label, reason) => `${label} (${reason})`,
  },

  contract: {
    title: 'สัญญาเดิมพัน',
    description: 'ไม่รับก็ได้ รับได้ 1 ใบสำหรับรอบถัดไป ถ้าผิดเงื่อนไขจะเสียเงินเดิมพัน',
    terms: (stake, payout) => `วาง $${stake} ได้คืน $${payout}`,
    accept: 'รับ',
    acceptItem: (name, stake) => `รับ ${name} วาง $${stake}`,
    wins: (payout) => `ได้คืน $${payout}`,
    completed: (payout) => `สำเร็จ +$${payout}`,
    failed: (stake) => `ผิดสัญญา เสีย $${stake}`,
  },

  opponent: {
    label: 'คู่ต่อสู้',
    cards: 'ไพ่ของคู่ต่อสู้',
    hiddenCard: 'ไพ่คว่ำ',
    card: (card, isRaise) => (isRaise ? `${card} เพิ่มเป้าหมาย` : card),
    rule: (cards, amount) => `${cards}: เป้า +${amount} ต่อใบ`,
    highest: (target) => `เป้าสูงสุด ${target}`,
    revealed: (name, card, amount) =>
      `${name} หงาย ${card}: ${amount === null ? 'เป้าหมายเท่าเดิม' : `เป้าหมาย +${amount}`}`,
    beaten: (name, money) => `ชนะ ${name} ได้เงิน $${money}`,
    next: (name) => `คู่ต่อสู้รอบหน้า: ${name}`,
    start: (target) => `เริ่มที่เป้า ${target}`,
    howItWorks: 'หงายไพ่ 1 ใบทุกครั้งที่คุณเล่นหรือสละไพ่แล้วยังไม่ชนะรอบ',
    afterSacrifice: (name) => `หลังจากนั้น ${name} จะหงายไพ่ 1 ใบ และเป้าหมายอาจเพิ่มขึ้น`,
  },

  removeCard: {
    title: 'ลบไพ่',
    open: (price) => `ลบไพ่ 1 ใบ $${price}`,
    description: (deckSize, minDeckSize) =>
      `ไพ่จะหายไปจากสำรับจนจบเกมนี้ สำรับมี ${deckSize} ใบ และต้องเหลืออย่างน้อย ${minDeckSize} ใบ`,
    deckTooSmall: (minDeckSize) => `สำรับต้องเหลืออย่างน้อย ${minDeckSize} ใบ`,
    selectCard: 'เลือกไพ่ 1 ใบ',
    confirm: (card, price) => `ลบ ${card} ราคา $${price}`,
  },

  deck: {
    button: 'สำรับ',
    title: 'สำรับของคุณ',
    description: 'ไพ่สีจางคือไพ่ที่จั่วไปแล้ว รอบถัดไปจะกลับมาครบทุกใบ',
    total: 'ทั้งหมด',
    left: 'เหลือให้จั่ว',
    drawn: 'จั่วแล้ว',
    special: 'พิเศษ',
    evolved: 'วิวัฒน์',
    filter: 'เลือกไพ่ที่จะแสดง',
    all: 'ทุกใบ',
    shown: (count) => `แสดงไพ่ ${count} ใบ`,
    noneLeft: 'ไม่เหลือไพ่ให้จั่วในรอบนี้',
    leftOf: (left, total) => `เหลือ ${left} จาก ${total} ใบ`,
    card: (card, isLeft) => (isLeft ? card : `${card} จั่วแล้ว`),
    details: 'รายละเอียดไพ่',
    hint: 'เลือกไพ่เพื่อดูว่าไพ่ใบนั้นทำอะไร',
  },

  guide: {
    button: 'คู่มือ',
    title: 'มือโป๊กเกอร์',
    description: 'เรียงจากมือที่แรงที่สุด คะแนนพื้นฐานคือ ชิป × ตัวคูณ และไพ่ที่ได้คะแนนจะเพิ่มชิปของตัวเอง',
    level: (level) => `เลเวล ${level}`,
    evolves: (count) => `ถ้าสละ จะวิวัฒน์ ${count} ใบ`,
  },

  tutorial: {
    title: 'วิธีเล่น',
    guideDescription: 'กติกาแบบสั้น ๆ และมือโป๊กเกอร์ทั้งหมด',
    progress: (step, total) => `ขั้นที่ ${step} จาก ${total}`,
    skip: 'ข้าม',
    back: 'ย้อนกลับ',
    next: 'ต่อไป',
    start: 'เริ่มเล่น',
    steps: {
      target: {
        title: 'ทำคะแนนให้ถึงเป้า',
        text: ({ playsPerRound }) =>
          `แต่ละรอบเล่นไพ่ได้ ${playsPerRound} ครั้ง คะแนนรวมต้องถึงเป้าก่อนเล่นครบ`,
      },
      cards: {
        title: 'เลือกไพ่',
        text: ({ minSelectedCards, maxSelectedCards }) =>
          `แตะไพ่ ${minSelectedCards} ถึง ${maxSelectedCards} ใบเพื่อจัดเป็นมือโป๊กเกอร์ มือยิ่งแรงยิ่งได้คะแนนมาก`,
      },
      score: {
        title: 'วิธีคิดคะแนน',
        text: () => 'คะแนนคือ ชิป × ตัวคูณ พอเลือกไพ่แล้ว บนโต๊ะจะบอกคะแนนให้ดูก่อนเล่น',
      },
      actions: {
        title: 'เล่น ทิ้ง หรือสละ',
        text: () =>
          'เล่นไพ่เพื่อทำคะแนน หรือทิ้งไพ่เพื่อเปลี่ยนใบใหม่ ส่วนสละไพ่จะใช้สิทธิ์เล่น 1 ครั้งและไม่ได้คะแนน แต่ได้วิวัฒน์ไพ่ไปจนจบเกมนี้',
      },
      rounds: {
        title: 'ชนะให้ครบทุกรอบ',
        text: ({ rounds }) =>
          `ระหว่างรอบ เลือกรางวัลและแวะร้านค้าได้ ชนะครบ ${rounds.length} รอบคือชนะทั้งเกม ส่วนปุ่มคู่มือรูปหนังสือมีมือโป๊กเกอร์ทั้งหมดให้ดู`,
      },
    },
  },

  history: {
    button: 'ประวัติ',
    title: 'ประวัติเกมนี้',
    description: 'ทุกอย่างที่เกิดขึ้นในเกมนี้ เรียงจากล่าสุด',
    round: (round) => `รอบ ${round}`,
    statuses: { active: 'กำลังเล่น', won: 'ชนะ', lost: 'แพ้' },
    kinds: {
      play: 'เล่นไพ่:',
      discard: 'ทิ้งไพ่:',
      evolve: 'สละไพ่:',
      purchase: 'ร้านค้า:',
      reward: 'รางวัล:',
      contract: 'สัญญาเดิมพัน:',
      opponent: 'คู่ต่อสู้:',
      other: 'เกม:',
    },
    empty: 'ยังไม่ได้เล่น',
    discarded: 'ทิ้งไพ่',
    continued: 'ชนะทั้งเกม แล้วเล่นต่อในโหมดไม่รู้จบ',
    reward: (name) => `รางวัล: ${name}`,
    skipped: 'ข้าม',
    levelUp: (hand) => `${hand} เพิ่ม 1 เลเวล`,
    bought: (name, price) => `ซื้อราคา $${price}: ${name}`,
    contractAccepted: (name, stake) => `รับสัญญาเดิมพัน วาง $${stake}: ${name}`,
    newItems: (price) => (price === 0 ? 'เปลี่ยนสินค้าในร้านค้าฟรี' : `เปลี่ยนสินค้าในร้านค้า $${price}`),
    removed: (card, price) => `ลบไพ่ราคา $${price}: ${card}`,
  },

  levelSuffix: (level) => ` เลเวล ${level}`,

  suits: {
    spades: 'โพดำ',
    hearts: 'โพแดง',
    clubs: 'ดอกจิก',
    diamonds: 'ข้าวหลามตัด',
  },

  cardName: (rank, suit, effect) => [effect, rank, suit].filter(Boolean).join(' '),

  handNames: en.handNames,

  handDescriptions: {
    highCard: () => 'ไม่เข้ามืออื่น คิดคะแนนเฉพาะไพ่ที่สูงที่สุด',
    pair: () => 'ไพ่แต้มเดียวกัน 2 ใบ',
    twoPair: () => 'ไพ่คู่ 2 คู่ที่แต้มต่างกัน',
    threeOfAKind: () => 'ไพ่แต้มเดียวกัน 3 ใบ',
    straight: ({ straightSize, straightGaps }) =>
      `ไพ่แต้มเรียงกัน ${straightSize} ใบ ดอกใดก็ได้ A เป็นได้ทั้งแต้มสูงสุดและต่ำสุด${straightGaps > 0 ? ' ข้ามได้ 1 แต้ม' : ''}`,
    flush: ({ flushSize }) => `ไพ่ดอกเดียวกัน ${flushSize} ใบ ไม่ต้องเรียงแต้ม`,
    fullHouse: () => 'ไพ่แต้มเดียวกัน 3 ใบ กับอีกแต้ม 2 ใบ',
    fourOfAKind: () => 'ไพ่แต้มเดียวกัน 4 ใบ',
    straightFlush: ({ flushSize, straightSize, straightGaps }) =>
      `ไพ่แต้มเรียงกัน ${Math.max(flushSize, straightSize)} ใบ ดอกเดียวกันทั้งหมด${straightGaps > 0 ? ' ข้ามได้ 1 แต้ม' : ''}`,
    royalStraightFlush: () => '10, J, Q, K และ A ดอกเดียวกัน',
  },

  difficultyNames: { easy: 'ง่าย', normal: 'ปกติ', hard: 'ยาก' },

  challengeNames: {
    'no-discards': 'ห้ามทิ้งไพ่',
    'small-hand': 'มือเล็ก',
    'no-shop': 'ไม่มีร้านค้า',
    'two-suits': 'สองดอก',
  },

  challengeRules: {
    'no-discards': 'ทิ้งไพ่ไม่ได้',
    'small-hand': 'ถือไพ่ได้ 6 ใบ แทน 8 ใบ',
    'no-shop': 'ไม่ได้เงิน และร้านค้าปิด',
    'two-suits': 'สำรับมีแค่โพดำกับโพแดง',
  },

  enhancementNames: en.enhancementNames,

  enhancementDescriptions: {
    bonus: '+30 ชิปเมื่อได้คะแนน',
    power: 'ตัวคูณ +4 เมื่อได้คะแนน',
    crystal: 'ตัวคูณ ×1.5 เมื่อได้คะแนน',
    echo: 'คิดคะแนนซ้ำอีก 1 ครั้ง',
    wild: 'นับเป็นทุกดอก',
  },

  evolutionNames: en.evolutionNames,

  evolutionDescriptions: {
    power: '+40 ชิปเมื่อได้คะแนน',
    resonance: 'ตัวคูณ ×1.75 เมื่อได้คะแนนพร้อมไพ่แต้มเดียวกันใบอื่น',
    vigil: 'ตัวคูณ ×1.3 ทุกครั้งที่เล่นไพ่โดยยังถือใบนี้ไว้ในมือ',
    tribute: '+$3 เมื่อทิ้งไพ่ใบนี้',
  },

  quests: {
    title: 'ภารกิจ',
    side: 'ภารกิจเสริม',
    completed: (count, total) => `ภารกิจที่สำเร็จ ${count}/${total}`,
    coins: (count) => `${count} เหรียญ`,
    runCoins: (coins) => `ชนะทั้งเกมได้อีกเกมละ ${coins} เหรียญ`,
    spendCoins: 'ใช้เหรียญซื้อเรลิก',
    runWon: 'ชนะทั้งเกม',
    done: 'สำเร็จ',
    reward: (coins) => `+${coins} เหรียญ`,
    unlocks: (name) => `ปลดล็อก ${name}`,
    completedQuest: (name) => `ภารกิจสำเร็จ: ${name}`,
  },

  questNames: {
    strategist: 'เหลือเฟือ',
    merchant: 'ลูกค้าประจำ',
    trickster: 'แหกกฎ',
    'first-wins': 'ก้าวแรก',
    champion: 'แชมป์',
    sacrifices: 'คุ้มที่จะเสีย',
    contracts: 'คำไหนคำนั้น',
    'big-hands': 'มือแข็ง',
    'best-hand': 'ตูมเดียวจบ',
    endless: 'ไปให้ไกลกว่าเดิม',
    'first-duel': 'ดวลครั้งแรก',
    'all-duels': 'ไม่เหลือใครแล้ว',
    'calm-duel': 'ปล่อยวาง',
  },

  questDescriptions: {
    strategist: (goal) => `ชนะ ${goal} รอบโดยเหลือเล่นได้อย่างน้อย 2 ครั้ง`,
    merchant: (goal) => `ซื้อของในร้านค้า ${goal} ชิ้น`,
    trickster: (goal) => `ผ่านชาเลนจ์ ${goal} แบบ`,
    'first-wins': (goal) => `ชนะ ${goal} รอบ`,
    champion: (goal) => `ชนะทั้งเกม ${goal} ครั้ง`,
    sacrifices: (goal) => `สละไพ่ ${goal} ครั้ง`,
    contracts: (goal) => `ทำสัญญาเดิมพันสำเร็จ ${goal} ใบ`,
    'big-hands': (goal) => `เล่น Straight หรือมือที่ใหญ่กว่า ${goal} ครั้ง`,
    'best-hand': (goal) => `ทำ ${goal.toLocaleString('en')} คะแนนขึ้นไปในการเล่นครั้งเดียว`,
    endless: (goal) => `ชนะรอบ ${goal} ในโหมดไม่รู้จบ`,
    'first-duel': () => 'ชนะคู่ต่อสู้ 1 ครั้ง',
    'all-duels': (goal) => `ชนะคู่ต่อสู้ครบทั้ง ${goal} คน`,
    'calm-duel': () => 'ชนะ Past Self โดยเป้าหมายไม่เพิ่มขึ้นเลย',
  },

  story: {
    title: 'เนื้อเรื่อง',
    intro: 'คุณตื่นขึ้นในป่าอันเงียบสงบ จำชีวิตก่อนหน้านี้ไม่ได้เลย สไลม์สวมหมวกทรงสูงกำลังรอคุณอยู่พร้อมไพ่หนึ่งสำรับ',
    chapter: (number, name) => `${number}. ${name}`,
    locked: 'ยังไม่ปลดล็อก',
    current: 'ภารกิจปัจจุบัน',
    goal: 'เป้าหมาย',
    reward: 'รางวัล',
    goToChallenges: 'ไปยังชาเลนจ์',
    completedChapter: (number, name) => `จบบทที่ ${number}: ${name}`,
    readInQuests: 'อ่านเนื้อเรื่องได้ในหน้าภารกิจ',
    relic: (name) => `ได้เรลิก ${name}`,
  },

  chapterNames: {
    awakening: 'ตื่น',
    sacrifice: 'สิ่งที่ต้องเสีย',
    promise: 'คำสัญญา',
    'ruined-city': 'ซากเมือง',
    'past-life': 'ชีวิตก่อน',
    'last-bet': 'เดิมพันสุดท้าย',
    'other-chair': 'เก้าอี้อีกตัว',
  },

  chapterGoals: {
    awakening: (goal) => `ชนะ ${goal} รอบ`,
    sacrifice: (goal) => `สละไพ่ ${goal} ครั้ง`,
    promise: (goal) => `ทำสัญญาเดิมพันสำเร็จ ${goal} ใบ`,
    'ruined-city': (goal) => `ชนะทั้งเกม ${goal} ครั้ง`,
    'past-life': (goal) => `ผ่านชาเลนจ์ ${goal} แบบ`,
    'last-bet': (goal) => `ชนะครบ ${goal} รอบในเกมเดียวที่ระดับยาก`,
    'other-chair': (goal) => `จบเรื่องของทุกคลาสให้ครบ ${goal} ตอน`,
  },

  chapterStories: {
    awakening:
      'สไลม์โค้งคำนับแล้วรวบไพ่ขึ้นมา “ไพ่ทุกใบมีเสี้ยววิญญาณอยู่ข้างใน” มันบอก “พวกเขากำลังรอวันที่จะได้เกิดอีกครั้ง” ไพ่ใบหนึ่งอุ่นอยู่ในมือคุณ ราวกับว่ามันรู้จักคุณ สไลม์สังเกตเห็น แต่ไม่พูดอะไร',
    sacrifice:
      'คุณยอมสละไพ่มือดี แสงของมันค่อย ๆ ซึมลงไปในไพ่ ไพ่ใบหนึ่งกระซิบชื่อใครบางคน ไม่ใช่ชื่อที่คุณใช้อยู่ตอนนี้ แต่คุณกลับหันไปตามเสียงเรียก “วิญญาณจำได้เสมอ” สไลม์พูด “ถึงเจ้าตัวจะลืมไปแล้วก็ตาม”',
    promise:
      'เหล่าวิญญาณจดสัญญาทุกฉบับไว้ในสมุดเก่าเล่มหนึ่ง และคืนนี้พวกเขายอมให้คุณเปิดอ่าน มีคนเคยทำสัญญาแบบนี้มาก่อนคุณนานแล้ว และวางเดิมพันสูงที่สุดทุกครั้ง หน้าสุดท้ายไม่มีชื่อเขียนไว้ มีเพียงสิ่งที่ใช้เดิมพัน นั่นคือเมืองทั้งเมือง',
    'ruined-city':
      'ชัยชนะของคุณเปิดทางไปสู่เมืองที่ไม่มีผู้คน นาฬิกาทุกเรือนหยุดเดินในเวลาเดียวกัน กลางลานเมืองมีโต๊ะไพ่ตัวหนึ่ง ไพ่มือสุดท้ายยังวางอยู่บนนั้น “เดิมพันครั้งเดียวตัดสินทุกอย่าง” สไลม์พูด คุณมองไพ่ของฝ่ายที่แพ้ แล้วก็เข้าใจว่าทำไมถึงเล่นแบบนั้น',
    'past-life':
      'ความทรงจำกลับมาในคราวเดียว ทั้งโต๊ะตัวนั้น ฝูงชน และไพ่อีกหนึ่งมือ คนคนนั้นคือคุณเอง คุณเดิมพันเมืองทั้งเมืองแล้วแพ้ วิญญาณในสำรับนี้คือผู้คนที่เคยเชื่อใจคุณ “ข้าดูแลพวกเขาไว้” สไลม์พูด “แล้วรอให้เจ้ากลับมา”',
    'last-bet':
      'คุณนั่งลงบนเก้าอี้ตัวเดิม คราวนี้คุณรู้แล้วว่าต้องแลกด้วยอะไร เมื่อไพ่มือสุดท้ายวางลง ทั้งสำรับก็เบาขึ้น วิญญาณออกจากไพ่ทีละดวงแล้วเดินกลับบ้าน นาฬิกาเริ่มเดินอีกครั้ง สไลม์แตะปีกหมวกแล้วสับไพ่สำรับใหม่ “อีกสักเกมไหม” มันถาม “คราวนี้เล่นกันสนุก ๆ”',
    'other-chair':
      'คุณวางเรื่องของทั้งหกคนเรียงกันบนโต๊ะ แม่น้ำ ไพ่เปล่า ไพ่ที่ถูกคว่ำลง และหมวกหนึ่งใบ คุณมองเก้าอี้ฝั่งตรงข้าม สไลม์ถอดหมวกออกเป็นครั้งแรก “เจ้าขอให้ข้าชนะ” มันพูด “แล้วขอให้ข้าไม่บอก ถ้าเจ้าเลือกที่จะลืม” คุณถามว่าทำไมถึงรออยู่คนเดียวนานขนาดนั้น มันเลื่อนสมุดเก่ามาให้ หน้าสุดท้ายที่เคยไม่มีชื่อ ตอนนี้มีชื่อของคุณเขียนอยู่ “เพราะต้องมีใครสักคนจำได้”',
  },

  classStory: {
    title: 'เรื่องของแต่ละคลาส',
    description: 'แต่ละคลาสคือคนหนึ่งในเมืองนั้น เล่นคลาสไหนก็จะได้รู้ว่าเขาเห็นอะไร ไม่นับชาเลนจ์',
    completed: (className, scene) => `${className}: ${scene}`,
    scenes: (count, total) => `${count}/${total} ฉาก`,
    firstGoal: (goal, className) => `ชนะ ${goal} รอบด้วย ${className}`,
    secondGoals: {
      wanderer: (goal) => `ชนะทั้งเกม ${goal} ครั้งด้วย Wanderer`,
      gambler: (goal) => `ทำสัญญาเดิมพันสำเร็จ ${goal} ใบด้วย Gambler`,
      alchemist: (goal) => `วิวัฒน์ไพ่ ${goal} ใบด้วย Alchemist`,
      strategist: (goal) => `ชนะ ${goal} รอบโดยเหลือเล่นได้อย่างน้อย 2 ครั้งด้วย Strategist`,
      merchant: (goal) => `ซื้อของในร้านค้า ${goal} ชิ้นด้วย Merchant`,
      trickster: (goal) => `เล่น Straight, Flush หรือ Straight Flush ${goal} ครั้งด้วย Trickster`,
    },
  },

  classChapterNames: {
    'wanderer-1': 'คนแปลกหน้า',
    'wanderer-2': 'รอยน้ำ',
    'gambler-1': 'เก้าอี้ข้าง ๆ',
    'gambler-2': 'ไพ่ที่ไม่ได้ลง',
    'alchemist-1': 'หมึกกับกระดาษ',
    'alchemist-2': 'ไพ่เปล่า',
    'strategist-1': 'แผนที่บนโต๊ะ',
    'strategist-2': 'ตาเดินสุดท้าย',
    'merchant-1': 'สมุดบัญชี',
    'merchant-2': 'หมวกหนึ่งใบ',
    'trickster-1': 'มือที่เร็วกว่า',
    'trickster-2': 'เกมที่ไม่มีคนโกง',
  },

  classChapterStories: {
    'wanderer-1': '“ข้าไม่ใช่คนเมืองนี้” เสียงหนึ่งในไพ่บอก “แค่แวะพักคืนเดียว แล้วคืนนั้นก็ไม่เคยจบ”',
    'wanderer-2':
      'เขาจำได้แล้วว่ารีบมาเพราะอะไร แม่น้ำข้างหลังเขากำลังเอ่อขึ้น หมู่บ้านที่น้ำผ่านไปยังมีคนอยู่ครบ แต่ไม่มีใครจำชื่อตัวเองได้ “ข้ามาเตือนคนทั้งเมือง” เขาพูด “แต่มีคนเดียวที่เชื่อข้า คือเจ้า”',
    'gambler-1': '“คืนนั้นข้านั่งข้างเจ้า” เธอหัวเราะ “ข้าเสียทุกอย่างเพราะเจ้า แต่ก็ยังเป็นเกมที่สวยที่สุดที่ข้าเคยเห็น”',
    'gambler-2': 'เธอหยุดหัวเราะ “ข้าเห็นไพ่ในมือเจ้า เจ้ามีไพ่ที่ชนะ แล้วเจ้าก็คว่ำมันลง”',
    'alchemist-1': 'กลิ่นหมึกลอยขึ้นมาจากไพ่ “สำรับนี้ฝีมือข้าเอง” ชายชราพูดอย่างภูมิใจ “ข้าแค่จำไม่ได้ว่าใครสั่งทำ”',
    'alchemist-2':
      'เขาจำใบสั่งได้แล้ว ไพ่เปล่าห้าสิบสองใบ หนาพอให้วิญญาณอาศัย และน้ำต้องซึมไม่ถึง ลงวันที่ไว้เจ็ดวันก่อนการเดิมพัน ลายมือนั้นเป็นของคุณ',
    'strategist-1': '“กำแพงสูงไม่พอ เรือก็มีไม่พอ” เธอยังคำนวณไม่หยุด แม้จะจำไม่ได้แล้วว่าคำนวณไปเพื่ออะไร',
    'strategist-2':
      'ตัวเลขทุกตัวบอกว่าช่วยได้แค่ครึ่งเมือง คุณถามเธอว่ามีทางไหนที่ไม่ต้องเลือกคนไหม เธอตอบว่ามีทางเดียว และคนที่ทำจะถูกเกลียดไปตลอดกาล คุณขอบคุณเธอ แล้วเดินไปที่โต๊ะไพ่',
    'merchant-1': '“ข้าจำหน้าลูกค้าไม่ได้ แต่จำได้ทุกยอด” เขาเปิดบัญชีของคืนสุดท้าย มีรายการหนึ่งที่เขาอ่านไม่ออก',
    'merchant-2':
      'หมวกทรงสูงหนึ่งใบ ผู้ซื้อตัวเล็กมากและเปียกไปทั้งตัว มันบอกว่าต้องแต่งตัวให้ดี เพราะคืนนี้จะไปนั่งโต๊ะที่สำคัญที่สุดในเมือง',
    'trickster-1': 'ไพ่ใบหนึ่งย้ายที่เองตอนคุณเผลอ “ข้าโกงไพ่มาแล้วทั้งเมือง” เด็กหนุ่มกระซิบ “ยกเว้นเกมเดียว”',
    'trickster-2':
      'เขายืนรอจับคนโกง แต่ไม่มีใครโกงเลย มีแค่คนหนึ่งที่พยายามแพ้ให้แนบเนียน กับอีกคนที่ร้องไห้ตอนชนะ “ข้าไม่เคยเล่าให้ใครฟัง” เขาพูด “ใครจะเชื่อล่ะ”',
  },

  relics: {
    title: 'เรลิก',
    description: 'มีผลกับเกมใหม่ทุกเกมยกเว้นชาเลนจ์ ไม่เปลี่ยนเกมที่เล่นค้างไว้',
    earnCoins: 'ทำภารกิจเพื่อรับเหรียญ',
    buy: (price) => `ซื้อ ${price} เหรียญ`,
    owned: 'มีแล้ว',
    inUse: 'ใช้อยู่',
    fromNextRun: 'มีผลเกมหน้า',
    use: 'ใช้',
    remove: 'เลิกใช้',
    slotsFull: 'ช่องเต็มแล้ว',
    onlyFor: (className) => `ใช้ได้กับ ${className} เท่านั้น`,
    unlockFirst: (className) => `ต้องปลดล็อก ${className} ก่อน`,
    fromStory: 'จากเนื้อเรื่อง',
    completeChapter: (chapter) => `ต้องจบบทที่ ${chapter} ก่อน`,
    loadout: 'เรลิกที่ใช้อยู่',
    emptySlot: 'ช่องว่าง',
    collection: 'คลังเรลิก',
    statusFilter: 'แสดงเรลิก',
    filters: { all: 'ทั้งหมด', owned: 'มีแล้ว', missing: 'ยังไม่มี' },
    classFilter: 'คลาส',
    yourClass: (className) => `${className} (คลาสของคุณ)`,
    everyClass: 'ทุกคลาส',
    noneFound: 'ไม่มีเรลิกในหมวดนี้',
    needCoins: (price, missing) => `${price} เหรียญ ขาดอีก ${missing}`,
  },

  relicNames: en.relicNames,

  relicDescriptions: {
    'royal-crown': 'J, Q, K ที่ได้คะแนน เพิ่มใบละ +5 ชิป',
    'old-key': 'ร้านค้ามีของเพิ่ม 1 ชิ้น',
    'merchants-coin': 'เงินจากการชนะรอบเพิ่มขึ้น $2',
    'lost-hourglass': 'ทิ้งไพ่ได้เพิ่ม 1 ครั้งต่อรอบ',
    'loaded-dice': 'ทำสัญญาเดิมพันสำเร็จ ได้เงินเพิ่ม $3',
    'blood-chalice': 'สละไพ่ได้เพิ่ม 1 ครั้งต่อรอบ',
    'cursed-mirror': 'ตัวคูณ +3 ทุกครั้งที่เล่น แต่ถือไพ่ได้น้อยลง 1 ใบ',
    'last-candle': 'ตัวคูณ ×1.5 ทุกครั้งที่เล่น แต่เล่นได้น้อยลง 1 ครั้งต่อรอบ',
    'broken-compass': 'Straight ข้ามแต้มได้ 1 ตำแหน่ง เช่น 5, 6, 8, 9, 10',
    'echo-crystal': 'ตัวคูณ ×1.5 เมื่อเล่นมือประเภทเดิมติดกันในรอบเดียวกัน',
    'travelers-map': 'มีรางวัลหลังจบรอบให้เลือกเพิ่ม 1 อย่าง',
    'high-rollers-ring': 'ทำสัญญาเดิมพันสำเร็จ ได้คืน 2 เท่า โดยวางเงินเท่าเดิม',
    'philosophers-stone': 'สละ High Card ได้ และวิวัฒน์ไพ่ 1 ใบ',
    'war-table': 'จำนวนครั้งที่ยังเล่นได้ตอนชนะรอบ จ่ายเพิ่มครั้งละ $2',
    'golden-ledger': 'เปลี่ยนสินค้าครั้งแรกในแต่ละร้านค้าฟรี หลังจากนั้นแพงขึ้นครั้งละ $3',
    'jesters-mask': 'ตัวคูณ +3 เมื่อเล่น Straight, Flush หรือ Straight Flush',
    'stopped-watch': 'คู่ต่อสู้เพิ่มเป้าหมายได้แค่ครึ่งเดียว',
    'slimes-hat': 'ถือไพ่ได้เพิ่ม 1 ใบ',
    'book-of-names': 'สละไพ่แล้ววิวัฒน์เพิ่ม 1 ใบ',
  },

  classNames: en.classNames,

  classRules: {
    wanderer: 'กติกาปกติ เหมาะกับการเล่นครั้งแรก',
    gambler: 'มีสัญญาเดิมพันให้เลือก 3 ใบ และได้คืนเพิ่มใบละ $5 แต่เงินจากการชนะรอบลดลง $2',
    alchemist: 'สละไพ่แล้ววิวัฒน์เพิ่ม 1 ใบ แต่ทิ้งไพ่ได้น้อยลง 1 ครั้งต่อรอบ',
    strategist: 'ถือไพ่ได้ 9 ใบ และทิ้งไพ่ได้เพิ่ม 1 ครั้ง แต่เล่นได้น้อยลง 1 ครั้งต่อรอบ',
    merchant: 'เงินจากการชนะรอบเพิ่มขึ้น $6 แต่ไม่มีรางวัลฟรีหลังจบรอบ',
    trickster: 'Flush และ Straight ใช้ไพ่แค่ 4 ใบ แต่ถือไพ่ได้ 7 ใบ',
  },

  contractNames: en.contractNames,

  contractRules: {
    perfectionist: 'ชนะโดยไม่ทิ้งไพ่',
    swift: 'ชนะโดยเล่นไม่เกิน 2 ครั้ง นับการสละไพ่ด้วย',
    overkill: 'ชนะด้วยคะแนนอย่างน้อย 150% ของเป้าหมาย',
    martyr: 'ชนะรอบที่สละไพ่',
    'last-stand': 'ชนะด้วยการเล่นครั้งสุดท้าย',
  },

  opponentNames: en.opponentNames,

  opponentCards: {
    gatekeeper: 'J, Q, K, A',
    moneylender: 'ไพ่สีแดง',
    gravedigger: '2 ถึง 6',
    'past-self': '10 ถึง A',
  },

  modifierNames: en.modifierNames,

  modifierDescriptions: {
    'heart-boost': 'โพแดงที่ได้คะแนน เพิ่มตัวคูณ +2 ต่อใบ',
    'pair-double': 'Pair ได้ตัวคูณ ×2',
    'full-discard': 'ทิ้งไพ่ 5 ใบ จั่วเพิ่ม 2 ใบ',
    'big-draw': 'ทุกมือได้ +15 ชิป ต่อทุกครั้งที่เคยจั่วไพ่พร้อมกันตั้งแต่ 5 ใบขึ้นไป รวมถึงตอนเริ่มรอบ',
    'round-growth': 'ทุกมือได้ตัวคูณ +1 ต่อทุกรอบที่เล่นจบโดยมี Modifier นี้',
    'four-flush': 'Flush ใช้ไพ่แค่ 4 ใบ',
    'heart-echo': 'โพแดงที่ได้คะแนน คิดซ้ำอีก 1 ครั้ง',
    'short-straight': 'Straight ใช้ไพ่แค่ 4 ใบ',
    'extra-card': 'ถือไพ่ในมือเพิ่มได้ 1 ใบ',
    'spade-edge': 'โพดำที่ได้คะแนน ได้ +15 ชิปต่อใบ',
    'court-cards': 'J, Q หรือ K ที่ได้คะแนน ได้ +10 ชิปต่อใบ',
    'double-up': 'Two Pair และ Three of a Kind ได้ตัวคูณ ×2',
  },
}
