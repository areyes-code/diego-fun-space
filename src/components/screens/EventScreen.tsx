import { speciesById, typeColors, typeNames } from '../../data'
import { DragonIcon } from '../DragonIcon'
import { BadgeIcon } from '../BadgeIcon'
import type { BattleEvent, DragonInstance } from '../../types'
import { useEffect, useState, type ReactNode } from 'react'
import { DragonName } from '../DragonName'
import { assetSrcSet, assetVariantUrl } from '../../assets'

interface EventScreenProps {
  event: BattleEvent
  currentPlanet: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  onDismiss: () => void
  party: DragonInstance[]
  playerName: string
  onChampionHeal: (instanceId: string) => void
}

function EventContinueButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  const [secondsLeft, setSecondsLeft] = useState(2)

  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = window.setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [secondsLeft])

  return (
    <button className="primary-button" type="button" onClick={onClick} disabled={secondsLeft > 0}>
      {children}{secondsLeft > 0 ? ` · ${secondsLeft}s` : ''}
    </button>
  )
}

function ChampionCredits({ playerName, onComplete }: { playerName: string; onComplete: () => void }) {
  return (
    <main className="champion-credits-screen" aria-labelledby="champion-credits-title">
      <button className="credits-skip-button" type="button" onClick={onComplete}>Skip credits</button>
      <div className="champion-credits-viewport">
        <div className="champion-credits-roll" onAnimationEnd={onComplete}>
          <img
            className="champion-credits-app-icon"
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            width={300}
            height={300}
            alt="Starcrest Dragons app icon"
          />
          <p className="champion-credits-eyebrow">A JOURNEY BEYOND THE STARS</p>
          <h1 id="champion-credits-title">STARCREST DRAGONS</h1>
          <p className="champion-credits-tagline">You have become the greatest Dragon Tamer in Starcrest.</p>

          <section>
            <h2>The crown has found a new champion!</h2>
            <h1>{playerName}</h1>
          </section>

          <section>
            <h2>The journey</h2>
            <p>Eight planets crossed</p>
            <p>Eight Gym Badges earned</p>
            <p>Jake and the Dark Gang crushed</p>
            <p>Four legendary companions discovered</p>
            <p>Champion Mark defeated</p>
          </section>

          <section>
            <h2>The planets</h2>
            <p>Emberfall · Mossgrove · Voltspire</p>
            <p>Cloudrest · Tidehaven · Frostveil</p>
            <p>Umbralis · Luminara</p>
          </section>

          <section>
            <h2>Every battle mattered</h2>
            <p>Every catch. Every switch. Every brave last move.</p>
            <p>Starcrest will remember them all.</p>
          </section>

          <section className="champion-production-credits">
            <h2>Production Credits</h2>
            <h3 className="champion-credit-row"><span>Game Director</span><strong>Diego</strong></h3>
            <h3 className="champion-credit-row"><span>Executive Producer</span><strong>Diego</strong></h3>
            <h3 className="champion-credit-row"><span>Game Design</span><strong>Diego</strong></h3>
            <h3 className="champion-credit-row"><span>Story &amp; Writing</span><strong>Diego</strong></h3>
            <h3 className="champion-credit-row"><span>Art Direction</span><strong>Diego</strong></h3>
            <h3 className="champion-credit-row"><span>Character Design</span><strong>Diego</strong></h3>
            <h3 className="champion-credit-row"><span>UI / UX Design</span><strong>Diego</strong></h3>
            <h3 className="champion-credit-row"><span>Quality Assurance</span><strong>Diego</strong></h3>
            <h3 className="champion-credit-row"><span>Game Developer</span><strong>Andres</strong></h3>
          </section>

          <section className="champion-special-thanks">
            <h2>Special Thanks</h2>
            <div className="champion-thanks-row">
              <DragonIcon species={speciesById.diegorion} size={128} />
              <p><strong>Diego</strong><small>with Diegorion</small></p>
            </div>
            <div className="champion-thanks-row">
              <DragonIcon species={speciesById.hudsorion} size={128} />
              <p><strong>Hudson</strong><small>with Hudsorion</small></p>
            </div>
            <div className="champion-thanks-row">
              <DragonIcon species={speciesById.phurion} size={128} />
              <p><strong>Phu</strong><small>with Phurion</small></p>
            </div>
            <div className="champion-thanks-row">
              <DragonIcon species={speciesById.vihaarion} size={128} />
              <p><strong>Vihaan</strong><small>with Vihaarion</small></p>
            </div>
          </section>

          <p className="champion-credits-finale">Thank you for playing, {playerName}.</p>
          <p className="champion-credits-end">Your story continues in Luminara.</p>
        </div>
      </div>
    </main>
  )
}

