import { createDragon, dragonSpecies, getEffectiveness, speciesById } from '../data'
import type { DragonInstance, GameSave, Move } from '../types'

export interface AttackResult {
  hit: boolean
  damage: number
  effectiveness: number
}

interface AttackOptions {
  accuracyCheck?: boolean
  attackScale?: number
  defenseScale?: number
  variance?: boolean
}

export function resolveAttack(
  attacker: DragonInstance,
  defender: DragonInstance,
  move: Move,
  roll: () => number = Math.random,
  options: AttackOptions = {},
): AttackResult {
  const hit = options.accuracyCheck === false || roll() * 100 <= move.accuracy
  if (!hit) return { hit: false, damage: 0, effectiveness: 1 }

  const defenderSpecies = speciesById[defender.speciesId]
  const effectiveness = getEffectiveness(move.type, defenderSpecies.type)
  const variance = options.variance === false ? 1 : 0.88 + roll() * 0.24
  const attackScale = options.attackScale ?? 0.32
  const defenseScale = options.defenseScale ?? 0.18
  const damage = Math.max(
    1,
    Math.round(
      (move.power + attacker.attack * attackScale - defender.defense * defenseScale)
      * effectiveness
      * variance,
    ),
  )
  return { hit: true, damage, effectiveness }
}

export function gainExperience(dragon: DragonInstance, amount: number): DragonInstance {
  let level = dragon.level
  let xp = dragon.xp + amount
  let maxHp = dragon.maxHp
  let hp = dragon.hp
  let attack = dragon.attack
  let defense = dragon.defense

  const species = speciesById[dragon.speciesId]
  const isLegendary = legendaryDragonIds.includes(species.id as typeof legendaryDragonIds[number])
  const maxLevel = !isLegendary && species.stage === 3 ? 59 : Number.POSITIVE_INFINITY
  while (xp >= level * 10 && level < maxLevel) {
    xp -= level * 10
    level += 1
    maxHp += 5
    hp = Math.min(maxHp, hp + 5)
    attack += 2
    defense += 2
  }

  return { ...dragon, level, xp, hp, maxHp, attack, defense }
}

export function evolveInstance(
  dragon: DragonInstance,
): { instance: DragonInstance; beforeId: string; afterId: string } | null {
  const species = speciesById[dragon.speciesId]
  if (!species.evolvesAt || !species.evolvesTo || dragon.level < species.evolvesAt) return null

  const evolved = createDragon(species.evolvesTo, dragon.level)
  const hpBonus = Math.max(0, evolved.maxHp - dragon.maxHp)
  return {
    beforeId: dragon.speciesId,
    afterId: species.evolvesTo,
    instance: {
      ...evolved,
      instanceId: dragon.instanceId,
      nickname: dragon.nickname,
      xp: dragon.xp,
      hp: Math.min(evolved.maxHp, dragon.hp + hpBonus),
    },
  }
}

export function effectivenessText(effectiveness: number): string {
  if (effectiveness > 1) return ' It was super effective!'
  if (effectiveness < 1) return ' It was not very effective.'
  return ''
}

export function getWildEncounterLevel(stage: 1 | 2, roll: () => number = Math.random): number {
  if (stage === 1) return 5 + Math.floor(roll() * 3)
  return roll() < 0.10 ? 9 : 8
}

export function getWildEncounter(roll: () => number = Math.random): { speciesId: string; level: number } {
  const stage: 1 | 2 = roll() < 0.6 ? 1 : 2
  const pool = dragonSpecies.filter((species) =>
    species.stage === stage
    && species.type !== 'light'
    && !(legendaryDragonIds as readonly string[]).includes(species.id),
  )
  const speciesId = pool[Math.floor(roll() * pool.length)].id
  return { speciesId, level: getWildEncounterLevel(stage, roll) }
}

export function isDarkGangAmbush(roll: () => number = Math.random): boolean {
  return roll() < 0.15
}

export function doesWildDragonRunAway(attempt: number, roll: () => number = Math.random): boolean {
  const runChance = attempt >= 3 ? 1 : attempt === 2 ? 0.6 : 0.2
  return roll() < runChance
}

