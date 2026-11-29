// src/simulation/events/crisis-events.ts
// Crisis events with real choices. Each one has an optimal choice and at least one costly alternative.
// Descriptions are written for 8–12 year olds. NO React, Zustand, or Phaser imports.

import type { EventDefinition } from '@simulation/types'

export const CRISIS_EVENTS: readonly EventDefinition[] = [
  {
    id: 'habitat-pressure-leak',
    planetId: 'moon',
    title: 'Small Air Leak!',
    description:
      'A tiny crack has appeared in the outer wall of the base. Air is slowly leaking out. ' +
      'A small leak is easy to fix now, but it gets much harder if you wait.',
    scientificExplanation:
      'Habitats keep a pressure difference between the inside and the vacuum outside. ' +
      'Even small leaks lower the air reserve over time, so they are sealed as soon as they are found.',
    affectedSystems: ['oxygen'],
    triggerCondition: { minDay: 2, probability: 0.06, maxOccurrences: 2 },
    choices: [
      {
        id: 'seal-and-patch',
        label: 'Seal the crack now',
        description: 'Suit up, patch the wall and test the seal. Quick and safe.',
        consequence: { lifeSupportEfficiencyModifier: 0, durationDays: 0 },
        isOptimal: true,
      },
      {
        id: 'ignore-leak',
        label: 'Keep working and check later',
        description: 'Saves time today, but the air reserve drops every day until the crack is sealed.',
        consequence: { lifeSupportEfficiencyModifier: -0.2, durationDays: 5 },
        isOptimal: false,
      },
    ],
  },
  {
    id: 'generator-fault',
    planetId: 'moon',
    title: 'Power Generator Fault',
    description:
      'The power generator is making a strange sound and its output is dropping. ' +
      'You can switch off some lights and labs to protect the important machines.',
    scientificExplanation:
      'Generators can overheat or lose efficiency when a component wears out. ' +
      'Reducing the load protects life support while the fault is checked.',
    affectedSystems: ['energy'],
    triggerCondition: { minDay: 3, probability: 0.05, maxOccurrences: 2 },
    choices: [
      {
        id: 'shed-non-essential-loads',
        label: 'Switch off non-essential loads',
        description: 'Turn off labs and extra lights. The base runs a little slower but stays safe.',
        consequence: { lifeSupportEfficiencyModifier: -0.05, durationDays: 2 },
        isOptimal: true,
      },
      {
        id: 'run-at-full-power',
        label: 'Keep everything running',
        description: 'Keeps work going at full speed, but the generator may fail completely.',
        consequence: { lifeSupportEfficiencyModifier: -0.25, durationDays: 4 },
        isOptimal: false,
      },
    ],
  },
  {
    id: 'crew-fatigue',
    planetId: 'moon',
    title: 'The Crew Is Tired',
    description:
      'Your crew has been working very hard. Some of them are yawning and making mistakes. ' +
      'A rest day helps people think clearly and stay healthy.',
    scientificExplanation:
      'Fatigue reduces attention and slows repairs. Astronauts follow scheduled rest periods to keep ' +
      'their performance and health steady over long missions.',
    affectedSystems: ['food'],
    triggerCondition: { minDay: 4, probability: 0.05, maxOccurrences: 2 },
    choices: [
      {
        id: 'schedule-rest-day',
        label: 'Give the crew a rest day',
        description: 'Everyone rests and eats a proper meal. The base runs normally afterwards.',
        consequence: { lifeSupportEfficiencyModifier: 0, durationDays: 0 },
        isOptimal: true,
      },
      {
        id: 'push-through',
        label: 'Keep the schedule',
        description: 'Work continues without a break. Mistakes become more likely for several days.',
        consequence: { lifeSupportEfficiencyModifier: -0.1, durationDays: 4 },
        isOptimal: false,
      },
    ],
  },
  {
    id: 'solar-panel-cracked',
    planetId: 'mars',
    title: 'Cracked Solar Panel',
    description:
      'A dust storm hit one of the solar panels and cracked it. ' +
      'A cracked panel catches less sunlight, so it should be repaired as soon as the wind is calm.',
    scientificExplanation:
      'Solar panels lose output when their cells are damaged or covered in dust. ' +
      'Mars dust storms can cut power for weeks, so repairs and cleaning are planned around the weather.',
    affectedSystems: ['energy'],
    triggerCondition: { minDay: 3, probability: 0.06, maxOccurrences: 2 },
    choices: [
      {
        id: 'repair-panel',
        label: 'Repair the panel now',
        description: 'Take the repair kit outside when the wind is calm. Full power is kept.',
        consequence: { solarPanelAreaLoss_m2: 0, durationDays: 0 },
        isOptimal: true,
      },
      {
        id: 'run-on-damaged',
        label: 'Run on the damaged panel',
        description: 'Saves a trip outside, but the base gets less power for ten days.',
        consequence: { solarPanelAreaLoss_m2: 20, durationDays: 10 },
        isOptimal: false,
      },
    ],
  },
  {
    id: 'radiation-spike-mars',
    planetId: 'mars',
    title: 'Radiation Spike!',
    description:
      'A burst of radiation from the Sun is reaching Mars. ' +
      'Going into the shielded part of the base keeps the crew safe until it passes.',
    scientificExplanation:
      'Solar particle events raise radiation near the surface. Thick walls and shelters reduce the ' +
      'dose, and surface work is postponed until the level drops.',
    affectedSystems: ['oxygen'],
    triggerCondition: { minDay: 5, probability: 0.04, maxOccurrences: 2 },
    choices: [
      {
        id: 'shelter-in-habitat',
        label: 'Shelter inside the habitat',
        description: 'Everyone moves to the shielded area until the spike passes.',
        consequence: { radiationModifier: 0, durationDays: 0 },
        isOptimal: true,
      },
      {
        id: 'stay-outside-work',
        label: 'Finish the outside work',
        description: 'The job gets done, but the crew takes a higher dose for several days.',
        consequence: { radiationModifier: 0.5, durationDays: 3 },
        isOptimal: false,
      },
    ],
  },
  {
    id: 'supply-cache-found',
    planetId: 'mars',
    title: 'Supply Cache Found!',
    description:
      'A rover spotted an old supply crate buried near the base. It may hold useful parts and fuel. ' +
      'Collecting it takes a short trip, but the reward can help the whole mission.',
    scientificExplanation:
      'Missions plan supply drops and caches across the surface. Recovering spare parts saves resources ' +
      'that would otherwise have to come from Earth, which takes months.',
    affectedSystems: ['water', 'food'],
    triggerCondition: { minDay: 6, probability: 0.04, maxOccurrences: 1 },
    choices: [
      {
        id: 'collect-cache',
        label: 'Collect the supplies',
        description: 'A short trip brings back spare parts. The base runs a little better for five days.',
        consequence: { lifeSupportEfficiencyModifier: 0.05, durationDays: 5 },
        isOptimal: true,
      },
      {
        id: 'leave-cache',
        label: 'Leave it for later',
        description: 'No trip is needed, and nothing changes.',
        consequence: { lifeSupportEfficiencyModifier: 0, durationDays: 0 },
        isOptimal: false,
      },
    ],
  },
]
