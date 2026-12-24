import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getTickAtTime, type PlaybackTimeline } from "./PlaybackTimeline"
import { type LoopSetting, Player } from "./Player"
import type { PlayerEvent } from "./PlayerEvent"

describe("getTickAtTime", () => {
  // loops from 200 to 100 at time 1100, then nothing is scheduled until 1200
  const timeline: PlaybackTimeline = [
    { startTime: 1000, endTime: 1100, startTick: 100, endTick: 200 },
    { startTime: 1100, endTime: 1150, startTick: 100, endTick: 150 },
    { startTime: 1200, endTime: 1300, startTick: 150, endTick: 350 },
  ]

  it.each([
    ["before the first segment", 900, 100],
    ["inside a segment", 1050, 150],
    ["just before a jump", 1099, 199],
    ["at a jump", 1100, 100],
    ["in a gap", 1175, 150],
    ["in a segment of another tempo", 1250, 250],
    ["after the last segment", 2000, 350],
  ])("%s", (_, time, tick) => {
    expect(getTickAtTime(timeline, time)).toBeCloseTo(tick, 6)
  })
})

describe("Player.timeline", () => {
  // With timebase 500 and 120 bpm, 1 tick == 1 ms
  const TIMEBASE = 500

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: [
        "setInterval",
        "clearInterval",
        "setTimeout",
        "clearTimeout",
        "Date",
        "performance",
      ],
      now: 0,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const setTempo = (tick: number, bpm: number): PlayerEvent => ({
    tick,
    trackId: 0,
    type: "meta",
    subtype: "setTempo",
    microsecondsPerBeat: 60000000 / bpm,
  })

  // Plays a song with a note every 7 ticks, and keeps the time each note is
  // heard and the tick that was shown in every millisecond
  const createSession = (tempos: PlayerEvent[] = []) => {
    const heard: { time: number; tick: number }[] = []
    const shown: number[] = []
    const timelines: PlaybackTimeline[] = []
    const notes = Array.from(
      { length: 1000 },
      (_, i): PlayerEvent => ({
        tick: i * 7,
        trackId: 0,
        type: "channel",
        subtype: "noteOn",
        channel: 0,
        noteNumber: 60,
        velocity: 100,
      }),
    )
    const events = [...tempos, ...notes]
    const player = new Player(
      {
        activate: () => {},
        sendEvent: (e, delayTime, timestampNow) => {
          if ("subtype" in e && e.subtype === "noteOn") {
            heard.push({
              time: timestampNow + delayTime * 1000,
              tick: (e as unknown as { tick: number }).tick,
            })
          }
        },
      },
      {
        timebase: TIMEBASE,
        endOfSong: 100000,
        getEvents: (start, end) =>
          events.filter((e) => e.tick >= start && e.tick < end),
        getCurrentStateEvents: () => [],
      },
    )

    return {
      player,
      shown,
      heard,
      advance: (ms: number) => {
        for (let i = 0; i < ms; i++) {
          vi.advanceTimersByTime(1)
          timelines[performance.now()] = player.timeline
          shown[performance.now()] = getTickAtTime(
            player.timeline,
            performance.now(),
          )
        }
      },
      // the tick shown at the time each note is heard, minus the tick of the note
      errors: (from = 0) =>
        heard
          .filter(
            ({ time }) =>
              time >= from && timelines[Math.floor(time)] !== undefined,
          )
          .map(({ time, tick }) => {
            // a hair later, so that rounding does not fall before a jump
            const t = time + 1e-6
            return getTickAtTime(timelines[Math.floor(t)], t) - tick
          }),
    }
  }

  const expectInSync = (errors: number[]) => {
    expect(errors.length).toBeGreaterThan(20)
    expect(Math.max(...errors.map(Math.abs))).toBeLessThan(1e-4)
  }

  const loop = (begin: number, end: number): LoopSetting => ({
    begin,
    end,
    enabled: true,
  })

  it("shows every note when it is heard", () => {
    const s = createSession()
    s.player.play()
    s.advance(1000)
    expectInSync(s.errors())
    // the first timer runs 50 ms after play()
    expect(s.shown[50]).toBe(0)
    expect(s.shown[1000]).toBeCloseTo(950, 6)
  })

  it("does not jump to the loop when playing from before it", () => {
    const s = createSession()
    s.player.loop = loop(500, 800)
    s.player.play()
    s.advance(1500)
    expectInSync(s.errors())
    expect(s.shown[250]).toBeCloseTo(200, 6)
  })

  it("plays up to the end of the loop before going back", () => {
    const s = createSession()
    s.player.loop = loop(130, 330)
    s.player.play()
    s.advance(1500)
    expectInSync(s.errors())
    expect(s.shown[379]).toBeCloseTo(329, 6)
    expect(s.shown[381]).toBeCloseTo(131, 6)
  })

  // The scheduler jumps at most once per timer, so it runs out of such a loop
  it("shows what is heard with a loop shorter than the timer interval", () => {
    const s = createSession()
    s.player.loop = loop(200, 230)
    s.player.play()
    s.advance(1500)
    expectInSync(s.errors())
  })

  it("is not affected by a loop range changed after it was scheduled", () => {
    const s = createSession()
    s.player.loop = loop(100, 300)
    s.player.play()
    // the jump at 350 ms is scheduled at 250 ms
    s.advance(300)
    s.player.loop = loop(0, 900)
    s.advance(700)
    expectInSync(s.errors())
    expect(s.shown[349]).toBeCloseTo(299, 6)
    expect(s.shown[351]).toBeCloseTo(101, 6)
  })

  it.each([
    ["forward", 3003],
    ["backward", 7],
  ])("waits at the destination of a seek %s", (_, tick) => {
    const s = createSession()
    s.player.play()
    s.advance(420)
    s.player.position = tick
    expect(getTickAtTime(s.player.timeline, performance.now())).toBe(tick)
    s.advance(1000)
    // scheduled by the timer at 450 ms, heard 100 ms later
    expect(s.shown.slice(421, 551).every((t) => t === tick)).toBe(true)
    expectInSync(s.errors(550))
  })

  it("waits at the start of the loop after seeking there", () => {
    const s = createSession()
    s.player.loop = loop(700, 1400)
    s.player.position = 1050
    s.player.play()
    s.advance(120)
    s.player.position = 700
    s.advance(1000)
    expect(s.shown.slice(121, 251).every((t) => t === 700)).toBe(true)
    expectInSync(s.errors(250))
  })

  it("follows a tempo that gets slower", () => {
    const s = createSession([setTempo(300, 100)])
    s.player.play()
    s.advance(1500)
    expectInSync(s.errors())
  })

  it("follows a tempo that gets faster", () => {
    const s = createSession([setTempo(300, 180)])
    s.player.play()
    s.advance(1500)
    // The tempo takes effect when it is scheduled, so the last notes of the old
    // tempo overlap the first ones of the new tempo. The new ones are shown.
    const errors = s.errors()
    expect(errors.filter((e) => Math.abs(e) > 1e-4).length).toBeLessThan(6)
    expect(Math.max(...errors.map(Math.abs))).toBeLessThan(50)
    expectInSync(s.errors(400))
    const shown = s.shown.slice(50)
    expect(shown.every((t, i) => i === 0 || t >= shown[i - 1])).toBe(true)
  })

  it("stays at the position while stopped", () => {
    const s = createSession()
    s.player.position = 123
    expect(getTickAtTime(s.player.timeline, 0)).toBe(123)
    expect(getTickAtTime(s.player.timeline, 99999)).toBe(123)
  })

  it("does not grow during playback", () => {
    const s = createSession()
    s.player.loop = loop(100, 200)
    s.player.play()
    s.advance(5000)
    expect(s.player.timeline.length).toBeLessThan(12)
  })
})
