// src/education/science-cards.ts
// Short, factual space-science cards shown after a correct decision. Pure.
import type { ResourceType } from '@simulation/types'

export interface ScienceCard {
  readonly topic: ResourceType
  readonly title: string
  readonly fact: string
  readonly source: string
}

export const SCIENCE_CARDS: readonly ScienceCard[] = [
  {
    topic: 'oxygen',
    title: 'Oxygen from Martian air',
    fact: "NASA's MOXIE experiment on the Perseverance rover made breathable oxygen from Mars' carbon dioxide atmosphere.",
    source: 'NASA Perseverance / MOXIE',
  },
  {
    topic: 'water',
    title: 'Ice at the Moon\'s poles',
    fact: 'In 2009 the LCROSS mission found water ice in a permanently shadowed crater near the Moon\'s south pole.',
    source: 'NASA LCROSS',
  },
  {
    topic: 'food',
    title: 'Growing food in space',
    fact: 'Astronauts on the International Space Station have grown and eaten lettuce and chili peppers grown on board (NASA Veggie).',
    source: 'NASA Veggie',
  },
  {
    topic: 'energy',
    title: 'Dust and solar power',
    fact: "A global dust storm in 2018 blocked so much sunlight that NASA's Opportunity rover lost power and went silent.",
    source: 'NASA Mars Exploration',
  },
]

export function getScienceCard(topic: ResourceType, seenTopics: readonly string[] = []): ScienceCard {
  const card = SCIENCE_CARDS.find((c) => c.topic === topic)!
  void seenTopics
  return card
}