export function getCaptureChance(currentHp: number, maxHp: number, targetLevel = 5): number {
  if (maxHp <= 0) return 0.05
  const hpRatio = Math.min(1, Math.max(0, currentHp / maxHp))
  const hpChance = 0.15 + (1 - hpRatio) * 0.75
  const levelPenalty = Math.min(0.3, Math.max(0, targetLevel - 9) * 0.005)
  return Math.min(0.9, Math.max(0.05, hpChance - levelPenalty))
}

export interface CaptureAttemptResult {
  caught: boolean
  escaped: boolean
  chance: number
}

export function resolveCaptureAttempt(
  currentHp: number,
  maxHp: number,
  attempt: number,
  canEscape: boolean,
  roll: () => number = Math.random,
  itemMultiplier = 1,
  targetLevel = 5,
): CaptureAttemptResult {
  const chance = Math.min(0.9, Math.max(0.05, getCaptureChance(currentHp, maxHp, targetLevel) * itemMultiplier))
  const caught = roll() < chance
  return {
    caught,
    escaped: !caught && canEscape && doesWildDragonRunAway(attempt, roll),
    chance,
  }
}

export function getLightEncounterPlanet(planet: number): 1 | 3 | 5 | 7 | null {
  return planet === 1 || planet === 3 || planet === 5 || planet === 7 ? planet : null
}

export function doesLightEncounterAppear(roll: () => number = Math.random): boolean {
  return roll() < 0.2
}

export function getLightEncounter(planet: 1 | 3 | 5 | 7): { speciesId: string; level: number } {
  const encounters = {
    1: { speciesId: 'lumopod', level: 6 },
    3: { speciesId: 'gleamlet', level: 14 },
    5: { speciesId: 'prismglow', level: 24 },
    7: { speciesId: 'haloflare', level: 34 },
  } as const
  return encounters[planet]
}

export const legendaryDragonIds = ['vihaarion', 'hudsorion', 'phurion', 'diegorion'] as const

export function getLegendaryEncounter(
  planet: number,
  save: Pick<GameSave, 'badges' | 'caught'>,
  roll: () => number = Math.random,
): { speciesId: typeof legendaryDragonIds[number]; level: number } | null {
  if (!save.badges.includes('Radiant')) return null

  const planetLegend: Partial<Record<number, 'vihaarion' | 'hudsorion' | 'phurion' | 'diegorion'>> = {
    1: 'vihaarion',
    2: 'hudsorion',
    3: 'phurion',
    8: 'diegorion',
  }
  const speciesId = planetLegend[planet]
  if (!speciesId || save.caught.includes(speciesId)) return null
  if (speciesId === 'diegorion' && !['vihaarion', 'hudsorion', 'phurion'].every((id) => save.caught.includes(id))) {
    return null
  }
  if (roll() >= 0.1) return null
  return { speciesId, level: speciesId === 'diegorion' ? 70 : 60 }
}

export type TrainerBattleKind = 'fireGym' | 'grassGym' | 'electricGym' | 'cloudGym' | 'waterGym' | 'iceGym' | 'darkGym' | 'lightGym' | 'gang' | 'jakeBoss' | 'champion'

export function applyAttackExperience(dragon: DragonInstance, damageDealt: number): {
  instance: DragonInstance
  evolution: ReturnType<typeof evolveInstance>
  xpGain: number
} {
  const xpGain = Math.max(1, Math.ceil(damageDealt / 3))
  const instance = gainExperience(dragon, xpGain)
  const evolution = evolveInstance(instance)
  return { instance: evolution?.instance ?? instance, evolution, xpGain }
}

export function getChampionCounterIndex(team: DragonInstance[], opponent: DragonInstance): number {
  const opponentType = speciesById[opponent.speciesId].type
  let bestIndex = -1
  let bestEffectiveness = -1
  team.forEach((dragon, index) => {
    if (dragon.hp <= 0) return
    const effectiveness = getEffectiveness(speciesById[dragon.speciesId].type, opponentType)
    if (effectiveness > bestEffectiveness) {
      bestEffectiveness = effectiveness
      bestIndex = index
    }
  })
  return bestIndex
}

