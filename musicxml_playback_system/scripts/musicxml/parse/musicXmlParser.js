const NOTE_TYPE_TO_SYMBOL = {
  whole: "w",
  half: "h",
  quarter: "q",
  eighth: "8",
  "16th": "16",
};

const NOTE_TYPE_TO_BEATS = {
  whole: 4,
  half: 2,
  quarter: 1,
  eighth: 0.5,
  "16th": 0.25,
};

function pitchFromNode(noteNode) {
  const step = noteNode.querySelector("pitch > step")?.textContent?.trim();
  const octave = noteNode.querySelector("pitch > octave")?.textContent?.trim();
  if (!step || !octave) {
    return null;
  }
  const alterRaw = noteNode.querySelector("pitch > alter")?.textContent?.trim();
  const alter = Number(alterRaw || 0);
  const accidental = alter > 0 ? "#" : alter < 0 ? "b" : "";
  return `${step}${accidental}${octave}`;
}

function beatsFromNode(noteNode) {
  const type = noteNode.querySelector("type")?.textContent?.trim()?.toLowerCase() || "quarter";
  const baseBeats = NOTE_TYPE_TO_BEATS[type] || 1;
  const dotCount = noteNode.querySelectorAll("dot").length;
  if (!dotCount) {
    return baseBeats;
  }
  let beats = baseBeats;
  let add = baseBeats / 2;
  for (let idx = 0; idx < dotCount; idx += 1) {
    beats += add;
    add /= 2;
  }
  return beats;
}

function symbolFromBeats(beats) {
  if (beats >= 3.99) {
    return "w";
  }
  if (beats >= 1.99) {
    return "h";
  }
  if (beats >= 0.99) {
    return "q";
  }
  if (beats >= 0.49) {
    return "8";
  }
  return "16";
}

function hasTieType(noteNode, tieType) {
  return Boolean(
    noteNode.querySelector(`tie[type="${tieType}"]`) ||
      noteNode.querySelector(`notations > tied[type="${tieType}"]`),
  );
}

function extractDynamicToken(directionNode) {
  const dynamicsNode = directionNode.querySelector("direction-type > dynamics");
  if (!dynamicsNode) {
    return null;
  }
  const tokenNode = [...dynamicsNode.children].find((child) => child.tagName);
  if (!tokenNode) {
    return null;
  }
  const raw = tokenNode.tagName.toLowerCase();
  if (raw === "other-dynamics") {
    return (tokenNode.textContent || "").trim().toLowerCase() || null;
  }
  return raw;
}

function extractDirectionDynamics(directionNode) {
  const soundNode = directionNode.querySelector("sound");
  const dynamicsRaw = soundNode?.getAttribute("dynamics");
  const numericDynamics = Number(dynamicsRaw);
  if (Number.isFinite(numericDynamics) && numericDynamics >= 0) {
    return {
      velocity: Math.max(0.05, Math.min(1, numericDynamics / 127)),
    };
  }

  const token = extractDynamicToken(directionNode);
  if (token) {
    return { token };
  }
  return null;
}

function resolveDynamicMarkerVelocity(marker) {
  if (typeof marker?.velocity === "number") {
    return marker.velocity;
  }
  return dynamicToVelocity(marker?.token || "mf");
}

function durationTicksFromNoteType(noteNode, divisionsPerQuarter) {
  const type = noteNode.querySelector("type")?.textContent?.trim()?.toLowerCase() || "eighth";
  const baseBeats = NOTE_TYPE_TO_BEATS[type] || 0.5;
  let ticks = Math.max(1, Math.round(baseBeats * divisionsPerQuarter));
  const dotCount = noteNode.querySelectorAll("dot").length;
  if (dotCount) {
    let add = ticks / 2;
    for (let idx = 0; idx < dotCount; idx += 1) {
      ticks += add;
      add /= 2;
    }
  }
  return ticks;
}

