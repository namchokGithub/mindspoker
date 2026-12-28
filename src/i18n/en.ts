import type { ChallengeId } from '@/content/challenges'
import type { ClassChapterId } from '@/content/class-stories'
import type { ClassId } from '@/content/classes'
import type { ContractId } from '@/content/contracts'
import type { EnhancementId } from '@/content/enhancements'
import type { EvolutionId } from '@/content/evolutions'
import type { Difficulty } from '@/content/game-config'
import type { OpponentId } from '@/content/opponents'
import type { ModifierId } from '@/content/modifiers'
import type { ChapterId, QuestId } from '@/content/quests'
import type { RelicId } from '@/content/relics'
import type { TutorialStepId } from '@/content/tutorial'
import type { GameConfig, GameRules, PokerHandType, Suit } from '@/engine'

type HandSizes = Pick<GameRules, 'flushSize' | 'straightSize' | 'straightGaps'>

/**
 * The source of every text in the app. Other languages must have the same shape, so a missing text
 * is a type error. Numbers with separators are formatted before they are passed in.
 */
export const en = {
  version: (version: string) => `Version ${version}`,
  backToMenu: 'Back to main menu',
  close: 'Close',

  replacedTab: {
    title: 'Open in another tab',
    description: 'The game can only be played in one tab at a time. Your progress is saved.',
    playHere: 'Play in this tab',
  },

  menu: {
    label: 'Main menu',
    chooseClass: 'Choose a class.',
    challengesIgnoreSetup: 'Challenges do not use your class or relics.',
    relics: 'Relics',
    chooseDifficulty: 'Choose a difficulty.',
    chooseChallenge: 'Choose a challenge.',
    runWillBeLost: 'Your current run will be lost.',
    targets: (first: string, last: string) => `Targets ${first} to ${last}`,
    completed: '(completed)',
    keepRun: 'Keep current run',
    back: 'Back',
    continueRun: (round: number) => `Continue (round ${round})`,
    newRun: 'New run',
    challenges: 'Challenges',
    settings: 'Settings',
    mostRoundsWon: 'Most rounds won',
    profile: (name: string, className: string) => `Profile: ${name}, ${className}`,
    quests: 'Quests',
    lockedClass: (name: string) => `${name} (locked)`,
    unlockClasses: 'Complete quests to unlock classes',
  },

  profiles: {
    title: 'Profiles',
    welcome: 'What is your name?',
    start: 'Start',
    count: (count: number, maximum: number) => `Profiles on this device: ${count}/${maximum}`,
    full: 'Delete a profile to make room for a new one.',
    active: 'In use',
    select: 'Use',
    selectProfile: (name: string) => `Use ${name}`,
    rename: 'Rename',
    renameProfile: (name: string) => `Rename ${name}`,
    delete: 'Delete',
    deleteProfile: (name: string) => `Delete ${name}`,
    deleteTitle: (name: string) => `Delete ${name}?`,
    deleteWarning:
      'This deletes the run in progress, records, challenges, quests, coins, and relics of this profile. You cannot undo this.',
    confirmDelete: 'Delete',
    cancel: 'Cancel',
    newProfile: 'New profile',
    newName: 'New name',
    create: 'Create and use',
    save: 'Save',
    nameRule: (maximum: number) => `Use 1 to ${maximum} characters.`,
    nameTaken: 'Another profile has this name.',
    runInProgress: (round: number) => `Run in progress: round ${round}`,
  },

  settings: {
    title: 'Settings',
    language: 'Language',
    languageDescription: 'Names of hands, cards, and relics are always in English.',
    sound: 'Sound',
    soundDescription: 'Music and sound effects.',
    volume: 'Volume',
    volumes: { master: 'All', music: 'Music', effects: 'Effects' },
    reducedMotion: 'Reduce motion',
    reducedMotionDescription: 'Stops the moving background and card movement.',
  },

  game: {
    title: 'Gameplay',
    round: 'Round',
    target: 'Target',
    score: 'Score',
    hands: 'Hands',
    discards: 'Discards',
    cardsDrawn: 'Cards drawn',
    money: 'Money',
    hand: 'Hand',
    selectedCount: (count: number, isMaximum: boolean) =>
      `${count} selected${isMaximum ? ', the maximum' : ''}.`,
    playHand: 'Play hand',
    discard: 'Discard',
    clear: 'Clear',
    sortBySuit: 'Sort by suit',
    sortByRank: 'Sort by rank',
    nextRound: 'Next round',
    continueInEndless: 'Continue in Endless',
    newRun: 'New run',
    replaySeed: 'Replay same seed',
  },

  sacrifice: {
    /** The status below the name must be short, because it is inside the button. */
    button: 'Sacrifice',
    left: (count: number) => `${count} left`,
    evolves: (count: number) => `Evolves ${count}`,
    used: 'Used',
    lastPlay: 'Last play',
    cannotEvolve: "Can't evolve",
    title: (hand: string) => `Sacrifice ${hand}?`,
    description:
      'This uses 1 play and scores nothing. Evolved cards stay in your hand and keep their effect for the rest of the run.',
    cost: (score: string, needed: string, playsLeft: number) =>
      `You give up ${score} points. You still need ${needed} with ${playsLeft} ${playsLeft === 1 ? 'play' : 'plays'} left.`,
    chooseCards: (count: number) => `Choose ${count} ${count === 1 ? 'card' : 'cards'} to evolve`,
    /** Used when there is no choice. */
    evolvingCards: (count: number): string =>
      count === 1 ? 'This card evolves' : 'These cards evolve',
    chooseEvolution: 'Choose an evolution',
    confirm: 'Sacrifice',
    cancel: 'Keep hand',
    done: (hand: string) => `Sacrificed ${hand}`,
    evolved: (count: number, evolution: string) =>
      `${count} ${count === 1 ? 'card' : 'cards'} evolved: ${evolution}`,
  },

  errors: {
    cardCount: ({ minSelectedCards, maxSelectedCards }: GameConfig) =>
      `Select ${minSelectedCards} to ${maxSelectedCards} cards.`,
    noPlays: 'No plays left.',
    noDiscards: 'No discards left.',
    unavailable: 'This action is not available now.',
  },

  /** The result of a round or a run. */
  result: {
    roundWon: 'Round won',
    runWon: 'Run victory',
    runLost: 'Game over',
    summary: (score: string, target: string, round: number) =>
      `You scored ${score} of ${target} in round ${round}.`,
    earned: (money: number) => `You earned $${money}.`,
    roundsWon: (count: number) => `Rounds won: ${count}`,
    continue: 'Continue',
  },

  table: {
    label: 'Play area',
    breakdown: 'Score details',
    selectedCards: 'Selected cards',
    playedCards: 'Played cards',
    selected: 'Selected',
    lastPlayed: 'Last played',
    skip: 'Skip',
    empty: 'Select cards to see their score.',
    drawOptions: 'Face-down cards',
    drawOption: (position: number, count: number) => `Face-down card ${position} of ${count}`,
    chooseCards: (count: number) => `Choose ${count} ${count === 1 ? 'card' : 'cards'}`,
    cardsChosen: 'Your new cards',
    chooseForMe: 'Choose for me',
  },

  memo: {
    name: 'Summon the Flora Deity',
    selectFirst: 'Select cards first',
    remember: 'Remember this hand',
    replace: 'Remember this hand instead',
    recall: 'Select the remembered hand',
    recallHand: (hand: string, score: string) =>
      `Select the remembered hand: ${hand}, ${score} points`,
    better: 'The selected hand scores more:',
    worse: 'The selected hand scores less:',
    equal: 'The selected hand scores the same',
  },

  effects: {
    addChips: (amount: number) => `+${amount} chips`,
    addMultiplier: (amount: number) => `+${amount} multiplier`,
    timesMultiplier: (amount: number) => `×${amount} multiplier`,
    addMoney: (amount: number) => `+$${amount}`,
    again: 'again',
    extraTriggers: (count: number) => `${count} extra ${count === 1 ? 'trigger' : 'triggers'}`,
  },

  modifierBar: {
    label: 'Modifiers',
    empty: 'No modifiers yet',
    relic: 'Relic.',
    count: (count: number) => `Current count: ${count}.`,
    moveLeft: (name: string) => `Move ${name} left`,
    moveRight: (name: string) => `Move ${name} right`,
  },

  reward: {
    title: 'Choose a reward',
    selectOne: 'Select one',
    take: 'Take reward',
    skip: 'Skip',
    modifier: 'Modifier',
    specialCard: 'Special card',
    handLevel: 'Hand level',
    handLevelName: (hand: string, level: number) => `${hand}: level ${level}`,
    /** Both are "chips × multiplier". */
    handLevelDescription: (before: string, after: string) =>
      `Base score goes from ${before} to ${after}.`,
  },

  shop: {
    title: 'Shop',
    /** Used instead of the title when a challenge has no shop. */
    closedTitle: 'Before the next round',
    sold: 'Sold',
    buy: 'Buy',
    buyItem: (name: string, price: number) => `Buy ${name} for $${price}`,
    needMoney: (amount: number) => `Need $${amount} more`,
    newItems: (price: number) => (price === 0 ? 'New items for free' : `New items for $${price}`),
    /** Adds the reason why a button is disabled. */
    withReason: (label: string, reason: string) =>
      `${label} (${reason.charAt(0).toLowerCase()}${reason.slice(1)})`,
  },

  contract: {
    title: 'Contracts',
    description: 'Optional. Accept 1 for the next round. Break the rule, and you lose the stake.',
    terms: (stake: number, payout: number) => `Stake $${stake}, get back $${payout}`,
    accept: 'Accept',
    acceptItem: (name: string, stake: number) => `Accept ${name} for $${stake}`,
    /** These three follow the name of a contract. */
    wins: (payout: number) => `Pays $${payout}`,
    completed: (payout: number) => `Completed, +$${payout}`,
    failed: (stake: number) => `Broken, $${stake} lost`,
  },

  opponent: {
    label: 'Opponent',
    cards: 'Cards of the opponent',
    hiddenCard: 'Hidden card',
    card: (card: string, isRaise: boolean) => (isRaise ? `${card}, raised the target` : card),
    /** The cards come from `opponentCards`. */
    rule: (cards: string, amount: string) => `${cards}: target +${amount} each.`,
    highest: (target: string) => `Up to ${target}.`,
    /** The amount is null when the card does not raise the target. */
    revealed: (name: string, card: string, amount: string | null) =>
      `${name} reveals ${card}: ${amount === null ? 'the target stays' : `target +${amount}`}`,
    beaten: (name: string, money: number) => `${name} beaten, +$${money}`,
    next: (name: string) => `Next opponent: ${name}`,
    start: (target: string) => `Target ${target}.`,
    howItWorks: 'Reveals 1 card after each play or sacrifice that does not win the round.',
    afterSacrifice: (name: string) => `${name} then reveals 1 card and may raise the target.`,
  },

  removeCard: {
    title: 'Remove a card',
    open: (price: number) => `Remove a card for $${price}`,
    description: (deckSize: number, minDeckSize: number) =>
      `The card leaves your deck for the rest of the run. Your deck has ${deckSize} cards and must keep ${minDeckSize}.`,
    deckTooSmall: (minDeckSize: number) => `The deck must keep ${minDeckSize} cards`,
    selectCard: 'Select a card',
    confirm: (card: string, price: number) => `Remove ${card} for $${price}`,
  },

  deck: {
    button: 'Deck',
    title: 'Your deck',
    description: 'Dimmed cards are already drawn. All cards return in the next round.',
    total: 'Cards',
    left: 'Left to draw',
    drawn: 'Drawn',
    special: 'Special',
    evolved: 'Evolved',
    filter: 'Show cards',
    all: 'All',
    shown: (count: number) => `Showing ${count} ${count === 1 ? 'card' : 'cards'}.`,
    noneLeft: 'No cards are left to draw in this round.',
    /** Below the name of a suit. */
    leftOf: (left: number, total: number) => `${left} of ${total} left`,
    card: (card: string, isLeft: boolean) => (isLeft ? card : `${card}, drawn`),
    details: 'Card details',
    hint: 'Select a card to see what it does.',
  },

  guide: {
    button: 'Guide',
    title: 'Poker hands',
    description:
      'Strongest first. The base score is chips × multiplier, and scoring cards add their chips.',
    level: (level: number) => `Level ${level}`,
    evolves: (count: number) => `A sacrifice evolves ${count} ${count === 1 ? 'card' : 'cards'}.`,
  },

  /** The steps are shown beside the part of the page they explain, and as a list in the guide. */
  tutorial: {
    title: 'How to play',
    guideDescription: 'The rules in short, and every poker hand.',
    progress: (step: number, total: number) => `Step ${step} of ${total}`,
    skip: 'Skip',
    back: 'Back',
    next: 'Next',
    start: 'Start playing',
    steps: {
      target: {
        title: 'Reach the target',
        text: ({ playsPerRound }: GameConfig) =>
          `You can play ${playsPerRound} hands each round. Your total score must reach the target before they run out.`,
      },
      cards: {
        title: 'Choose your cards',
        text: ({ minSelectedCards, maxSelectedCards }: GameConfig) =>
          `Tap ${minSelectedCards} to ${maxSelectedCards} cards to make a poker hand. Stronger hands score more.`,
      },
      score: {
        title: 'How scoring works',
        text: () =>
          'Your score is chips × multiplier. Select cards, and the table shows their score before you play.',
      },
      actions: {
        title: 'Play, discard, or sacrifice',
        text: () =>
          'Play a hand to score, or discard to swap cards. A sacrifice also uses 1 play and scores nothing, but it evolves cards for the rest of the run.',
      },
      rounds: {
        title: 'Win every round',
        text: ({ rounds }: GameConfig) =>
          `Between rounds, choose a reward and visit the shop, and win all ${rounds.length} rounds to win the run. The Guide button with the book shows every poker hand.`,
      },
    } satisfies Record<TutorialStepId, { title: string; text: (config: GameConfig) => string }>,
  },

  history: {
    button: 'History',
    title: 'Run history',
    description: 'Everything that happened in this run, latest first.',
    round: (round: number) => `Round ${round}`,
    statuses: { active: 'In progress', won: 'Won', lost: 'Lost' },
    /** The type of an event, for screen readers. */
    kinds: {
      play: 'Play:',
      discard: 'Discard:',
      evolve: 'Sacrifice:',
      purchase: 'Shop:',
      reward: 'Reward:',
      contract: 'Contract:',
      opponent: 'Opponent:',
      other: 'Run:',
    },
    empty: 'Nothing played yet.',
    discarded: 'Discarded',
    continued: 'Run won. Continued in Endless.',
    reward: (name: string) => `Reward: ${name}`,
    skipped: 'Skipped',
    levelUp: (hand: string) => `${hand}, 1 level up`,
    bought: (name: string, price: number) => `Bought for $${price}: ${name}`,
    contractAccepted: (name: string, stake: number) => `Contract for $${stake}: ${name}`,
    newItems: (price: number) =>
      price === 0 ? 'New shop items for free' : `New shop items for $${price}`,
    removed: (card: string, price: number) => `Removed for $${price}: ${card}`,
  },

  /** Follows the name of a poker hand. */
  levelSuffix: (level: number) => `, level ${level}`,

  suits: {
    spades: 'spades',
    hearts: 'hearts',
    clubs: 'clubs',
    diamonds: 'diamonds',
  } satisfies Record<Suit, string>,

  /** The effect is a special card or an evolution. Wild cards have no suit. For example "K of hearts", "Crystal K of hearts", or "Wild K". */
  cardName: (rank: string, suit: string | undefined, effect: string | undefined) =>
    [effect, suit ? `${rank} of ${suit}` : rank].filter(Boolean).join(' '),

  handNames: {
    highCard: 'High Card',
    pair: 'Pair',
    twoPair: 'Two Pair',
    threeOfAKind: 'Three of a Kind',
    straight: 'Straight',
    flush: 'Flush',
    fullHouse: 'Full House',
    fourOfAKind: 'Four of a Kind',
    straightFlush: 'Straight Flush',
    royalStraightFlush: 'Royal Straight Flush',
  } satisfies Record<PokerHandType, string>,

  handDescriptions: {
    highCard: () => 'No other hand. Only the highest card scores.',
    pair: () => '2 cards of the same rank.',
    twoPair: () => '2 pairs of different ranks.',
    threeOfAKind: () => '3 cards of the same rank.',
    straight: ({ straightSize, straightGaps }: HandSizes) =>
      `${straightSize} cards in a row, of any suit. An ace can be high or low.${straightGaps > 0 ? ' 1 rank can be skipped.' : ''}`,
    flush: ({ flushSize }: HandSizes) => `${flushSize} cards of the same suit, in any order.`,
    fullHouse: () => '3 cards of one rank and 2 of another.',
    fourOfAKind: () => '4 cards of the same rank.',
    straightFlush: ({ flushSize, straightSize, straightGaps }: HandSizes) =>
      `${Math.max(flushSize, straightSize)} cards in a row, all of one suit.${straightGaps > 0 ? ' 1 rank can be skipped.' : ''}`,
    royalStraightFlush: () => '10, J, Q, K, and A of one suit.',
  } satisfies Record<PokerHandType, (sizes: HandSizes) => string>,

  difficultyNames: { easy: 'Easy', normal: 'Normal', hard: 'Hard' } satisfies Record<
    Difficulty,
    string
  >,

  challengeNames: {
    'no-discards': 'No Discards',
    'small-hand': 'Small Hand',
    'no-shop': 'No Shop',
    'two-suits': 'Two Suits',
  } satisfies Record<ChallengeId, string>,

  /** The special rule of each challenge, in one short sentence. */
  challengeRules: {
    'no-discards': 'You cannot discard cards.',
    'small-hand': 'You hold 6 cards instead of 8.',
    'no-shop': 'You earn no money, and the shop is closed.',
    'two-suits': 'Your deck has only spades and hearts.',
  } satisfies Record<ChallengeId, string>,

  enhancementNames: {
    bonus: 'Bonus',
    power: 'Power',
    crystal: 'Crystal',
    echo: 'Echo',
    wild: 'Wild',
  } satisfies Record<EnhancementId, string>,

  enhancementDescriptions: {
    bonus: '+30 chips when scored.',
    power: '+4 multiplier when scored.',
    crystal: '×1.5 multiplier when scored.',
    echo: 'Scores 1 extra time.',
    wild: 'Counts as every suit.',
  } satisfies Record<EnhancementId, string>,

  evolutionNames: {
    // Not "Power", which is the name of a special card.
    power: 'Might',
    resonance: 'Resonance',
    vigil: 'Vigil',
    tribute: 'Tribute',
  } satisfies Record<EvolutionId, string>,

  evolutionDescriptions: {
    power: '+40 chips when scored.',
    resonance: '×1.75 multiplier when scored with another card of the same rank.',
    vigil: '×1.3 multiplier for each hand you play while holding this card.',
    tribute: '+$3 when discarded.',
  } satisfies Record<EvolutionId, string>,

  quests: {
    title: 'Quests',
    side: 'Side quests',
    completed: (count: number, total: number) => `Quests completed: ${count}/${total}`,
    coins: (count: number) => `${count} coins`,
    runCoins: (coins: number) => `Every run you win also pays ${coins} coins.`,
    spendCoins: 'Spend coins on relics',
    runWon: 'Run won.',
    done: 'Done',
    reward: (coins: number) => `+${coins} coins.`,
    unlocks: (name: string) => `Unlocks ${name}.`,
    completedQuest: (name: string) => `Quest completed: ${name}.`,
  },

  questNames: {
    strategist: 'Time to Spare',
    merchant: 'Regular Customer',
    trickster: 'Bend the Rules',
    'first-wins': 'First Steps',
    champion: 'Champion',
    sacrifices: 'Worth the Loss',
    contracts: 'A Deal Is a Deal',
    'big-hands': 'Strong Hands',
    'best-hand': 'One Big Moment',
    endless: 'Beyond the End',
    'first-duel': 'First Duel',
    'all-duels': 'No One Left',
    'calm-duel': 'At Peace',
  } satisfies Record<QuestId, string>,

  questDescriptions: {
    strategist: (goal: number) => `Win ${goal} rounds with 2 or more plays left.`,
    merchant: (goal: number) => `Buy ${goal} items in the shop.`,
    trickster: (goal: number) => `Complete ${goal} ${goal === 1 ? 'challenge' : 'challenges'}.`,
    'first-wins': (goal: number) => `Win ${goal} rounds.`,
    champion: (goal: number) => `Win ${goal} full ${goal === 1 ? 'run' : 'runs'}.`,
    sacrifices: (goal: number) => `Sacrifice ${goal} hands.`,
    contracts: (goal: number) => `Complete ${goal} contracts.`,
    'big-hands': (goal: number) => `Play ${goal} hands that are a Straight or stronger.`,
    'best-hand': (goal: number) => `Score ${goal.toLocaleString('en')} or more with one hand.`,
    endless: (goal: number) => `Win round ${goal} in Endless.`,
    'first-duel': () => 'Beat an opponent.',
    'all-duels': (goal: number) => `Beat all ${goal} opponents.`,
    'calm-duel': () => 'Beat Past Self before the target goes up.',
  } satisfies Record<QuestId, (goal: number) => string>,

  story: {
    title: 'Story',
    intro:
      'You wake in a quiet forest, with no memory of the life before this one. A slime in a tall hat is waiting for you with a deck of cards.',
    chapter: (number: number, name: string) => `${number}. ${name}`,
    locked: 'Locked',
    current: 'Current quest',
    goal: 'Goal',
    reward: 'Reward',
    goToChallenges: 'Go to challenges',
    completedChapter: (number: number, name: string) => `Chapter ${number} completed: ${name}.`,
    readInQuests: 'Read the story in Quests.',
    relic: (name: string) => `Relic: ${name}.`,
  },

  chapterNames: {
    awakening: 'Awakening',
    sacrifice: 'What Must Be Lost',
    promise: 'The Promise',
    'ruined-city': 'The Ruined City',
    'past-life': 'A Past Life',
    'last-bet': 'The Last Bet',
    'other-chair': 'The Other Chair',
  } satisfies Record<ChapterId, string>,

  chapterGoals: {
    awakening: (goal: number) => `Win ${goal} ${goal === 1 ? 'round' : 'rounds'}.`,
    sacrifice: (goal: number) => `Sacrifice ${goal} hands.`,
    promise: (goal: number) => `Complete ${goal} contracts.`,
    'ruined-city': (goal: number) => `Win ${goal} full ${goal === 1 ? 'run' : 'runs'}.`,
    'past-life': (goal: number) => `Complete ${goal} different challenges.`,
    'last-bet': (goal: number) => `Win a full run of ${goal} rounds in Hard.`,
    'other-chair': (goal: number) => `Finish all ${goal} scenes of the class stories.`,
  } satisfies Record<ChapterId, (goal: number) => string>,

  chapterStories: {
    awakening:
      'The slime bows and gathers the cards. “Every card here holds a piece of a soul,” it says. “They are waiting for their turn to live again.” One card is warm in your hand, as if it knows you. The slime notices, but says nothing.',
    sacrifice:
      'You give up a strong hand, and its light sinks into the cards. One of them whispers a name. It is not the name you use now, but you turn your head anyway. “Souls remember,” says the slime. “Even when people do not.”',
    promise:
      'The spirits write every contract in an old book, and tonight they let you turn its pages. Someone made these promises long before you, always for the highest stake. The last page has no name on it. It only says what was bet: a city.',
    'ruined-city':
      'Your victory opens the road to a city without people. Every clock stopped at the same moment. In the main square stands a card table with the last hand still on it. “One bet decided everything,” says the slime. You look at the losing cards, and you know why they were played.',
    'past-life':
      'The memory comes back all at once: the table, the crowd, and one more hand. It was you. You bet the city, and you lost. The souls in this deck are the people who trusted you. “I kept them safe,” says the slime, “and waited for you to come back.”',
    'last-bet':
      'You sit in the same chair, and this time you know the price. The last hand lands, and the deck grows light. One by one, the souls leave the cards and walk home, and the clocks begin to move. The slime tips its hat and shuffles a new deck. “Another game?” it asks. “Only for fun this time.”',
    'other-chair':
      'You lay the stories of all six on the table: a river, blank cards, a hand turned face down, and one hat. You look at the chair across from you. For the first time, the slime takes off its hat. “You asked me to win,” it says. “And not to tell you, if you chose to forget.” You ask why it waited alone for so long. It slides the old book to you. The last page never had a name. Now it has yours. “Because someone had to remember.”',
  } satisfies Record<ChapterId, string>,

  classStory: {
    title: 'Class stories',
    description:
      'Each class is someone from the city. Play a class to hear what they saw. Challenges do not count.',
    completed: (className: string, scene: string) => `${className}: ${scene}.`,
    scenes: (count: number, total: number) => `${count}/${total} scenes`,
    firstGoal: (goal: number, className: string) => `Win ${goal} rounds as ${className}.`,
    secondGoals: {
      wanderer: (goal: number) => `Win ${goal} full ${goal === 1 ? 'run' : 'runs'} as Wanderer.`,
      gambler: (goal: number) => `Complete ${goal} contracts as Gambler.`,
      alchemist: (goal: number) => `Evolve ${goal} cards as Alchemist.`,
      strategist: (goal: number) => `Win ${goal} rounds with 2 or more plays left as Strategist.`,
      merchant: (goal: number) => `Buy ${goal} items in the shop as Merchant.`,
      trickster: (goal: number) =>
        `Play ${goal} hands that are a Straight, Flush, or Straight Flush as Trickster.`,
    } satisfies Record<ClassId, (goal: number) => string>,
  },

  classChapterNames: {
    'wanderer-1': 'The Stranger',
    'wanderer-2': 'The Waterline',
    'gambler-1': 'The Next Seat',
    'gambler-2': 'The Hand You Hid',
    'alchemist-1': 'Ink and Paper',
    'alchemist-2': 'Blank Cards',
    'strategist-1': 'The Map on the Table',
    'strategist-2': 'The Last Move',
    'merchant-1': 'The Ledger',
    'merchant-2': 'One Hat',
    'trickster-1': 'Faster Hands',
    'trickster-2': 'The Honest Game',
  } satisfies Record<ClassChapterId, string>,

  classChapterStories: {
    'wanderer-1':
      '“I am not from this city,” says a voice in the cards. “I only stopped for one night. That night never ended.”',
    'wanderer-2':
      'He remembers why he was in such a hurry. Behind him, the river was rising. In every village it passed, the people were still there, but nobody knew their own name. “I came to warn the city,” he says. “Only one person believed me. You.”',
    'gambler-1':
      '“I sat next to you that night,” she laughs. “You cost me everything, and it is still the most beautiful game I ever saw.”',
    'gambler-2':
      'She stops laughing. “I saw your cards. You had the winning hand. Then you turned it face down.”',
    'alchemist-1':
      'The smell of ink rises from the cards. “I made this deck,” says an old man, proudly. “I only forget who ordered it.”',
    'alchemist-2':
      'Now he remembers the order. Fifty-two blank cards, thick enough for a soul to live in, and no water may get through. It was signed seven days before the bet. The handwriting is yours.',
    'strategist-1':
      '“The walls are too low. There are not enough boats.” She is still counting, even though she no longer knows what for.',
    'strategist-2':
      'Every number said that only half the city could be saved. You asked if there was a way without choosing. There was one, she said, and whoever did it would be hated forever. You thanked her, and walked to the card table.',
    'merchant-1':
      '“I forget faces, but never a number,” he says. He opens the page of the last night. There is one line he cannot read.',
    'merchant-2':
      'One tall hat. The buyer was very small and wet from head to toe. It said it had to look its best, because tonight it would sit at the most important table in the city.',
    'trickster-1':
      'A card moves while you look away. “I have cheated this whole city,” whispers a young man. “Except for one game.”',
    'trickster-2':
      'He stood there and waited to catch a cheater, but nobody cheated. One player was trying hard to lose without being noticed. The other one cried when it won. “I never told anyone,” he says. “Who would believe me?”',
  } satisfies Record<ClassChapterId, string>,

  relics: {
    title: 'Relics',
    description:
      'Relics work in every new run except challenges. They do not change a run in progress.',
    earnCoins: 'Earn coins with quests',
    buy: (price: number) => `Buy for ${price} coins`,
    owned: 'Owned',
    inUse: 'In use',
    fromNextRun: 'From next run',
    use: 'Use',
    remove: 'Stop using',
    slotsFull: 'All slots are full',
    onlyFor: (className: string) => `Only works with ${className}`,
    unlockFirst: (className: string) => `Unlock ${className} first`,
    fromStory: 'From the story',
    completeChapter: (chapter: number) => `Complete chapter ${chapter} first`,
    loadout: 'Relics in use',
    emptySlot: 'Empty slot',
    collection: 'Relic collection',
    statusFilter: 'Show relics',
    filters: { all: 'All', owned: 'Owned', missing: 'Not owned' },
    classFilter: 'Class',
    yourClass: (className: string) => `${className} (your class)`,
    everyClass: 'All classes',
    noneFound: 'No relics here.',
    needCoins: (price: number, missing: number) => `${price} coins, need ${missing} more`,
  },

  relicNames: {
    'royal-crown': 'Royal Crown',
    'old-key': 'Old Key',
    'merchants-coin': "Merchant's Coin",
    'lost-hourglass': 'Lost Hourglass',
    'loaded-dice': 'Loaded Dice',
    'blood-chalice': 'Blood Chalice',
    'cursed-mirror': 'Cursed Mirror',
    'last-candle': 'Last Candle',
    'broken-compass': 'Broken Compass',
    'echo-crystal': 'Echo Crystal',
    'travelers-map': "Traveler's Map",
    'high-rollers-ring': "High Roller's Ring",
    'philosophers-stone': "Philosopher's Stone",
    'war-table': 'War Table',
    'golden-ledger': 'Golden Ledger',
    'jesters-mask': "Jester's Mask",
    'stopped-watch': 'Stopped Watch',
    'slimes-hat': "Slime's Hat",
    'book-of-names': 'Book of Names',
  } satisfies Record<RelicId, string>,

  relicDescriptions: {
    'royal-crown': 'Each scored J, Q, or K gives +5 chips.',
    'old-key': 'The shop has 1 more item.',
    'merchants-coin': 'Winning a round pays $2 more.',
    'lost-hourglass': '1 more discard each round.',
    'loaded-dice': 'Completed contracts pay $3 more.',
    'blood-chalice': '1 more sacrifice each round.',
    'cursed-mirror': '+3 multiplier on every hand. Hold 1 fewer card.',
    'last-candle': '×1.5 multiplier on every hand. 1 fewer play each round.',
    'broken-compass': 'A straight can skip 1 rank, such as 5, 6, 8, 9, 10.',
    'echo-crystal': '×1.5 multiplier when you play the same hand type twice in a row in a round.',
    'travelers-map': 'Choose from 1 more reward after each round.',
    'high-rollers-ring': 'Completed contracts pay twice as much. The stake stays the same.',
    'philosophers-stone': 'High Card can be sacrificed, and evolves 1 card.',
    'war-table': 'Each play left when you win a round pays $2 more.',
    'golden-ledger':
      'The first new items in each shop are free. Each time after that costs $3 more.',
    'jesters-mask': '+3 multiplier on every Straight, Flush, and Straight Flush.',
    'stopped-watch': 'Opponents raise the target by only half as much.',
    'slimes-hat': 'Hold 1 more card.',
    'book-of-names': 'A sacrifice evolves 1 more card.',
  } satisfies Record<RelicId, string>,

  classNames: {
    wanderer: 'Wanderer',
    gambler: 'Gambler',
    alchemist: 'Alchemist',
    strategist: 'Strategist',
    merchant: 'Merchant',
    trickster: 'Trickster',
  } satisfies Record<ClassId, string>,

  classRules: {
    wanderer: 'The normal rules. Good for a first run.',
    gambler: '3 contracts to choose from, and each pays $5 more. Winning a round pays $2 less.',
    alchemist: 'A sacrifice evolves 1 more card. 1 fewer discard each round.',
    strategist: 'Hold 9 cards, with 1 more discard each round. 1 fewer play each round.',
    merchant: 'Winning a round pays $6 more. No free reward after a round.',
    trickster: 'Flushes and straights need only 4 cards. Hold 7 cards instead of 8.',
  } satisfies Record<ClassId, string>,

  contractNames: {
    perfectionist: 'The Perfectionist',
    swift: 'The Swift',
    overkill: 'Overkill',
    martyr: 'The Martyr',
    'last-stand': 'Last Stand',
  } satisfies Record<ContractId, string>,

  /** What the player must do while winning the round. */
  contractRules: {
    perfectionist: 'Win without discarding.',
    swift: 'Win with 2 plays or fewer. A sacrifice counts.',
    overkill: 'Win with at least 150% of the target.',
    martyr: 'Win a round with a sacrifice.',
    'last-stand': 'Win with your last play.',
  } satisfies Record<ContractId, string>,

  opponentNames: {
    gatekeeper: 'Gatekeeper',
    moneylender: 'Moneylender',
    gravedigger: 'Gravedigger',
    'past-self': 'Past Self',
  } satisfies Record<OpponentId, string>,

  /** The cards that raise the target. */
  opponentCards: {
    gatekeeper: 'J, Q, K, A',
    moneylender: 'Red cards',
    gravedigger: '2 to 6',
    'past-self': '10 to A',
  } satisfies Record<OpponentId, string>,

  modifierNames: {
    'heart-boost': 'Heart Boost',
    'pair-double': 'Pair Power',
    'full-discard': 'Full Discard',
    'big-draw': 'Big Draw',
    'round-growth': 'Round Growth',
    'four-flush': 'Four Flush',
    'heart-echo': 'Heart Echo',
    'short-straight': 'Short Straight',
    'extra-card': 'Extra Card',
    'spade-edge': 'Spade Edge',
    'court-cards': 'Court Cards',
    'double-up': 'Double Up',
  } satisfies Record<ModifierId, string>,

  modifierDescriptions: {
    'heart-boost': 'Each scoring heart gives +2 multiplier.',
    'pair-double': 'A Pair gives ×2 multiplier.',
    'full-discard': 'Discarding 5 cards draws 2 extra cards.',
    'big-draw':
      'Every hand gives +15 chips for each time you have drawn 5 or more cards at once, including the start of a round.',
    'round-growth': 'Every hand gives +1 multiplier for each round finished with this modifier.',
    'four-flush': 'A Flush needs only 4 cards.',
    'heart-echo': 'Each scoring heart is scored one more time.',
    'short-straight': 'A Straight needs only 4 cards.',
    'extra-card': 'Your hand size is 1 larger.',
    'spade-edge': 'Each scoring spade gives +15 chips.',
    'court-cards': 'Each scoring J, Q, or K gives +10 chips.',
    'double-up': 'Two Pair and Three of a Kind give ×2 multiplier.',
  } satisfies Record<ModifierId, string>,
}

export type Messages = typeof en