export function EventScreen({ event, currentPlanet, onDismiss, party, playerName, onChampionHeal }: EventScreenProps) {
  const planetClass = `event-planet-${currentPlanet}`

  if (event.kind === 'championCredits') {
    return <ChampionCredits playerName={playerName} onComplete={onDismiss} />
  }

  if (event.kind === 'championRest') {
    const [selectedId, setSelectedId] = useState(
      party.find((dragon) => dragon.hp < dragon.maxHp)?.instanceId ?? party[0]?.instanceId ?? '',
    )
    const selectedDragon = party.find((dragon) => dragon.instanceId === selectedId)
    return (
      <main className="celebration-screen champion-reveal-screen event-planet-8">
        <section className="celebration-card champion-card" role="dialog" aria-modal="true" aria-labelledby="champion-rest-title">
          <p className="eyebrow">Halfway through the championship</p>
          <h1 id="champion-rest-title">A champion's brief respite</h1>
          <p>Mark pauses between phases. Choose one Party dragon to restore to full health.</p>
          <div className="champion-rest-party">
            {party.map((dragon) => (
              <button
                key={dragon.instanceId}
                type="button"
                className={selectedId === dragon.instanceId ? 'champion-rest-option selected' : 'champion-rest-option'}
                onClick={() => setSelectedId(dragon.instanceId)}
              >
                <strong><DragonName species={speciesById[dragon.speciesId]} nickname={dragon.nickname} /></strong>
                <small>{dragon.hp}/{dragon.maxHp} HP</small>
              </button>
            ))}
          </div>
          <button
            className="primary-button"
            type="button"
            disabled={!selectedDragon}
            onClick={() => selectedDragon && onChampionHeal(selectedDragon.instanceId)}
          >
            Restore selected dragon
          </button>
        </section>
      </main>
    )
  }

  if (event.kind === 'championArenaIntro') {
    return (
      <main className="celebration-screen champion-arena-intro-screen">
        <div className="celebration-rays" aria-hidden="true" />
        <section className="celebration-card champion-arena-intro-card" role="dialog" aria-modal="true" aria-labelledby="champion-arena-intro-title">
          <p className="eyebrow">The final stage</p>
          <h1 id="champion-arena-intro-title">The Starcrest Champion Arena</h1>
          <img
            className="champion-arena-event-art"
            src={assetVariantUrl('assets/characters/mark.png', 512)}
            srcSet={assetSrcSet('assets/characters/mark.png', [512, 1024])}
            sizes="(max-width: 900px) 300px, 420px"
            decoding="async"
            alt="Champion Mark"
          />
          <p>Beyond the final gates, eight banners rise beneath Luminara's stars. Mark has mastered every dragon type—and now the entire Starcrest System waits to see if you can surpass its greatest champion.</p>
          <EventContinueButton key={`championArenaIntro-${currentPlanet}`} onClick={onDismiss}>Enter the Champion Arena</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'championBattleRules') {
    return (
      <main className="celebration-screen champion-rules-screen event-planet-8">
        <section className="celebration-card champion-rules-card" role="dialog" aria-modal="true" aria-labelledby="champion-rules-title">
          <p className="eyebrow">Championship battle rules</p>
          <h1 id="champion-rules-title">Switch wisely</h1>
          <div className="champion-rules-list">
            <div>
              <span className="champion-rule-number">1</span>
              <p><strong>Switching is followed by an attack.</strong> After you switch a Party dragon, or Mark counter-switches his active dragon, your next action must be an attack.</p>
            </div>
            <div>
              <span className="champion-rule-number">2</span>
              <p><strong>A fainting dragon is the exception.</strong> If your active dragon faints, you may choose a replacement immediately.</p>
            </div>
            <div>
              <span className="champion-rule-number">3</span>
              <p><strong>Mark can counter-switch freely.</strong> He may answer your attacks or switches with a type advantage. An attack clears the switch lock for the following turn.</p>
            </div>
          </div>
          <p className="champion-rules-hint">When switching is locked, the Party buttons explain: “Attack this turn before switching again.”</p>
          <EventContinueButton key="championBattleRules" onClick={onDismiss}>Begin the championship</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'championReveal') {
    return (
      <main className="celebration-screen champion-reveal-screen event-planet-8">
        <div className="celebration-rays" aria-hidden="true" />
        <section className="celebration-card champion-card" role="dialog" aria-modal="true" aria-labelledby="champion-reveal-title">
          <p className="eyebrow">The four legends have answered</p>
          <h1 id="champion-reveal-title">Champion Mark awaits</h1>
          <img
            className="champion-event-portrait"
            src={assetVariantUrl('assets/characters/mark.png', 512)}
            srcSet={assetSrcSet('assets/characters/mark.png', [512, 1024])}
            sizes="(max-width: 900px) 300px, 420px"
            decoding="async"
            alt="Champion Mark"
          />
          <p>The Starcrest legends recognize your journey. Luminara's summit is open—the final challenge against Champion Mark can begin.</p>
          <EventContinueButton key="championReveal" onClick={onDismiss}>Face Champion Mark</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'championVictory') {
    return (
      <main className="celebration-screen champion-victory-screen event-planet-8">
        <div className="celebration-rays" aria-hidden="true" />
        <section className="celebration-card champion-card" role="dialog" aria-modal="true" aria-labelledby="champion-victory-title">
          <p className="eyebrow">A new Starcrest legend</p>
          <h1 id="champion-victory-title">Champion Mark defeated!</h1>
          <div className="champion-crowning-frame">
            <img
              className="champion-crowning-scene"
              src={assetVariantUrl('assets/characters/champion-crowning.png', 1280)}
              srcSet={assetSrcSet('assets/characters/champion-crowning.png', [1280, 1536])}
              sizes="(max-width: 900px) 520px, 680px"
              decoding="async"
              alt="Champion Mark offering the Starcrest crown to the new champion"
            />
          </div>
          <p>Mark offers you the Starcrest crown. Your eight badges, four legendary companions, and unbroken journey have made you the new Champion of the Starcrest System.</p>
          <EventContinueButton key="championVictory" onClick={onDismiss}>Claim the Starcrest crown</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'legendaryReveal') {
    return (
      <main className="celebration-screen legendary-reveal-screen event-planet-8">
        <div className="celebration-rays" aria-hidden="true" />
        <section className="celebration-card legendary-reveal-card" role="dialog" aria-modal="true" aria-labelledby="legendary-reveal-title">
          <p className="eyebrow">One final quest</p>
          <h1 id="legendary-reveal-title">Four legends await</h1>
          <div className="legendary-silhouettes" aria-hidden="true">
            <span>?</span><span>?</span><span>?</span><span>?</span>
          </div>
          <p>Auriel reveals a final truth: Champion Mark will face you only after you capture the four legendary Dragons. Their names and hiding places remain unknown—continue exploring the Starcrest System.</p>
          <EventContinueButton key="legendaryReveal" onClick={onDismiss}>Begin the legendary quest</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'legendaryEncounter') {
    const species = speciesById[event.speciesId]
    return (
      <main className={`celebration-screen legendary-encounter-screen ${planetClass}`}>
        <div className="celebration-rays" aria-hidden="true" />
        <section className="celebration-card" role="dialog" aria-modal="true" aria-labelledby="legendary-encounter-title">
          <p className="eyebrow">Legendary Dragon discovered</p>
          <h1 id="legendary-encounter-title">{species.name}</h1>
          <div className="catch-reveal">
            <DragonIcon species={species} size={240} battleMode />
          </div>
          <div className="detail-pills">
            <span style={{ background: typeColors[species.type] }}>{typeNames[species.type]}</span>
            <span>Legendary</span>
          </div>
          <p>{species.description} It will not faint, but it may escape if the capture fails.</p>
          <EventContinueButton key={`legendaryEncounter-${event.speciesId}`} onClick={onDismiss}>Face the legend</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'lightEncounter') {
    const species = speciesById[event.speciesId]
    return (
      <main className={`celebration-screen catch-celebration ${planetClass}`}>
        <div className="celebration-rays" aria-hidden="true" />
        <section className="celebration-card catch-card" role="dialog" aria-modal="true" aria-labelledby="light-encounter-title">
          <p className="eyebrow">A rare Light Dragon appears</p>
          <h1 id="light-encounter-title">A radiant presence emerges…</h1>
          <div className="catch-reveal">
            <div className="catch-sparkles" aria-hidden="true">
              <span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span>
            </div>
            <DragonIcon species={species} size={230} battleMode />
          </div>
          <div className="detail-pills">
            <span style={{ background: typeColors.light }}>{typeNames.light}</span>
            <span>Story encounter</span>
          </div>
          <p>{species.name}, a mysterious Light dragon rarely seen on this planet, has chosen to reveal itself. It will not faint—earn its trust by weakening it, then catch it.</p>
          <EventContinueButton key={`lightEncounter-${event.speciesId}`} onClick={onDismiss}>Face {species.name}</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'evolution') {
    const before = speciesById[event.beforeId]
    const after = speciesById[event.afterId]
    return (
      <main className="celebration-screen evolution-celebration">
        <div className="celebration-rays" aria-hidden="true" />
        <section className="celebration-card" role="dialog" aria-modal="true" aria-labelledby="evolution-title">
          <p className="eyebrow">What a glow-up!</p>
          <h1 id="evolution-title">{before.name} evolved!</h1>
          <div className="evolution-reveal">
            <div className="evolution-before">
              <DragonIcon species={before} size={170} battleMode />
              <strong>{before.name}</strong>
            </div>
            <span className="evolution-arrow" aria-hidden="true">➜</span>
            <div className="evolution-after">
              <DragonIcon species={after} size={210} battleMode />
              <strong>{after.name}</strong>
              <span className="type-pill" style={{ background: typeColors[after.type] }}>{typeNames[after.type]}</span>
            </div>
          </div>
          <p>{after.description}</p>
          <EventContinueButton key={`evolution-${event.afterId}`} onClick={onDismiss}>Amazing!</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'catch') {
    const caughtSpecies = speciesById[event.speciesId]
    return (
      <main className={`celebration-screen catch-celebration ${planetClass}`}>
        <div className="celebration-rays" aria-hidden="true" />
        <section className="celebration-card catch-card" role="dialog" aria-modal="true" aria-labelledby="catch-title">
          <p className="eyebrow">Gotcha!</p>
          <h1 id="catch-title">{caughtSpecies.name} joined your team!</h1>
          <div className="catch-reveal">
            <div className="catch-sparkles" aria-hidden="true">
              <span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span>
            </div>
            <div className="capture-star" aria-hidden="true">★</div>
            <DragonIcon species={caughtSpecies} size={230} battleMode />
          </div>
          <div className="detail-pills">
            <span style={{ background: typeColors[caughtSpecies.type] }}>{typeNames[caughtSpecies.type]}</span>
            <span>{event.joinedParty ? 'Added to party' : 'Saved to the Dragon Dex'}</span>
          </div>
          <p>{caughtSpecies.description}</p>
          <EventContinueButton key={`catch-${event.speciesId}`} onClick={onDismiss}>
            {event.joinedParty ? 'Welcome aboard!' : 'See my team'}
          </EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'escape') {
    const escapedSpecies = speciesById[event.speciesId]
    return (
      <main className={`celebration-screen escape-event ${planetClass}`}>
        <section className="celebration-card escape-card" role="dialog" aria-modal="true" aria-labelledby="escape-title">
          <p className="eyebrow">It got away!</p>
          <h1 id="escape-title">{escapedSpecies.name} escaped</h1>
          <div className="catch-reveal escape-reveal">
            <span className="escape-motion" aria-hidden="true">···</span>
            <DragonIcon species={escapedSpecies} size={230} battleMode />
          </div>
          <div className="detail-pills">
            <span style={{ background: typeColors[escapedSpecies.type] }}>{typeNames[escapedSpecies.type]}</span>
            <span>{event.attempts} {event.attempts === 1 ? 'catch try' : 'catch tries'}</span>
          </div>
          <p>{escapedSpecies.name} found an opening and darted out of sight. A fresh encounter could give you another chance.</p>
          <EventContinueButton key={`escape-${event.speciesId}`} onClick={onDismiss}>Back to exploring</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'jakeVictory') {
    return (
      <main className="celebration-screen jake-victory-celebration event-planet-7">
        <div className="jake-victory-rays" aria-hidden="true" />
        <section className="celebration-card jake-victory-card" role="dialog" aria-modal="true" aria-labelledby="jake-victory-title">
          <p className="eyebrow">Dark Gang defeated</p>
          <h1 id="jake-victory-title">Jake's shadow has fallen!</h1>
          <div className="jake-victory-reveal">
            <img
              src={assetVariantUrl('assets/map-locations/umbralis/jake-fortress.png', 512)}
              srcSet={assetSrcSet('assets/map-locations/umbralis/jake-fortress.png', [512, 1024])}
              sizes="420px"
              decoding="async"
              alt=""
            />
            <span className="jake-victory-seal"><BadgeIcon type="dark" size={64} /></span>
          </div>
          <h2>The Dark Gang is over</h2>
          <p>Jake's strongest dragons could not stop you. Umbralis is free from the gang at last—and one major obstacle between you and Champion Mark is gone.</p>
          <EventContinueButton key="jakeVictory" onClick={onDismiss}>Restore peace to Umbralis</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'jakeReveal') {
    return (
      <main className="celebration-screen jake-reveal-celebration event-planet-7">
        <section className="celebration-card ambush-card jake-reveal-card" role="dialog" aria-modal="true" aria-labelledby="jake-reveal-title">
          <p className="eyebrow">A hidden threat</p>
          <h1 id="jake-reveal-title">The fortress awakens</h1>
          <div className="jake-reveal-art">
            <img
              src={assetVariantUrl('assets/map-locations/umbralis/jake-fortress.png', 512)}
              srcSet={assetSrcSet('assets/map-locations/umbralis/jake-fortress.png', [512, 1024])}
              sizes="420px"
              decoding="async"
              alt=""
            />
          </div>
          <p>The Eclipse Badge opens the way, but your journey is not finished on Umbralis. Jake, leader of the Dark Gang, is waiting in the fortress above. Defeat him before continuing toward Luminara.</p>
          <EventContinueButton key="jakeReveal" onClick={onDismiss}>Find Jake's fortress</EventContinueButton>
        </section>
      </main>
    )
  }

  if (event.kind === 'ambush') {
    return (
      <main className="celebration-screen ambush-event event-planet-dark">
        <div className="ambush-warning" aria-hidden="true">!</div>
        <section className="celebration-card ambush-card" role="dialog" aria-modal="true" aria-labelledby="ambush-title">
          <p className="eyebrow">{event.fortress ? 'Dark Gang Fortress' : 'Dark Gang Ambush'}</p>
          <h1 id="ambush-title">{event.fortress ? 'Jake awaits inside' : "You've been ambushed!"}</h1>
          <div className="ambush-emblem" aria-hidden="true">
            <span />
            <strong>✦</strong>
            <span />
          </div>
          <p>{event.fortress
            ? 'With the Eclipse Badge earned, the fortress gates open. Defeat Jake and end the Dark Gang’s threat to Umbralis.'
            : `${event.captainName} has cornered you during your wild exploration. Defeat the Gang's team to escape safely.`}</p>
          <EventContinueButton key={`ambush-${event.captainName}`} onClick={onDismiss}>{event.fortress ? 'Challenge Jake' : 'Face the Dark Gang'}</EventContinueButton>
        </section>
      </main>
    )
  }

  const badgeName = event.badge === 'Ember' ? 'Ember Badge' : event.badge === 'Bloom' ? 'Bloom Badge' : event.badge === 'Spark' ? 'Spark Badge' : event.badge === 'Breeze' ? 'Breeze Badge' : event.badge === 'Tide' ? 'Tide Badge' : event.badge === 'Frost' ? 'Frost Badge' : event.badge === 'Eclipse' ? 'Eclipse Badge' : 'Radiant Badge'
  const badgeType = event.badge === 'Ember' ? 'fire' : event.badge === 'Bloom' ? 'grass' : event.badge === 'Spark' ? 'electric' : event.badge === 'Breeze' ? 'cloud' : event.badge === 'Tide' ? 'water' : event.badge === 'Frost' ? 'ice' : event.badge === 'Eclipse' ? 'dark' : 'light'
  return (
    <main className={`celebration-screen badge-celebration ${planetClass}`}>
      <div className="celebration-rays" aria-hidden="true" />
      <section className="celebration-card badge-card" role="dialog" aria-modal="true" aria-labelledby="badge-title">
        <p className="eyebrow">Gym Victory</p>
        <h1 id="badge-title">You defeated {event.badge === 'Ember' ? 'Sol' : event.badge === 'Bloom' ? 'Moss' : event.badge === 'Spark' ? 'Volt' : event.badge === 'Breeze' ? 'Cirrus' : event.badge === 'Tide' ? 'Marina' : event.badge === 'Frost' ? 'Glacia' : event.badge === 'Eclipse' ? 'Nyx' : 'Auriel'}!</h1>
        <div className={`earned-badge ${badgeType}`} aria-label={badgeName}>
          {badgeType === 'fire' ? (
            <>
              <span className="badge-wing left" />
              <span className="badge-gem"><BadgeIcon type="fire" size={46} /></span>
              <span className="badge-wing right" />
            </>
          ) : badgeType === 'grass' ? (
            <>
              <span className="badge-leaf left" />
              <span className="badge-gem"><BadgeIcon type="grass" size={42} /></span>
              <span className="badge-leaf right" />
            </>
          ) : badgeType === 'electric' ? (
            <span className="badge-bolt"><BadgeIcon type="electric" size={48} /></span>
          ) : badgeType === 'cloud' ? (
            <span className="badge-cloud"><BadgeIcon type="cloud" size={50} /></span>
          ) : badgeType === 'water' ? (
            <span className="badge-wave"><BadgeIcon type="water" size={47} /></span>
          ) : badgeType === 'ice' ? (
            <span className="badge-snowflake"><BadgeIcon type="ice" size={52} /></span>
          ) : badgeType === 'dark' ? (
            <span className="badge-eclipse"><BadgeIcon type="dark" size={46} /></span>
          ) : (
            <span className="badge-radiant"><BadgeIcon type="light" size={48} /></span>
          )}
        </div>
        <h2>{badgeName}</h2>
        <p>{badgeType === 'fire'
          ? 'Emberfall recognizes your courage. Fire dragons will remember your brave start.'
          : badgeType === 'grass'
            ? 'Mossgrove recognizes your teamwork. Voltspire is now visible in the Starcrest System.'
            : badgeType === 'electric'
              ? 'Voltspire recognizes your precision. Cloudrest now rises into view.'
              : badgeType === 'cloud'
                ? 'Cloudrest recognizes your adaptability. Tidehaven is now visible in the Starcrest System.'
                : badgeType === 'water'
                  ? 'Tidehaven recognizes your resolve. Frostveil now glows beneath the aurora.'
                  : badgeType === 'ice'
                    ? 'Frostveil recognizes your calm under pressure. Umbralis now appears beyond the moonlit route.'
                    : badgeType === 'dark'
                      ? 'Umbralis recognizes your courage in the dark. Luminara now shines in the Starcrest System.'
                      : 'Luminara recognizes your compassion. The path to the champion can finally begin.'}</p>
        <EventContinueButton key={`badge-${event.badge}`} onClick={onDismiss}>Add to my badges</EventContinueButton>
      </section>
    </main>
  )
}
