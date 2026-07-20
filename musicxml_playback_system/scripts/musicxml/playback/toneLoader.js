const TONE_SCRIPT_PATH = "./node_modules/tone/build/Tone.js";
const OSMD_SCRIPT_PATH = "./node_modules/opensheetmusicdisplay/build/opensheetmusicdisplay.min.js";
const PIANO_SAMPLE_BASE_URL = "https://tonejs.github.io/audio/salamander/";
const PIANO_SAMPLE_MAP = {
  A0: "A0.mp3",
  C1: "C1.mp3",
  "D#1": "Ds1.mp3",
  "F#1": "Fs1.mp3",
  A1: "A1.mp3",
  C2: "C2.mp3",
  "D#2": "Ds2.mp3",
  "F#2": "Fs2.mp3",
  A2: "A2.mp3",
  C3: "C3.mp3",
  "D#3": "Ds3.mp3",
  "F#3": "Fs3.mp3",
  A3: "A3.mp3",
  C4: "C4.mp3",
  "D#4": "Ds4.mp3",
  "F#4": "Fs4.mp3",
  A4: "A4.mp3",
  C5: "C5.mp3",
  "D#5": "Ds5.mp3",
  "F#5": "Fs5.mp3",
  A5: "A5.mp3",
  C6: "C6.mp3",
  "D#6": "Ds6.mp3",
  "F#6": "Fs6.mp3",
  A6: "A6.mp3",
  C7: "C7.mp3",
  "D#7": "Ds7.mp3",
  "F#7": "Fs7.mp3",
  A7: "A7.mp3",
  C8: "C8.mp3",
};

let tonePromise;
let osmdPromise;
let pianoSamplerPromise;

export async function loadTone() {
  if (window.Tone) {
    return window.Tone;
  }
  if (!tonePromise) {
    tonePromise = loadScriptGlobal(TONE_SCRIPT_PATH, () => window.Tone, "Tone");
  }
  return tonePromise;
}

export async function loadPianoSampler() {
  const Tone = await loadTone();
  if (!pianoSamplerPromise) {
    pianoSamplerPromise = new Promise((resolve, reject) => {
      let settled = false;
      const finalizeResolve = (value) => {
        if (settled) {
          return;
        }
        settled = true;
        window.clearTimeout(timeoutId);
        resolve(value);
      };
      const finalizeReject = (error) => {
        if (settled) {
          return;
        }
        settled = true;
        window.clearTimeout(timeoutId);
        reject(error);
      };
      const sampler = new Tone.Sampler({
        urls: PIANO_SAMPLE_MAP,
        release: 1.2,
        baseUrl: PIANO_SAMPLE_BASE_URL,
        onload: () => finalizeResolve(sampler),
        onerror: () => finalizeReject(new Error("Failed to load one or more piano samples.")),
      }).toDestination();
      const timeoutId = window.setTimeout(() => {
        finalizeReject(new Error("Piano samples took too long to load."));
      }, 15000);
    });
  }
  return pianoSamplerPromise;
}

export async function loadOsmd() {
  if (window.opensheetmusicdisplay?.OpenSheetMusicDisplay) {
    return window.opensheetmusicdisplay.OpenSheetMusicDisplay;
  }
  if (!osmdPromise) {
    osmdPromise = loadScriptGlobal(
      OSMD_SCRIPT_PATH,
      () => window.opensheetmusicdisplay?.OpenSheetMusicDisplay,
      "OSMD",
    );
  }
  return osmdPromise;
}

function loadScriptGlobal(scriptPath, readGlobal, label) {
  return new Promise((resolve, reject) => {
    const alreadyLoaded = readGlobal();
    if (alreadyLoaded) {
      resolve(alreadyLoaded);
      return;
    }

    const existing = document.querySelector(`script[src="${scriptPath}"]`);
    if (existing) {
      existing.addEventListener(
        "load",
        () => {
          const loadedGlobal = readGlobal();
          if (loadedGlobal) {
            resolve(loadedGlobal);
          } else {
            reject(new Error(`${label} loaded but global export is unavailable.`));
          }
        },
        { once: true },
      );
      existing.addEventListener("error", () => reject(new Error(`Failed to load ${label} script.`)), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = scriptPath;
    script.onload = () => {
      const loadedGlobal = readGlobal();
      if (loadedGlobal) {
        resolve(loadedGlobal);
      } else {
        reject(new Error(`${label} loaded but global export is unavailable.`));
      }
    };
    script.onerror = () => reject(new Error(`Failed to load ${label} script.`));
    document.head.appendChild(script);
  });
}
