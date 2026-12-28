/** The game in five steps, in order. The zone is the part of the gameplay page that a step explains. */
export const tutorialSteps = [
  { id: 'target', zone: 'hud' },
  { id: 'cards', zone: 'hand' },
  { id: 'score', zone: 'table' },
  { id: 'actions', zone: 'actions' },
  { id: 'rounds', zone: 'header' },
] as const

export type TutorialStepId = (typeof tutorialSteps)[number]['id']