function graceDurationTicks(noteNode, divisionsPerQuarter) {
  const durationRaw = Number(noteNode.querySelector("duration")?.textContent || "");
  if (Number.isFinite(durationRaw) && durationRaw > 0) {
    return durationRaw;
  }
  return durationTicksFromNoteType(noteNode, divisionsPerQuarter);
}

const BEAT_UNIT_TO_QUARTER = {
  whole: 4,
  half: 2,
  quarter: 1,
  eighth: 0.5,
  "16th": 0.25,
  "32nd": 0.125,
  "64th": 0.0625,
};

export function parsePositiveBpm(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function clampMusicXmlTempoBpm(bpm, fallback = 92) {
  const parsed = Number(bpm);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.max(50, Math.min(180, Math.round(parsed)));
}

function parseInitialTempoBpm(dom) {
  if (!dom) {
    return null;
  }

  for (const soundNode of dom.querySelectorAll("sound")) {
    const tempo = parsePositiveBpm(soundNode.getAttribute("tempo"));
    if (tempo) {
      return tempo;
    }
  }

  for (const metronomeNode of dom.querySelectorAll("metronome")) {
    const perMinute = parsePositiveBpm(metronomeNode.querySelector("per-minute")?.textContent);
    if (!perMinute) {
      continue;
    }
    const beatUnit = (metronomeNode.querySelector("beat-unit")?.textContent || "quarter").trim().toLowerCase();
    const quarterFactor = BEAT_UNIT_TO_QUARTER[beatUnit];
    if (!quarterFactor) {
      continue;
    }
    const quarterBpm = perMinute * quarterFactor;
    if (quarterBpm > 0) {
      return quarterBpm;
    }
  }

  return null;
}

export function applyMusicXmlTempoUi(section, tempoBpm) {
  const tempoInput = section?.querySelector("[data-musicxml-runtime='tempo']");
  const tempoValue = section?.querySelector("[data-musicxml-runtime='tempoValue']");
  if (!tempoInput || !tempoValue) {
    return clampMusicXmlTempoBpm(tempoBpm);
  }
  const resolvedTempo = clampMusicXmlTempoBpm(tempoBpm, Number(tempoInput.value || 92));
  tempoInput.value = String(resolvedTempo);
  tempoValue.textContent = `${resolvedTempo} BPM`;
  return resolvedTempo;
}

function dynamicToVelocity(token) {
  const map = {
    ppp: 0.32,
    pp: 0.42,
    p: 0.52,
    mp: 0.66,
    mf: 0.8,
    f: 0.92,
    ff: 1.0,
    fff: 1.0,
    sfz: 1.0,
  };
  return map[token] ?? 0.8;
}

function numeralLabelFromHarmony(harmonyNode) {
  const numeralNode = harmonyNode.querySelector("numeral-root");
  if (!numeralNode) {
    return null;
  }
  const raw = numeralNode.getAttribute("text") || numeralNode.textContent || "";
  const base = raw.trim();
  if (!base) {
    return null;
  }
  const kind = (harmonyNode.querySelector("kind")?.textContent || "").trim().toLowerCase();
  if (!kind || kind === "major") {
    return base;
  }
  if (kind.includes("minor")) {
    return `${base}m`;
  }
  if (kind.includes("diminished")) {
    return `${base}dim`;
  }
  if (kind.includes("augmented")) {
    return `${base}+`;
  }
  if (kind.includes("dominant")) {
    return `${base}7`;
  }
  return base;
}

function numeralFiguresFromHarmony(harmonyNode, numeralLabel) {
  const lines = [];

  harmonyNode.querySelectorAll("figured-bass > figure").forEach((figureNode) => {
    const number = (figureNode.querySelector("figure-number")?.textContent || "").trim();
    const prefix = (figureNode.querySelector("prefix")?.textContent || "").trim();
    const suffix = (figureNode.querySelector("suffix")?.textContent || "").trim();
    const line = `${prefix}${number}${suffix}`.trim();
    if (line) {
      lines.push(line);
    }
  });

  // Fallback for common educational display when file omits explicit figures.
  if (!lines.length && numeralLabel) {
    if (/^v$/i.test(numeralLabel)) {
      return ["7", "5", "3"];
    }
    return ["5", "3"];
  }

  return lines;
}

function findMeasureIndexByTick(measures, tick) {
  for (let index = 0; index < measures.length; index += 1) {
    const measure = measures[index];
    if (tick >= measure.startTick && tick < measure.endTick) {
      return index;
    }
  }
  return Math.max(0, measures.length - 1);
}

function buildRepeatMeasureOrder(measures) {
  const order = [];
  const replayedBackwardAt = new Set();
  let repeatStartIndex = 0;

  for (let index = 0; index < measures.length; index += 1) {
    const measure = measures[index];
    order.push(index);

    if (measure.repeatForward) {
      repeatStartIndex = index;
    }

    if (measure.repeatBackward && !replayedBackwardAt.has(index)) {
      replayedBackwardAt.add(index);
      for (let replayIndex = repeatStartIndex; replayIndex <= index; replayIndex += 1) {
        order.push(replayIndex);
      }
    }
  }

  return order;
}

function expandPlaybackEventsWithRepeats(playbackEvents, measures) {
  const eventsByMeasure = new Map();
  playbackEvents.forEach((event) => {
    const measureIndex = event.measureIndex ?? 0;
    if (!eventsByMeasure.has(measureIndex)) {
      eventsByMeasure.set(measureIndex, []);
    }
    eventsByMeasure.get(measureIndex).push(event);
  });

  const measureOrder = buildRepeatMeasureOrder(measures);
  const expandedEvents = [];
  const playbackMeasures = [];
  let timelineTick = 0;

  measureOrder.forEach((sourceMeasureIndex) => {
    const sourceMeasure = measures[sourceMeasureIndex];
    if (!sourceMeasure) {
      return;
    }

    const durationTicks = Math.max(1, sourceMeasure.endTick - sourceMeasure.startTick);
    playbackMeasures.push({
      sourceMeasureIndex,
      startTick: timelineTick,
      endTick: timelineTick + durationTicks,
    });

    const sourceEvents = eventsByMeasure.get(sourceMeasureIndex) || [];
    sourceEvents.forEach((event) => {
      const localOnset = Math.max(0, event.onsetTicks - sourceMeasure.startTick);
      expandedEvents.push({
        ...event,
        onsetTicks: timelineTick + localOnset,
      });
    });

    timelineTick += durationTicks;
  });

  expandedEvents.sort((a, b) => a.onsetTicks - b.onsetTicks);
  return {
    expandedEvents,
    playbackMeasures,
    totalTicks: timelineTick,
  };
}

const DEFAULT_STAFF_HEIGHT_TENTHS = 32;

function readTenthsText(node, selector) {
  if (!node) {
    return null;
  }
  const raw = Number(node.querySelector(selector)?.textContent || "");
  return Number.isFinite(raw) && raw > 0 ? raw : null;
}

function parseMusicXmlScaling(dom) {
  const scalingNode = dom.querySelector("defaults scaling");
  const millimeters = Number(scalingNode?.querySelector("millimeters")?.textContent || "");
  const tenths = Number(scalingNode?.querySelector("tenths")?.textContent || "");
  return {
    millimeters: Number.isFinite(millimeters) && millimeters > 0 ? millimeters : 7,
    tenths: Number.isFinite(tenths) && tenths > 0 ? tenths : 40,
  };
}

function parsePrintFromMeasure(measureNode) {
  const print = measureNode.querySelector(":scope > print");
  if (!print) {
    return null;
  }
  return {
    newSystem: (print.getAttribute("new-system") || "").toLowerCase() === "yes",
    topSystemDistanceTenths: readTenthsText(print, "system-layout > top-system-distance"),
    systemDistanceTenths: readTenthsText(print, "system-layout > system-distance"),
    staffDistanceTenths: readTenthsText(print, "staff-layout > staff-distance"),
    leftMarginTenths: readTenthsText(print, "system-layout > system-margins > left-margin"),
  };
}

function parseMusicXmlLayout(dom) {
  const part = dom.querySelector("part");
  const measureNodes = part ? [...part.querySelectorAll("measure")] : [];
  const scaling = parseMusicXmlScaling(dom);
  const measureLayout = [];
  const systems = [];
  let systemIndex = 0;
  let xInSystem = 0;
  let cumulativeSystemYTenths = 0;
  let lastStaffDistanceTenths = 48;

  measureNodes.forEach((measureNode, index) => {
    const widthRaw = Number(measureNode.getAttribute("width") || "");
    const widthTenths = Number.isFinite(widthRaw) && widthRaw > 0 ? widthRaw : 0;
    const print = parsePrintFromMeasure(measureNode);
    const newSystem = index > 0 && Boolean(print?.newSystem);

    if (newSystem) {
      const previousSystem = systems[systems.length - 1];
      const step = print?.systemDistanceTenths || previousSystem?.systemDistanceTenths || 99;
      cumulativeSystemYTenths += step;
      systemIndex += 1;
      xInSystem = 0;
    } else if (index === 0 && print?.topSystemDistanceTenths) {
      cumulativeSystemYTenths = print.topSystemDistanceTenths;
    }

    if (print?.staffDistanceTenths) {
      lastStaffDistanceTenths = print.staffDistanceTenths;
    }

    if (!systems[systemIndex]) {
      systems[systemIndex] = {
        index: systemIndex,
        measureIndices: [],
        totalWidthTenths: 0,
        yTenths: cumulativeSystemYTenths,
        staffDistanceTenths: lastStaffDistanceTenths,
        systemDistanceTenths: print?.systemDistanceTenths || null,
        leftMarginTenths: print?.leftMarginTenths ?? null,
        blockHeightTenths: lastStaffDistanceTenths + DEFAULT_STAFF_HEIGHT_TENTHS * 2,
      };
    }

    const entry = {
      index,
      number: Number(measureNode.getAttribute("number")) || index + 1,
      widthTenths,
      newSystem,
      systemIndex,
      xTenthsInSystem: xInSystem,
      staffDistanceTenths: lastStaffDistanceTenths,
      systemDistanceTenths: print?.systemDistanceTenths || null,
      topSystemDistanceTenths: index === 0 ? print?.topSystemDistanceTenths || null : null,
      leftMarginTenths: print?.leftMarginTenths ?? null,
    };
    measureLayout.push(entry);
    systems[systemIndex].measureIndices.push(index);
    if (widthTenths > 0) {
      systems[systemIndex].totalWidthTenths += widthTenths;
      xInSystem += widthTenths;
    }
  });

  return { measureLayout, systems, scaling };
}

export function parseMusicXmlEvents(xmlText) {
  const dom = new DOMParser().parseFromString(xmlText, "application/xml");
  const parserError = dom.querySelector("parsererror");
  if (parserError) {
    throw new Error("Invalid MusicXML format.");
  }

  const part = dom.querySelector("part");
  const measures = part ? [...part.querySelectorAll("measure")] : [];
  const timelineNotes = [];
  const dynamicMarkers = [{ onsetTicks: 0, token: "mf" }];
  const romanEvents = [];
  const measureMap = [];
  let divisions = 1;
  let absoluteTick = 0;
  const activeTies = new Map();

  function pushTimelineNote(note) {
    timelineNotes.push({
      onsetTicks: note.onsetTicks,
      durationTicks: Math.max(1, note.durationTicks || divisions),
      pitch: note.pitch,
      voice: note.voice || "",
      staff: note.staff || "",
      isGrace: Boolean(note.isGrace),
    });
  }

  measures.forEach((measureNode) => {
    const measureNumberRaw = Number(measureNode.getAttribute("number") || "");
    const measureNumber = Number.isFinite(measureNumberRaw) && measureNumberRaw > 0 ? measureNumberRaw : measureMap.length + 1;
    const measureEntry = {
      index: measureMap.length,
      number: measureNumber,
      startTick: absoluteTick,
      endTick: absoluteTick,
      repeatForward: false,
      repeatBackward: false,
    };
    let measureTick = 0;
    let measureMaxTick = 0;
    let previousNonChordOnset = 0;

    [...measureNode.children].forEach((child) => {
      if (child.tagName === "attributes") {
        const maybeDivisions = Number(child.querySelector("divisions")?.textContent || "");
        if (Number.isFinite(maybeDivisions) && maybeDivisions > 0) {
          divisions = maybeDivisions;
        }
        return;
      }

      if (child.tagName === "backup") {
        const duration = Number(child.querySelector("duration")?.textContent || "0");
        measureTick = Math.max(0, measureTick - (Number.isFinite(duration) ? duration : 0));
        return;
      }

      if (child.tagName === "forward") {
        const duration = Number(child.querySelector("duration")?.textContent || "0");
        if (Number.isFinite(duration) && duration > 0) {
          measureTick += duration;
          measureMaxTick = Math.max(measureMaxTick, measureTick);
        }
        return;
      }

      if (child.tagName === "direction") {
        const dynamics = extractDirectionDynamics(child);
        if (dynamics) {
          dynamicMarkers.push({
            onsetTicks: absoluteTick + measureTick,
            ...dynamics,
          });
        }
        return;
      }

      if (child.tagName === "harmony") {
        const label = numeralLabelFromHarmony(child);
        if (label) {
          romanEvents.push({
            onsetTicks: absoluteTick + measureTick,
            label,
            figures: numeralFiguresFromHarmony(child, label),
          });
        }
        return;
      }

      if (child.tagName === "barline") {
        const repeatNode = child.querySelector("repeat");
        if (repeatNode) {
          const direction = (repeatNode.getAttribute("direction") || "").trim().toLowerCase();
          if (direction === "forward") {
            measureEntry.repeatForward = true;
          } else if (direction === "backward") {
            measureEntry.repeatBackward = true;
          }
        }
        return;
      }

      if (child.tagName !== "note") {
        return;
      }

      const isGrace = Boolean(child.querySelector("grace"));
      if (isGrace) {
        const isGraceRest = Boolean(child.querySelector("rest"));
        if (!isGraceRest) {
          const pitch = pitchFromNode(child);
          if (pitch) {
            const graceDuration = graceDurationTicks(child, divisions);
            const graceLead = graceDuration;
            const graceOnsetInMeasure = Math.max(0, measureTick - graceLead);
            pushTimelineNote({
              onsetTicks: absoluteTick + graceOnsetInMeasure,
              durationTicks: graceDuration,
              pitch,
              voice: child.querySelector("voice")?.textContent?.trim() || "",
              staff: child.querySelector("staff")?.textContent?.trim() || "",
              isGrace: true,
            });
          }
        }
        return;
      }

      const durationTicksRaw = Number(child.querySelector("duration")?.textContent || "0");
      const durationTicks = Number.isFinite(durationTicksRaw) ? Math.max(0, durationTicksRaw) : 0;
      const isChordTone = Boolean(child.querySelector("chord"));
      const isRest = Boolean(child.querySelector("rest"));
      const onsetTick = isChordTone ? previousNonChordOnset : measureTick;

      if (!isRest) {
        const pitch = pitchFromNode(child);
        if (pitch) {
          const noteEntry = {
            onsetTicks: absoluteTick + onsetTick,
            durationTicks: durationTicks || divisions,
            pitch,
            voice: child.querySelector("voice")?.textContent?.trim() || "",
            staff: child.querySelector("staff")?.textContent?.trim() || "",
          };

          const tieStarts = hasTieType(child, "start");
          const tieStops = hasTieType(child, "stop");
          const tieKey = `${noteEntry.pitch}|${noteEntry.voice}|${noteEntry.staff}`;
          const activeTie = activeTies.get(tieKey);

          if (tieStops && activeTie) {
            activeTie.durationTicks += noteEntry.durationTicks;
            if (tieStarts) {
              activeTies.set(tieKey, activeTie);
            } else {
              pushTimelineNote(activeTie);
              activeTies.delete(tieKey);
            }
          } else if (tieStarts) {
            activeTies.set(tieKey, {
              ...noteEntry,
            });
          } else {
            pushTimelineNote(noteEntry);
          }
        }
      }

      if (!isChordTone) {
        previousNonChordOnset = onsetTick;
        measureTick += durationTicks;
        measureMaxTick = Math.max(measureMaxTick, measureTick);
      } else {
        measureMaxTick = Math.max(measureMaxTick, onsetTick + durationTicks);
      }
    });

    const durationTicks = Math.max(measureMaxTick, measureTick);
    measureEntry.endTick = absoluteTick + Math.max(1, durationTicks);
    measureMap.push(measureEntry);
    absoluteTick = measureEntry.endTick;
  });

  if (!timelineNotes.length) {
    throw new Error("No playable notes found in MusicXML.");
  }

  activeTies.forEach((tieEntry) => {
    pushTimelineNote(tieEntry);
  });

  const groupsByOnset = new Map();
  timelineNotes.forEach((entry) => {
    const key = String(entry.onsetTicks);
    if (!groupsByOnset.has(key)) {
      groupsByOnset.set(key, {
        onsetTicks: entry.onsetTicks,
        notes: [],
        durationTicks: 0,
        velocity: 0.8,
        isGrace: false,
      });
    }
    const target = groupsByOnset.get(key);
    if (!target.notes.some((note) => note.pitch === entry.pitch)) {
      target.notes.push({
        pitch: entry.pitch,
        durationTicks: entry.durationTicks,
      });
    }
    target.durationTicks = Math.max(target.durationTicks, entry.durationTicks);
    target.isGrace = target.isGrace || entry.isGrace;
  });

  const playbackEvents = [...groupsByOnset.values()].sort((a, b) => a.onsetTicks - b.onsetTicks);
  playbackEvents.forEach((event) => {
    event.measureIndex = findMeasureIndexByTick(measureMap, event.onsetTicks);
  });
  const sortedDynamics = [...dynamicMarkers].sort((a, b) => a.onsetTicks - b.onsetTicks);
  let dynamicsIndex = 0;
  let activeVelocity = resolveDynamicMarkerVelocity(sortedDynamics[0]);
  playbackEvents.forEach((event) => {
    while (dynamicsIndex + 1 < sortedDynamics.length && sortedDynamics[dynamicsIndex + 1].onsetTicks <= event.onsetTicks) {
      dynamicsIndex += 1;
      activeVelocity = resolveDynamicMarkerVelocity(sortedDynamics[dynamicsIndex]);
    }
    event.velocity = activeVelocity * (event.isGrace ? 0.85 : 1);
  });

  const expanded = expandPlaybackEventsWithRepeats(playbackEvents, measureMap);

  const renderEvents = playbackEvents.slice(0, 96).map((event) => {
    const beats = event.durationTicks / divisions || 1;
    return {
      notes: event.notes.map((note) => note.pitch),
      vexKeys: event.notes.map((note) => note.pitch.toLowerCase()),
      beats,
      symbol: symbolFromBeats(beats),
      isRest: false,
    };
  });

  const totalTicks = Math.max(
    expanded.totalTicks,
    timelineNotes.reduce((maxTick, note) => {
      return Math.max(maxTick, note.onsetTicks + note.durationTicks);
    }, 0),
  );

  const layout = parseMusicXmlLayout(dom);
  const defaultTempoBpm = parseInitialTempoBpm(dom);

  return {
    divisions,
    renderEvents,
    playbackEvents: expanded.expandedEvents,
    romanEvents: romanEvents.sort((a, b) => a.onsetTicks - b.onsetTicks),
    totalTicks,
    playbackMeasures: expanded.playbackMeasures,
    measureMap,
    measureLayout: layout.measureLayout,
    systems: layout.systems,
    scaling: layout.scaling,
    defaultTempoBpm,
    meta: {
      measureCount: measures.length,
      noteCount: timelineNotes.length,
    },
  };
}