export function getOpponentTeam(
  kind: TrainerBattleKind,
  phase: 0 | 1 | 2 = 2,
  gangProgressPlanet: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 = 1,
  roll: () => number = Math.random,
): DragonInstance[] {
  if (kind === 'fireGym') {
    const teams = [
      [['sparkfox', 5], ['cindrake', 6], ['glowmoth', 7]],
      [['flamewhisk', 8], ['fluxite', 9], ['pyrocub', 10]],
      [['infernotail', 12], ['infernastra', 14], ['rubyblaze', 14], ['ashrex', 16]],
    ] as const
    return teams[phase].map(([speciesId, level]) => createDragon(speciesId, level))
  }
  if (kind === 'grassGym') {
    const teams = [
      [['budlet', 7], ['sproutkin', 8], ['seedpip', 9]],
      [['florwick', 10], ['leafling', 11], ['thornling', 12]],
      [['bloomstrider', 14], ['canopyshade', 16], ['bramblewhip', 16], ['groveclaw', 18]],
    ] as const
    return teams[phase].map(([speciesId, level]) => createDragon(speciesId, level))
  }
  if (kind === 'electricGym') {
    const teams = [
      [['zappup', 9], ['voltick', 10], ['sparkwheel', 11], ['buzzcoil', 12]],
      [['volthare', 12], ['volthorn', 13], ['gearstrike', 14], ['spiralvolt', 15]],
      [['stormaxa', 17], ['thundermaw', 19], ['turbovolt', 19], ['shockfuzz', 21]],
    ] as const
    return teams[phase].map(([speciesId, level]) => createDragon(speciesId, level))
  }
  if (kind === 'cloudGym') {
    const teams = [
      [['mistlet', 13], ['pufflet', 14], ['cumulus', 15], ['mistwhisper', 15]],
      [['nimbuskit', 16], ['cirruspaw', 17], ['stratolift', 18], ['fogwhirler', 18]],
      [['aerowisp', 21], ['skycrest', 23], ['cumulussovereign', 23], ['nimbusdancer', 25]],
    ] as const
    return teams[phase].map(([speciesId, level]) => createDragon(speciesId, level))
  }
  if (kind === 'waterGym') {
    const teams = [
      [['puddlefin', 17], ['shellfin', 18], ['coralkit', 19], ['bubblekin', 19]],
      [['tidehopper', 20], ['marivolt', 21], ['reefsprite', 22], ['floatwhisper', 22]],
      [['leviquill', 25], ['tidewyrm', 27], ['coraluxe', 27], ['aeroquell', 29]],
    ] as const
    return teams[phase].map(([speciesId, level]) => createDragon(speciesId, level))
  }
  if (kind === 'iceGym') {
    const teams = [
      [['frostle', 21], ['chillka', 22], ['frostpip', 23], ['snowmite', 23]],
      [['glacibun', 24], ['frosthorn', 25], ['glacielf', 26], ['blizzkit', 26]],
      [['boreastra', 29], ['cryowyrm', 31], ['icewarden', 31], ['frostdrake', 33]],
    ] as const
    return teams[phase].map(([speciesId, level]) => createDragon(speciesId, level))
  }
  if (kind === 'darkGym') {
    const teams = [
      [['shadee', 25], ['dusklit', 26], ['glimspeck', 27], ['veilcat', 27]],
      [['noxibear', 28], ['nightfang', 29], ['shadowmind', 30], ['shadowstalk', 30]],
      [['umbrawyrm', 33], ['voidscale', 35], ['noctilith', 35], ['phantomcrest', 37]],
    ] as const
    return teams[phase].map(([speciesId, level]) => createDragon(speciesId, level))
  }
  if (kind === 'lightGym') {
    const teams = [
      [['lumopod', 29], ['gleamlet', 30], ['prismglow', 31], ['haloflare', 31]],
      [['rayfaun', 32], ['rayhorn', 33], ['rainbright', 34], ['coronaflame', 34]],
      [['solcrest', 37], ['dawnflare', 39], ['prismarch', 39], ['radianthalo', 41]],
    ] as const
    return teams[phase].map(([speciesId, level]) => createDragon(speciesId, level))
  }
  if (kind === 'jakeBoss') {
    return [
      createDragon('nightfang', 34),
      createDragon('voidscale', 38),
      createDragon('noctilith', 38),
      createDragon('umbrawyrm', 42),
    ]
  }
  if (kind === 'champion') {
    const championSpecies = ['ashrex', 'groveclaw', 'shockfuzz', 'nimbusdancer', 'aeroquell', 'frostdrake', 'phantomcrest', 'radianthalo']
    for (let index = championSpecies.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(roll() * (index + 1))
      ;[championSpecies[index], championSpecies[swapIndex]] = [championSpecies[swapIndex], championSpecies[index]]
    }
    const championMoveSets: Record<string, [Move, Move, Move]> = {
      ashrex: [
        { name: 'Champion Flare', type: 'fire', power: 36, accuracy: 95 },
        { name: 'Starcrest Inferno', type: 'fire', power: 38, accuracy: 90 },
        { name: 'Crownfire', type: 'fire', power: 30, accuracy: 100 },
      ],
      groveclaw: [
        { name: 'Champion Canopy', type: 'grass', power: 35, accuracy: 95 },
        { name: 'Worldroot Strike', type: 'grass', power: 38, accuracy: 90 },
        { name: 'Crestbloom', type: 'grass', power: 30, accuracy: 100 },
      ],
      shockfuzz: [
        { name: 'Champion Voltage', type: 'electric', power: 36, accuracy: 95 },
        { name: 'Starcrest Thunder', type: 'electric', power: 38, accuracy: 90 },
        { name: 'Royal Static', type: 'electric', power: 31, accuracy: 100 },
      ],
      nimbusdancer: [
        { name: 'Champion Tempest', type: 'cloud', power: 35, accuracy: 95 },
        { name: 'Crownstorm', type: 'cloud', power: 37, accuracy: 92 },
        { name: 'Skycrest Gust', type: 'cloud', power: 31, accuracy: 100 },
      ],
      aeroquell: [
        { name: 'Champion Torrent', type: 'water', power: 36, accuracy: 95 },
        { name: 'Starcrest Current', type: 'water', power: 38, accuracy: 90 },
        { name: 'Royal Wave', type: 'water', power: 31, accuracy: 100 },
      ],
      frostdrake: [
        { name: 'Champion Blizzard', type: 'ice', power: 35, accuracy: 95 },
        { name: 'Crownfrost', type: 'ice', power: 38, accuracy: 90 },
        { name: 'Royal Glacier', type: 'ice', power: 31, accuracy: 100 },
      ],
      phantomcrest: [
        { name: 'Champion Eclipse', type: 'dark', power: 36, accuracy: 95 },
        { name: 'Starcrest Shadow', type: 'dark', power: 38, accuracy: 90 },
        { name: 'Royal Veil', type: 'dark', power: 31, accuracy: 100 },
      ],
      radianthalo: [
        { name: 'Champion Radiance', type: 'light', power: 38, accuracy: 95 },
        { name: 'Starcrest Ascension', type: 'light', power: 52, accuracy: 88 },
        { name: 'Final Halo', type: 'light', power: 34, accuracy: 100 },
      ],
    }
    return championSpecies.map((speciesId) => {
      const dragon = createDragon(speciesId, 59)
      return {
        ...dragon,
        attack: Math.round(dragon.attack * 1.05),
        defense: Math.round(dragon.defense * 1.05),
        moves: [...championMoveSets[speciesId]],
      }
    })
  }
  const gangTeams = [
    [['shadee', 7]],
    [['shadee', 9], ['noxibear', 12]],
    [['dusklit', 13], ['noxibear', 16]],
    [['veilcat', 17], ['nightfang', 20], ['umbrawyrm', 20]],
    [['veilcat', 21], ['nightfang', 24], ['umbrawyrm', 24]],
    [['shadowstalk', 25], ['voidscale', 28], ['umbrawyrm', 28]],
    [['shadowstalk', 29], ['nightfang', 31], ['voidscale', 33], ['umbrawyrm', 33]],
    [['phantomcrest', 34], ['nightfang', 36], ['voidscale', 38], ['noctilith', 38]],
  ] as const
  return gangTeams[gangProgressPlanet - 1].map(([speciesId, level]) => createDragon(speciesId, level))
}
