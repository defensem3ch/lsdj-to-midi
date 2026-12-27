// lots of info on unpacking and sav structure taken from LSDJ wiki
// https://littlesounddj.fandom.com/wiki/.sav_structure
// https://littlesounddj.fandom.com/wiki/File_Management_Structure
const BLOCKSIZE = 0x200;
const DEFAULT_INSTRUMENT = [
  0xa8,
  0x0,
  0x0,
  0xff,
  0x0,
  0x0,
  0x3,
  0x0,
  0x0,
  0xd0,
  0x0,
  0x0,
  0x0,
  0xf3,
  0x0,
  0x0
];
const DEFAULT_WAV = [
  0x8e,
  0xcd,
  0xcc,
  0xbb,
  0xaa,
  0xa9,
  0x99,
  0x88,
  0x87,
  0x76,
  0x66,
  0x55,
  0x54,
  0x43,
  0x32,
  0x31
];
const STOCK_KITS = [
  { name: 'TR-606', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HT-', 'LT-', 'CYM', '', '', '', '', '', '', '', '', ''] },
  { name: 'TR-707', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HT-', 'MT-', 'LT-', 'CCY', 'RCY', 'RIM', 'COW', 'TAM', 'CLP', '', '', ''] },
  { name: 'TR-727', samples: ['HBG', 'LBG', 'MHC', 'OHC', 'LC-', 'HTB', 'LTB', 'HAG', 'LAG', 'CBS', 'MRC', 'SWH', 'LWH', 'QUI', 'CHI', ''] },
  { name: 'TR-808', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HT-', 'MT-', 'LT-', 'CYM', 'HCO', 'LCO', 'MAL', 'RIM', 'CLA', 'COW', 'CLP', ''] },
  { name: 'TR-909', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HT-', 'MT-', 'LT-', 'CCY', 'RCY', 'RIM', 'CLP', '', '', '', '', ''] },
  { name: 'CR-78', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HBL', 'MBL', 'LBL', 'CLK', 'CLA', 'MET', 'COW', 'TAM', 'GUI', 'GU2', '', ''] },
  { name: 'CR8000', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HCO', 'MCO', 'LCO', 'DCO', 'CYM', 'RIM', 'RB-', 'CLA', 'COW', 'CLP', '', ''] },
  { name: 'DR55+1', samples: ['BD-', 'SD-', 'CHH', 'CYM', 'RIM', 'BD2', 'SD2', 'CH2', 'OH2', 'CM2', 'CL2', '', '', '', '', ''] },
  { name: 'CHORDS', samples: ['M+7', 'DO7', 'M-7', 'IV7', '2-7', '2H7', '2D7', 'ML6', 'HD7', 'D-7', 'M+-', 'A+7', 'MAJ', '', '', ''] },
  { name: 'DRUMUL', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HT-', 'MT-', 'LT-', 'CYM', 'RIM', 'COW', 'CLA', 'CLP', '', '', '', ''] },
  { name: 'DMX', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HT-', 'LT-', 'CCY', 'RCY', 'RIM', 'TAM', '', '', '', '', '', ''] },
  { name: 'KR-55', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HT-', 'LT-', 'CYM', 'CLA', 'RIM', 'COW', '', '', '', '', '', ''] },
  { name: 'LINNDR', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HT-', 'MT-', 'LT-', 'CCY', 'RCY', 'HC-', 'LC-', 'RIM', 'TAM', 'CAB', 'CLP', ''] },
  { name: 'RHYACE', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HT-', 'MT-', 'LT-', 'CYM', 'RIM', '', '', '', '', '', '', ''] },
  { name: 'TOM', samples: ['BD-', 'SD-', 'CHH', 'OHH', 'HT-', 'LT-', 'CYM', 'CLP', '', '', '', '', '', '', '', ''] },
  { name: 'ACIEED', samples: ['BRK', 'FEM', 'HIT', 'CHK', 'DIZ', 'OUT', 'I--', 'CAN', 'NO-', 'NO2', 'OH-', 'AH-', 'WE-', 'LIK', '', ''] },
  { name: 'MEMES', samples: ['DO-', 'NO-', 'YES', 'WOW', 'AAA', '', '', '', '', '', '', '', '', '', '', ''] },
  { name: 'AA-EL', samples: ['AA-', 'AE-', 'AO-', 'AR-', 'AW-', 'AX-', 'AY-', 'BB1', 'BB2', 'CH-', 'DD1', 'DD2', 'DH1', 'DH2', 'EH-', ''] },
  { name: 'EL-KK2', samples: ['EL-', 'ER1', 'ER2', 'EY-', 'FF-', 'GG1', 'GG2', 'GG3', 'HH1', 'HH2', 'IH-', 'IY-', 'JH-', 'KK1', 'KK2', ''] },
  { name: 'KK3-TH', samples: ['KK3', 'LL-', 'MM-', 'NG-', 'NN1', 'NN2', 'OR-', 'OW-', 'OY-', 'PP-', 'RR1', 'RR2', 'SH-', 'SS-', 'TH-', ''] },
  { name: 'TT-ZZ', samples: ['TT1', 'TT2', 'UH-', 'UW1', 'UW2', 'VV-', 'WH-', 'WW-', 'XR-', 'YR-', 'YY1', 'YY2', 'ZH-', 'ZZ-', '', ''] }
];

const NOTES = [
  "---",
  "C 3",
  "C#3",
  "D 3",
  "D#3",
  "E 3",
  "F 3",
  "F#3",
  "G 3",
  "G#3",
  "A 3",
  "A#3",
  "B 3",
  "C 4",
  "C#4",
  "D 4",
  "D#4",
  "E 4",
  "F 4",
  "F#4",
  "G 4",
  "G#4",
  "A 4",
  "A#4",
  "B 4",
  "C 5",
  "C#5",
  "D 5",
  "D#5",
  "E 5",
  "F 5",
  "F#5",
  "G 5",
  "G#5",
  "A 5",
  "A#5",
  "B 5",
  "C 6",
  "C#6",
  "D 6",
  "D#6",
  "E 6",
  "F 6",
  "F#6",
  "G 6",
  "G#6",
  "A 6",
  "A#6",
  "B 6",
  "C 7",
  "C#7",
  "D 7",
  "D#7",
  "E 7",
  "F 7",
  "F#7",
  "G 7",
  "G#7",
  "A 7",
  "A#7",
  "B 7",
  "C 8",
  "C#8",
  "D 8",
  "D#8",
  "E 8",
  "F 8",
  "F#8",
  "G 8",
  "G#8",
  "A 8",
  "A#8",
  "B 8",
  "C 9",
  "C#9",
  "D 9",
  "D#9",
  "E 9",
  "F 9",
  "F#9",
  "G 9",
  "G#9",
  "A 9",
  "A#9",
  "B 9",
  "C A",
  "C#A",
  "D A",
  "D#A",
  "E A",
  "F A",
  "F#A",
  "G A",
  "G#A",
  "A A",
  "A#A",
  "B A",
  "C B",
  "C#B",
  "D B",
  "D#B",
  "E B",
  "F B",
  "F#B",
  "G B",
  "G#B",
  "A B",
  "A#B",
  "B B"
];
const TRANSPOSE = [
  "B 3",
  "C 3",
  "C#3",
  "D 3",
  "D#3",
  "E 3",
  "F 3",
  "F#3",
  "G 3",
  "G#3",
  "A 3",
  "A#3"
];
const CHANS = ["pu1", "pu2", "wav", "noi"];
const MIDIOFFSET = 35;
// base object for all data
const lsdsng = {
  name: [],
  ver: 0,
  version: 0,
  initflags: [],
  tempo: 0,
  tunesetting: 0,
  filechanged: 0,
  clock: {
    hours: 0,
    minutes: 0,
    total: {
      days: 0,
      hours: 0,
      minutes: 0,
      checksum: 0
    }
  },
  options: {
    keydelay: 0,
    keyrepeat: 0,
    font: 0,
    syncsetting: 0,
    colorset: 0,
    clone: 0,
    powersave: 0,
    prelisten: 0,
    wavesynthoverwrite: []
  },
  songchains: {
    pu1: [],
    pu2: [],
    wav: [],
    noi: []
  },
  chains: {
    phrases: [],
    transpose: []
  },
  phrases: {
    allocation: [],
    notes: [],
    fx: [],
    fxval: [],
    instruments: []
  },
  tables: {
    allocation: [],
    envelope: [],
    transpose: [],
    fx: [],
    fxval: [],
    fx2: [],
    fx2val: []
  },
  kits: [],
  instruments: {
    allocation: [],
    names: [],
    params: [],
    speech: {
      words: [],
      wordnames: []
    },
    softsynthparams: [],
    waveframes: []
  },
  bookmarks: [],
  grooves: []
};
const KIT_SAMPLE_NOTE_MAP = {
  "BD": 36, "BD-": 36, "BD2": 36, "KICK": 36,
  "SD": 38, "SD-": 38, "SD2": 38, "SNARE": 38,
  "CHH": 42, "CH2": 42, "CLOSEDHAT": 42,
  "OHH": 46, "OH2": 46, "OPENHAT": 46,
  "HT": 50, "HT-": 50, "HTB": 50, "HIGHTOM": 50,
  "MT": 47, "MT-": 47, "MTB": 47, "MIDTOM": 47,
  "LT": 45, "LT-": 45, "LTB": 45, "LOWTOM": 45,
  "CYM": 49, "CCY": 49, "CRASH": 49,
  "RCY": 51, "RIDE": 51, "RB-": 53,
  "RIM": 37, "SIDESTICK": 37,
  "COW": 56, "COWBELL": 56,
  "TAM": 54, "TAMB": 54, "TAMBORINE": 54, "TAMBOURINE": 54,
  "CLP": 39, "CLA": 39, "CLAP": 39,
  "CAB": 69, "CBS": 69, "CABASA": 69,
  "MRC": 70, "MAR": 70, "MARACAS": 70,
  "GUI": 73, "GU2": 74, "GUIRO": 73,
  "SWH": 71, "LWH": 72, "WHISTLE": 71,
  "QUI": 58, "CHI": 84,
  "CUICA": 78,
  "MET": 33, "METRONOME": 33, "CLK": 33, "CLICK": 33,
  "HBG": 60, "LBG": 61, "BONGO": 60,
  "MHC": 62, "OHC": 63, "CONGA": 62,
  "HAG": 67, "LAG": 68, "AGOGO": 67,
  "HTB": 65, "LTB": 66, "TIMBALE": 65,
  "HCO": 62, "MCO": 63, "LCO": 64, "HC-": 62, "LC-": 64
};
const KIT_DEFAULT_BY_INDEX = [
  36, 38, 42, 46, 50, 47, 45, 49, 51, 37, 56, 54, 39, 69, 70, 75
];

function normalizeKitSampleName(value) {
  const name = String(value == null ? "" : value)
    .replace(/\0/g, "")
    .trim();
  if (!name || name === "--" || name === "---") return "";
  return name;
}

function defaultKitDrumNote(name, sampleIndex) {
  const key = normalizeKitSampleName(name).toUpperCase();
  if (key && KIT_SAMPLE_NOTE_MAP[key] != null) {
    return KIT_SAMPLE_NOTE_MAP[key];
  }
  if (sampleIndex >= 0 && sampleIndex < KIT_DEFAULT_BY_INDEX.length) {
    return KIT_DEFAULT_BY_INDEX[sampleIndex];
  }
  return null;
}

function usedKitIndices(song) {
  const kits = new Set();
  for (let i = 0; i < song.instruments.params.length; i++) {
    const params = song.instruments.params[i];
    if (!params || (params[0] & 0x03) !== 2) continue;
    kits.add(params[2] & 0x3f);
    kits.add(params[9] & 0x3f);
  }
  return Array.from(kits).sort(function (a, b) { return a - b; });
}

function kitBankName(bank, offset, length) {
  let name = "";
  for (let i = 0; i < length; i++) {
    const byte = bank[offset + i];
    if (byte == null || byte === 0) break;
    name += byte >= 32 && byte < 127 ? String.fromCharCode(byte) : " ";
  }
  return name.trim();
}

function isKitBankAt(data, start) {
  if (start < 0 || start + 0x4000 > data.length) return false;
  if (data[start] !== 0x60 || data[start + 1] !== 0x40) return false;
  const name = kitBankName(data, start + 0x52, 6);
  if (!name) return false;
  let printableSamples = 0;
  for (let i = 0; i < 16; i++) {
    const sample = kitBankName(data, start + 0x22 + i * 3, 3);
    if (sample) printableSamples += 1;
  }
  return printableSamples > 0;
}

function findKitDataStart(data, count) {
  if (!count) return -1;
  const total = count * 0x4000;
  for (let start = 0; start + total <= data.length; start++) {
    if (data[start] !== 0x60 || data[start + 1] !== 0x40) continue;
    const trailing = data.length - (start + total);
    if (trailing < 0 || trailing > 1024) continue;
    let valid = true;
    for (let k = 0; k < count; k++) {
      if (!isKitBankAt(data, start + k * 0x4000)) {
        valid = false;
        break;
      }
    }
    if (valid) return start;
  }
  return -1;
}

function readKitBanks(sourceData, usedKits) {
  const banks = {};
  if (!usedKits.length) return banks;
  const start = findKitDataStart(sourceData, usedKits.length);
  if (start < 0) return banks;
  for (let k = 0; k < usedKits.length; k++) {
    const bankStart = start + k * 0x4000;
    const name = kitBankName(sourceData, bankStart + 0x52, 6);
    const samples = [];
    for (let i = 0; i < 16; i++) {
      const sampleName = normalizeKitSampleName(
        kitBankName(sourceData, bankStart + 0x22 + i * 3, 3)
      );
      samples.push({
        index: i,
        name: sampleName,
        defaultNote: defaultKitDrumNote(sampleName, i),
        unused: !sampleName
      });
    }
    banks[usedKits[k]] = { name: name, samples: samples };
  }
  return banks;
}

function buildKitInfo(song, sourceData) {
  const used = usedKitIndices(song);
  const customBanks = readKitBanks(sourceData, used);
  const result = [];
  for (let i = 0; i < used.length; i++) {
    const index = used[i];
    const custom = customBanks[index];
    if (custom) {
      result.push({
        index: index,
        name: custom.name,
        known: true,
        samples: custom.samples
      });
      continue;
    }
    const stock = STOCK_KITS[index];
    if (stock) {
      const samples = [];
      for (let s = 0; s < 16; s++) {
        const sampleName = normalizeKitSampleName(stock.samples[s]);
        samples.push({
          index: s,
          name: sampleName,
          defaultNote: defaultKitDrumNote(sampleName, s),
          unused: !sampleName
        });
      }
      result.push({
        index: index,
        name: stock.name,
        known: true,
        samples: samples
      });
      continue;
    }
    result.push({
      index: index,
      name: "Kit " + String(index).padStart(2, "0"),
      known: false,
      samples: null
    });
  }
  return result;
}

function kitSampleInfo(song, kitIndex, sampleIndex) {
  const kit = (song.kits || []).find(function (entry) {
    return entry.index === kitIndex;
  });
  if (!kit || !kit.known || !kit.samples) {
    return {
      name: "Sample " + sampleIndex,
      defaultNote: defaultKitDrumNote("", sampleIndex),
      unused: false,
      known: false
    };
  }
  const sample = kit.samples[sampleIndex];
  if (!sample) {
    return {
      name: "Sample " + sampleIndex,
      defaultNote: null,
      unused: true,
      known: true
    };
  }
  return {
    name: sample.name,
    defaultNote: sample.defaultNote,
    unused: sample.unused,
    known: true
  };
}

function unpack(data) {
  const sourceData = data;
  let lsdsngObj = JSON.parse(JSON.stringify(lsdsng));
  let decompressedData = [];
  let bank = 0;
  // set name (first 8 bytes)
  lsdsngObj.name = Array.from(data.slice(0,8));
  // set ver (9th byte)
  lsdsngObj.ver = data[8];
  // slice the buffer for unpacking based on LSDSNG spec noted at the top
  data = data.slice(9);
  let i = 0;
  // start unpacking
  // pretty hacky, just start unpacking until we get to 32768 bytes which might support lsdprj files?
  while (decompressedData.length < 32768) {
    // if you reach a special byte
    if (data[i] == 0xc0) {
      // if you reach a special byte twice in a row
      // add that byte to the decompressed data
      if (data[i + 1] == 0xc0) {
        decompressedData.push(0xc0);
        i += 2;
      }
      // otherwise repeat data[i+1] into decompressedData, data[i+2] times
      else {
        for (let j = 0; j < data[i + 2]; j++) {
          decompressedData.push(data[i + 1]);
        }
        i += 3;
      }
    }
    // if you reach a special byte
    else if (data[i] == 0xe0) {
      // if you reach a special byte twice in a row
      // add that byte to the decompressed data
      if (data[i + 1] == 0xe0) {
        decompressedData.push(0xe0);
        i += 2;
      }
      // otherwise if following byte == 0xf1,
      // add DEFAULT_INSTRUMENT to decompressedData, data[i+2] times
      else if (data[i + 1] == 0xf1) {
        for (let j = 0; j < data[i + 2]; j++) {
          decompressedData.push(...DEFAULT_INSTRUMENT);
        }
        i += 3;
      }
      // otherwise if following byte == 0xf0,
      // add DEFAULT_WAV to decompressedData, data[i+2] times
      else if (data[i + 1] == 0xf0) {
        for (let j = 0; j < data[i + 2]; j++) {
          decompressedData.push(...DEFAULT_WAV);
        }
        i += 3;
      }
      // otherwise if following byte == 0xff
      // end of file reached, break
      else if (data[i + 1] == 0xff) {
        break;
      }
      // else, increment bank and increment i to the next bank
      else {
        bank++;
        i = bank * BLOCKSIZE;
      }
    }
    // if there was no special byte, just add the byte to decompressedData
    else {
      decompressedData.push(data[i]);
      i++;
    }
  }
  // check file size, should be 32768
  // if (decompressedData.length != 32768) {
  //   throw "Error processing file.";
  // }

  // start categorizing the data that was unpacked as per LSDSNG Spec
  i = 0;
  // phrase notes
  for (i; i < 0x0ff0; i += 16) {
    lsdsngObj.phrases.notes.push(decompressedData.slice(i, i + 16));
  }
  // bookmarks
  for (i; i < 0x1030; i += 64) {
    lsdsngObj.bookmarks = decompressedData.slice(i, i + 64);
  }
  // 96 bytes empty data, skip it
  i += 96;
  // grooves
  for (i; i < 0x1290; i += 16) {
    lsdsngObj.grooves.push(decompressedData.slice(i, i + 16));
  }
  // chains
  for (i; i < 0x1690; i += 4) {
    lsdsngObj.songchains.pu1.push(decompressedData[i]);
    lsdsngObj.songchains.pu2.push(decompressedData[i + 1]);
    lsdsngObj.songchains.wav.push(decompressedData[i + 2]);
    lsdsngObj.songchains.noi.push(decompressedData[i + 3]);
  }
  // tables.envelope
  for (i; i < 0x1890; i += 16) {
    lsdsngObj.tables.envelope.push(decompressedData.slice(i, i + 16));
  }
  // speech.words
  for (i; i < 0x1dd0; i += 32) {
    lsdsngObj.instruments.speech.words.push(decompressedData.slice(i, i + 32));
  }
  // speech.wordnames
  for (i; i < 0x1e78; i += 4) {
    lsdsngObj.instruments.speech.wordnames.push(
      decompressedData.slice(i, i + 4)
    );
  }
  // skip 2 bytes empty data
  i += 2;
  // instruments.names
  for (i; i < 0x1fba; i += 5) {
    lsdsngObj.instruments.names.push(decompressedData.slice(i, i + 5));
  }
  // skip 102 bytes empty data
  i += 102;
  // tables.allocation
  lsdsngObj.tables.allocation = decompressedData.slice(i, (i += 32));
  // instruments.allocation
  lsdsngObj.instruments.allocation = decompressedData.slice(i, (i += 64));
  // chains.phrases
  for (i; i < 0x2880; i += 16) {
    lsdsngObj.chains.phrases.push(decompressedData.slice(i, i + 16));
  }
  // chains.transpose
  for (i; i < 0x3080; i += 16) {
    lsdsngObj.chains.transpose.push(decompressedData.slice(i, i + 16));
  }
  // instruments.params
  for (i; i < 0x3480; i += 16) {
    lsdsngObj.instruments.params.push(decompressedData.slice(i, i + 16));
  }
  // tables.transpose
  for (i; i < 0x3680; i += 16) {
    lsdsngObj.tables.transpose.push(decompressedData.slice(i, i + 16));
  }
  // tables.fx
  for (i; i < 0x3880; i += 16) {
    lsdsngObj.tables.fx.push(decompressedData.slice(i, i + 16));
  }
  // tables.fxval
  for (i; i < 0x3a80; i += 16) {
    lsdsngObj.tables.fxval.push(decompressedData.slice(i, i + 16));
  }
  // tables.fx2
  for (i; i < 0x3c80; i += 16) {
    lsdsngObj.tables.fx2.push(decompressedData.slice(i, i + 16));
  }
  // tables.fx2val
  for (i; i < 0x3e80; i += 16) {
    lsdsngObj.tables.fx2val.push(decompressedData.slice(i, i + 16));
  }
  // initflags
  lsdsngObj.initflags.push(decompressedData.slice(i, (i += 2)));
  // phrases.allocation
  lsdsngObj.phrases.allocation = decompressedData.slice(i, (i += 32));
  // chains.allocation
  lsdsngObj.chains.allocation = decompressedData.slice(i, (i += 16));
  // instruments.softsynthparams
  for (i; i < 0x3fb2; i += 16) {
    lsdsngObj.instruments.softsynthparams.push(
      decompressedData.slice(i, i + 16)
    );
  }
  // clock.hours
  lsdsngObj.clock.hours = decompressedData[i++];
  // clock.minutes
  lsdsngObj.clock.minutes = decompressedData[i++];
  // tempo
  lsdsngObj.tempo = decompressedData[i++];
  // tunesetting
  lsdsngObj.tunesetting = decompressedData[i++];
  // clock.total.days
  lsdsngObj.clock.total.days = decompressedData[i++];
  // clock.total.hours
  lsdsngObj.clock.total.hours = decompressedData[i++];
  // clock.total.minutes
  lsdsngObj.clock.total.minutes = decompressedData[i++];
  //clock.total.checksum
  lsdsngObj.clock.total.checksum = decompressedData[i++];
  // options.keydelay
  lsdsngObj.options.keydelay = decompressedData[i++];
  // options.keyrepeat
  lsdsngObj.options.keyrepeat = decompressedData[i++];
  // options.font
  lsdsngObj.options.font = decompressedData[i++];
  // options.syncsetting
  lsdsngObj.options.syncsetting = decompressedData[i++];
  // options.colorset
  lsdsngObj.options.colorset = decompressedData[i++];

  // skip 1 byte empty data
  i++;

  // options.clone
  lsdsngObj.options.clone = decompressedData[i++];
  // filechanged
  lsdsngObj.filechanged = decompressedData[i++];
  // options.powersave
  lsdsngObj.options.powersave = decompressedData[i++];
  // options.prelisten
  lsdsngObj.options.prelisten = decompressedData[i++];
  // options.wavesynthoverwrite
  lsdsngObj.options.wavesynthoverwrite = decompressedData.slice(i, (i += 2));

  // skip 58 bytes empty data
  i += 58;

  // phrases.fx
  for (i; i < 0x4ff0; i += 16) {
    lsdsngObj.phrases.fx.push(decompressedData.slice(i, i + 16));
  }
  // phrases.fxval
  for (i; i < 0x5fe0; i += 16) {
    lsdsngObj.phrases.fxval.push(decompressedData.slice(i, i + 16));
  }

  // skip 32 bytes empty data
  i += 32;

  // instruments.waveframes
  for (i; i < 0x7000; i += 16) {
    lsdsngObj.instruments.waveframes.push(decompressedData.slice(i, i + 16));
  }
  // phrases.instruments
  for (i; i < 0x7ff0; i += 16) {
    lsdsngObj.phrases.instruments.push(decompressedData.slice(i, i + 16));
  }
  // initflags
  lsdsngObj.initflags.push(decompressedData.slice(i, (i += 2)));

  // skip 13 bytes empty data
  i += 13;

  // version
  lsdsngObj.version = decompressedData[i++];
  lsdsngObj.kits = buildKitInfo(lsdsngObj, sourceData);

  return lsdsngObj;
};

// creates the html
function makeHTML(data) {
  const EFFECTS = getVersionEffects(data);
  let outputHTML = "";
  let chain;
  // create the top of the html file - no actually don't lol
  // outputHTML += `<html><head><link rel="stylesheet" href="styles.css" type="text/css"></head><body>`;
  outputHTML += `<div class="divTableBody">`;
  outputHTML += `<div class="dt">`;
  outputHTML += `<div class="dr"><div class="dc">row</div><div class="dc">pu1</div><div class="dc">pu2</div><div class="dc">wav</div><div class="dc">noi</div></div>\n`;
  for (let i = 0; i < 256; i++) {
    outputHTML += `<div class="dr" onclick="expand('r${i}')"><div class="dc">${String(
      "0" + i.toString(16)
    )
      .toUpperCase()
      .slice(-2)}</div>\n`;
    for (let j = 0; j < CHANS.length; j++) {
      chain = data.songchains[CHANS[j]][i];
      if (chain == 255) {
        chain = "--";
      }
      outputHTML += `<div class="dc1">${String("0" + chain.toString(16))
        .toUpperCase()
        .slice(-2)}</div>\n`;
    }
    outputHTML += `</div>\n`;
    outputHTML += `<div class="dr2" id="r${i}" style = "visibility: collapse">\n`;
    outputHTML += `<div class="dc"></div>\n`;
    for (let j = 0; j < CHANS.length; j++) {
      outputHTML += `<div class="dc3">\n`;
      chain = data.songchains[CHANS[j]][i];
      if (chain == 255) {
        chain = "--";
      }
      for (let k = 0; k < 16; k++) {
        if (chain == "--") {
          // outputHTML += `<div class="divTableCell">${t}</div>`;
        } else {
          let phrase = data.chains.phrases[chain][k];
          let transpose = data.chains.transpose[chain][k];
          // to do: implement transpose into the note display
          if (transpose > 127) {
            transpose = transpose - 256;
          }
          if (phrase == "255") {
            phrase = "--";
          }
          outputHTML += `<div class="dr2">\n`;
          outputHTML += `<div class="dc4">↳${String("0" + phrase.toString(16))
            .toUpperCase()
            .slice(-2)}</div>\n`;
          outputHTML += `<div class="dc">\n`;
          for (let l = 0; l < 16; l++) {
            // outputHTML += `<div class="dr">\n`;
            if (phrase != "--") {
              // outputHTML += `<div class="dc">${String('0'+l.toString(16)).toUpperCase().slice(-2)}</div>`;
              outputHTML += `${l.toString(16).toUpperCase()}|`;
              let note = data.phrases.notes[phrase][l];
              if (note != 0) {
                if (note + transpose <= 0) {
                  note = TRANSPOSE[(((note + transpose) % 12) + 12) % 12];
                } else {
                  note = NOTES[note + transpose];
                }
              } else {
                note = NOTES[0];
              }
              if (note == undefined) {note = '???'};
              // outputHTML += `<div class="dc">${note}</div>`;
              outputHTML += `${note}|`;
              let instrument = data.phrases.instruments[phrase][l];
              if (instrument == 255) {
                instrument = "--";
              }
              // outputHTML += `<div class="dc">${'I'+String('0'+instrument.toString(16)).toUpperCase().slice(-2)}</div>`;
              // outputHTML += `<div class="dc2">${EFFECTS[data.phrases.fx[phrase][l]]+String('0'+data.phrases.fxval[phrase][l].toString(16)).toUpperCase().slice(-2)}</div>`;
              outputHTML += `${"I" +
                String("0" + instrument.toString(16))
                  .toUpperCase()
                  .slice(-2)}|`;
              outputHTML += `${EFFECTS[data.phrases.fx[phrase][l]] +
                " " +
                String("0" + data.phrases.fxval[phrase][l].toString(16))
                  .toUpperCase()
                  .slice(-2)}<br>`;
              // outputHTML += `<div class="dc">${String('0'+data.phrases.fxval[phrase][l].toString(16)).toUpperCase().slice(-2)}</div>`;
            }
            // outputHTML += `</div>`;
          }
          outputHTML += `</div></div>`;
        }
      }
      outputHTML += `</div>\n`;
    }
    outputHTML += `</div>\n`;
  }
  outputHTML += `</tbody></table>`;
  //outputHTML += `<script type="text/javascript" src="expander.js"></script>`;
  //outputHTML += `</body></html>`;
  return outputHTML;
};

function deltaTime(time) {
  let vlq = time & 0x7f;
  let outBytes = [];
  if (time == 0) {
    return [0];
  }
  while (time > 0) {
    time = time >> 7;
    outBytes.unshift(vlq);
    vlq = (time & 0x7f) | 0x80;
  }
  return outBytes;
}
function toBytes(num, len) {
  let arr = [];
  for (let i = (len - 1) * 8; i >= 0; i -= 8) {
    arr.push((num >> i) & 0xff);
  }
  return arr;
}
function findCommandInTable(data, ins, com) {
  if (ins > 0x3f) {
    return Number.MAX_VALUE;
  }
  let table = data.instruments.params[ins][6] - 32;
  if (table >= 0) {
    for (let i = 0; i < 16; i++) {
      if (data.tables.fx[table][i] == com) {
        return i + data.tables.fxval[table][i];
      } else if (data.tables.fx2[table][i] == com) {
        return i + data.tables.fx2val[table][i];
      }
    }
  }
  return Number.MAX_VALUE;
}
function processTempoMetaTrack(metaEventList, tempoAdjust) {
  function compare(a, b) {
    let comparison = 0;
    if (a.time > b.time) {
      comparison = 1;
    } else if (a.time < b.time) {
      comparison = -1;
    }
    return comparison;
  }
  let prefix = [0xff, 0x51, 0x03];
  let sortedEvents = [];
  let trackOutput = [];
  let seen = {};
  for (let i = 0; i < metaEventList.length; i++) {
    let temp =
      String(metaEventList[i].time) +
      String(metaEventList[i].type) +
      String(metaEventList[i].val);
    if (!(temp in seen)) {
      seen[temp] = true;
      sortedEvents.push(metaEventList[i]);
    }
  }
  sortedEvents = sortedEvents.sort(compare);
  let lastEvent = sortedEvents[0];
  trackOutput.push(
    ...deltaTime(lastEvent.time + 5),
    ...prefix,
    ...toBytes(
      Math.round((1 / ((lastEvent.val * tempoAdjust) / 60)) * 1000000),
      3
    )
  );
  for (let i = 1; i < sortedEvents.length; i++) {
    let currEvent = sortedEvents[i];
    trackOutput.push(
      ...deltaTime(currEvent.time - lastEvent.time),
      ...prefix,
      ...toBytes(
        Math.round((1 / ((currEvent.val * tempoAdjust) / 60)) * 1000000),
        3
      )
    );
    lastEvent = currEvent;
  }
  return trackOutput;
}
const INSTRUMENT_TYPES = ["PULSE", "WAVE", "KIT", "NOISE", "SPEECH"];
const SPEECH_INSTRUMENT = 0x40;
const BASE_CHANNELS = { pu1: 1, pu2: 2, wav: 3, noi: 10 };
const DEFAULT_NOTE_VELOCITY = 100;

function getInstrumentType(data, instrument) {
  if (instrument === SPEECH_INSTRUMENT) {
    return 4;
  }
  const params = data.instruments.params[instrument];
  return params ? params[0] : -1;
}

function getInstrumentName(data, instrument) {
  if (instrument === SPEECH_INSTRUMENT) {
    return "SPEECH";
  }
  const bytes = data.instruments.names[instrument] || [];
  let name = "";
  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i];
    if (byte === 0) {
      break;
    }
    name += byte >= 32 && byte < 127 ? String.fromCharCode(byte) : "·";
  }
  return name.replace(/\s+$/, "");
}

function normalizeMapping(mapping) {
  const input = mapping || {};
  return {
    baseChannels: Object.assign({}, BASE_CHANNELS, input.baseChannels || {}),
    instrumentChannels: input.instrumentChannels || {},
    kitsToTen: !!input.kitsToTen,
    clampKitDrums: !!input.clampKitDrums,
    // Legacy input: the UI now uses the NOI base channel instead.
    noiseToTen: !!input.noiseToTen,
    cArps: !!input.cArps,
    tablePolyphony: !!input.tablePolyphony,
    tableTransposes: !!input.tableTransposes,
    tableTransposesDrums: !!input.tableTransposesDrums,
    rRetriggers: !!input.rRetriggers,
    cPolyphony: !!input.cPolyphony,
    tempoIncludesGroove: input.tempoIncludesGroove !== false,
    insertProgramChange: !!input.insertProgramChange,
    channelPrograms: input.channelPrograms || {},
    programNames: input.programNames || null,
    drumNoteNames: input.drumNoteNames || null,
    separateBySource: !!input.separateBySource,
    instrumentSources: input.instrumentSources || {},
    instrumentExpansion: input.instrumentExpansion || {},
    clampNotes: input.clampNotes || {},
    kitMappings: input.kitMappings || {},
    updateRppPrograms: input.updateRppPrograms !== false
  };
}

function sourceOverrideFor(config, instrument, source) {
  if (!config || !config.separateBySource || !config.instrumentSources) {
    return null;
  }
  const byInstrument = config.instrumentSources[instrument];
  return byInstrument && byInstrument[source] ? byInstrument[source] : null;
}

function programNumberForChannel(programs, channel) {
  const value = programs && programs[channel] != null
    ? Number(programs[channel])
    : 0;
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(127, Math.round(value)));
}

function resolveMidiChannel(data, source, instrument, mapping) {
  const config = mapping && mapping.baseChannels ? mapping : normalizeMapping(mapping);
  const overrides = config.instrumentChannels || {};
  let useInstrumentOverride = true;
  const sourceOverride = sourceOverrideFor(config, instrument, source);
  if (sourceOverride) {
    const value = sourceOverride.channel;
    if (value === "mute" || value === null) {
      return null;
    }
    if (value !== "auto") {
      const channel = Number(value);
      if (channel >= 1 && channel <= 16) {
        return channel;
      }
    }
    useInstrumentOverride = false;
  }
  if (
    useInstrumentOverride &&
    instrument != null &&
    Object.prototype.hasOwnProperty.call(overrides, instrument)
  ) {
    const value = overrides[instrument];
    if (value === "mute" || value === null) {
      return null;
    }
    const channel = Number(value);
    if (channel >= 1 && channel <= 16) {
      return channel;
    }
  }
  const type = getInstrumentType(data, instrument);
  if (config.kitsToTen && type === 2) {
    return 10;
  }
  if (config.noiseToTen && (type === 3 || source === "noi")) {
    return 10;
  }
  const base = config.baseChannels[source];
  return base >= 1 && base <= 16
    ? base
    : (source === "noi" ? 10 : 4);
}

const TABLE_COMMAND_A = 1;
const TABLE_COMMAND_C = 3;
const TABLE_COMMAND_G = 7;
const TABLE_COMMAND_H = 8;
const TABLE_COMMAND_K = 9;
const TABLE_STEPS = 16;

function toSignedByte(value) {
  return value > 127 ? value - 256 : value;
}

function createTableState() {
  return {
    active: false,
    table: -1,
    mode: "tick",
    source: null,
    step: 0,
    nextStep: 0,
    stepStart: 0,
    stepEnd: 0,
    groove: 0,
    grooveSet: false,
    grooveStep: 0,
    hopCounts: {},
    tableChord: null,
    stepChordChanged: false,
    chordDirty: false,
    killChord: false
  };
}

function cloneTableState(state) {
  return {
    active: state.active,
    table: state.table,
    mode: state.mode,
    source: state.source,
    step: state.step,
    nextStep: state.nextStep,
    stepStart: state.stepStart,
    stepEnd: state.stepEnd,
    groove: state.groove,
    grooveSet: state.grooveSet,
    grooveStep: state.grooveStep,
    hopCounts: Object.assign({}, state.hopCounts),
    tableChord: state.tableChord,
    stepChordChanged: state.stepChordChanged,
    chordDirty: state.chordDirty,
    killChord: state.killChord
  };
}

function tableStepDuration(data, state) {
  // Tables run at one tick per step unless a G command selects a groove.
  if (!state.grooveSet) {
    state.grooveStep += 1;
    return 20;
  }
  const grooveData = data.grooves[state.groove] || data.grooves[0] || [];
  if (grooveData[state.grooveStep] == 0 || state.grooveStep > 15) {
    state.grooveStep = 0;
  }
  const ticks = grooveData[state.grooveStep] || 1;
  state.grooveStep += 1;
  return Math.max(1, ticks) * 20;
}

function tableHop(state, step, slot, value) {
  const count = (value >> 4) & 0x0f;
  const target = value & 0x0f;
  if (count === 0) {
    return target;
  }
  const key = state.table + ":" + step + ":" + slot;
  let remaining = state.hopCounts[key];
  if (remaining === undefined) {
    remaining = count;
  }
  if (remaining > 0) {
    state.hopCounts[key] = remaining - 1;
    return target;
  }
  delete state.hopCounts[key];
  return null;
}

function beginTableStep(data, state, time) {
  state.stepStart = time;
  state.stepChordChanged = false;
  if (!state.active || state.table < 0) {
    state.active = false;
    state.stepEnd = time;
    return;
  }

  const table = state.table;
  const step = state.step;
  const fx1Row = data.tables.fx[table] || [];
  const fxv1Row = data.tables.fxval[table] || [];
  const fx2Row = data.tables.fx2[table] || [];
  const fxv2Row = data.tables.fx2val[table] || [];
  const fx1 = fx1Row[step] || 0;
  const fxv1 = fxv1Row[step] || 0;
  const fx2 = fx2Row[step] || 0;
  const fxv2 = fxv2Row[step] || 0;

  if (fx1 === TABLE_COMMAND_C) {
    state.tableChord = fxv1;
    state.stepChordChanged = true;
    state.chordDirty = true;
  }
  if (fx2 === TABLE_COMMAND_C) {
    state.tableChord = fxv2;
    state.stepChordChanged = true;
    state.chordDirty = true;
  }

  if (fx1 === TABLE_COMMAND_K || fx2 === TABLE_COMMAND_K) {
    state.killChord = true;
  }

  if (fx1 === TABLE_COMMAND_G) {
    state.groove = fxv1 & 0x1f;
    state.grooveSet = true;
    state.grooveStep = 0;
  }
  if (fx2 === TABLE_COMMAND_G) {
    state.groove = fxv2 & 0x1f;
    state.grooveSet = true;
    state.grooveStep = 0;
  }

  if (
    (fx1 === TABLE_COMMAND_A && fxv1 >= 0x20) ||
    (fx2 === TABLE_COMMAND_A && fxv2 >= 0x20)
  ) {
    state.active = false;
    state.stepEnd = time;
    return;
  }

  let nextStep = (step + 1) % TABLE_STEPS;
  if (fx1 === TABLE_COMMAND_H) {
    const hop = tableHop(state, step, 1, fxv1);
    if (hop !== null) {
      nextStep = hop;
    }
  }
  if (fx2 === TABLE_COMMAND_H) {
    const hop = tableHop(state, step, 2, fxv2);
    if (hop !== null) {
      nextStep = hop;
    }
  }
  state.nextStep = nextStep;
  state.stepEnd = time + tableStepDuration(data, state);
}

function startTable(data, state, table, time, mode, source) {
  state.active = true;
  state.table = table;
  state.mode = mode || "tick";
  state.source = source || "instrument";
  state.step = 0;
  state.nextStep = 1;
  state.stepStart = time;
  state.stepEnd = time;
  state.groove = 0;
  state.grooveSet = false;
  state.grooveStep = 0;
  state.hopCounts = {};
  state.tableChord = null;
  state.stepChordChanged = false;
  state.chordDirty = false;
  state.killChord = false;
  beginTableStep(data, state, time);
}

function stopTable(state) {
  state.active = false;
}

function advanceTableTo(data, state, time) {
  if (!state.active || state.mode !== "tick") {
    return;
  }
  let guard = 0;
  while (state.stepEnd <= time && guard < 100000) {
    guard += 1;
    const nextTime = state.stepEnd;
    state.step = state.nextStep;
    beginTableStep(data, state, nextTime);
    if (!state.active) {
      break;
    }
  }
}

function advanceStepTable(data, state, time) {
  if (!state.active || state.mode !== "step") {
    return;
  }
  state.step = state.nextStep;
  beginTableStep(data, state, time);
}

function consumeTableChord(state, chord) {
  if (state.chordDirty) {
    state.chordDirty = false;
    return state.tableChord == null ? chord : state.tableChord;
  }
  return chord;
}

function tableTransposeAt(data, state) {
  if (!state.active || state.table < 0) {
    return 0;
  }
  const row = data.tables.transpose[state.table];
  if (!row || row[state.step] === undefined) {
    return 0;
  }
  return toSignedByte(row[state.step]);
}

function tableHopSignature(state) {
  const keys = Object.keys(state.hopCounts).sort();
  let signature = state.step + ":";
  for (let i = 0; i < keys.length; i++) {
    signature += keys[i] + "=" + state.hopCounts[keys[i]] + ";";
  }
  return signature;
}

const TABLE_ARP_OFFSETS_CACHE = new WeakMap();

function tableArpOffsets(data, table) {
  if (table == null || table < 0) return [];
  let cache = TABLE_ARP_OFFSETS_CACHE.get(data);
  if (!cache) {
    cache = {};
    TABLE_ARP_OFFSETS_CACHE.set(data, cache);
  }
  if (Object.prototype.hasOwnProperty.call(cache, table)) {
    return cache[table];
  }

  const state = createTableState();
  startTable(data, state, table, 0, "tick", "instrument");
  const seen = {};
  const offsets = new Set();
  let guard = 0;
  while (state.active && guard < 1024) {
    guard += 1;
    const key = tableHopSignature(state);
    if (seen[key]) break;
    seen[key] = true;

    const transpose = tableTransposeAt(data, state);
    if (Math.abs(transpose) <= 24) {
      offsets.add(transpose);
    }

    state.step = state.nextStep;
    beginTableStep(data, state, state.stepEnd);
  }

  const values = Array.from(offsets);
  values.sort(function (a, b) { return a - b; });
  const result =
    values.length >= 2 && values[values.length - 1] - values[0] >= 3
      ? values
      : [];
  cache[table] = result;
  return result;
}

function chordIntervals(chordValue) {
  if (!chordValue) {
    return [];
  }
  const first = (chordValue >> 4) & 0x0f;
  const second = chordValue & 0x0f;
  return second === 0 ? [0, first] : [0, first, second];
}

function uniqueChordIntervals(intervals) {
  const unique = [];
  for (let i = 0; i < intervals.length; i++) {
    if (unique.indexOf(intervals[i]) === -1) {
      unique.push(intervals[i]);
    }
  }
  if (!unique.length) {
    unique.push(0);
  }
  return unique;
}

function defaultExpansionForType(type, options) {
  const melodic = type === 0 || type === 1;
  const isDrum = type === 2 || type === 3;
  return {
    cArps: melodic,
    tableTransposes:
      melodic ||
      (isDrum && !!(options && options.tableTransposesDrums)),
    rRetriggers: type === 0 || type === 1 || type === 2 || type === 3
  };
}

function getInstrumentExpansion(options, instrument, source, type) {
  const defaults = defaultExpansionForType(type, options);
  const map = options && options.instrumentExpansion;
  const instrumentOverride = map && map[instrument];
  const sourceOverride = sourceOverrideFor(options, instrument, source);
  function pick(key) {
    if (sourceOverride && sourceOverride[key] != null) {
      return !!sourceOverride[key];
    }
    if (instrumentOverride && instrumentOverride[key] != null) {
      return !!instrumentOverride[key];
    }
    return defaults[key];
  }
  return {
    cArps: pick("cArps"),
    tableTransposes: pick("tableTransposes"),
    rRetriggers: pick("rRetriggers")
  };
}

function foldMidiNote(note) {
  while (note > 127) {
    note -= 12;
  }
  while (note < 0) {
    note += 12;
  }
  return note;
}

function pushExpandedSegment(
  segments,
  start,
  end,
  note,
  instrument,
  source,
  velocity,
  retrigger
) {
  if (end <= start) {
    return;
  }
  const folded = foldMidiNote(note);
  const velocityValue = velocity == null ? DEFAULT_NOTE_VELOCITY : velocity;
  const last = segments[segments.length - 1];
  if (
    last &&
    last.note === folded &&
    last.end === start &&
    last.velocity === velocityValue &&
    !retrigger
  ) {
    last.end = end;
    return;
  }
  segments.push({
    start: start,
    end: end,
    note: folded,
    instrument: instrument,
    source: source,
    velocity: velocityValue,
    retrigger: !!retrigger
  });
}

function expandNote(data, note, options) {
  const type = getInstrumentType(data, note.instrument);
  const clampNote = note.clampNote != null ? note.clampNote : null;
  const instrumentExpansion = getInstrumentExpansion(
    options,
    note.instrument,
    note.source,
    type
  );
  const cArps =
    !!(options && options.cArps) && instrumentExpansion.cArps;
  const tableTransposes =
    !!(options && options.tableTransposes) &&
    instrumentExpansion.tableTransposes;
  const rRetriggers =
    !!(options && options.rRetriggers) && instrumentExpansion.rRetriggers;
  const useTable = tableTransposes;
  const tableOffsets =
    useTable &&
    !!(options && options.tablePolyphony) &&
    type !== 2 &&
    type !== 3 &&
    note.source !== "noi" &&
    note.table &&
    note.table.active
      ? tableArpOffsets(data, note.table.table)
      : [];
  const tablePolyphonic =
    tableOffsets.length > 1 && clampNote == null;
  const polyphonicC =
    clampNote == null &&
    ((!!(options && options.cPolyphony) && cArps) || tablePolyphonic);
  const segments = [];

  if (!cArps && !tableTransposes && !rRetriggers && clampNote == null) {
    segments.push({
      start: note.start,
      end: note.end,
      note: note.note,
      instrument: note.instrument,
      source: note.source,
      velocity: DEFAULT_NOTE_VELOCITY,
      retrigger: false
    });
    return segments;
  }

  const rawChord = useTable
    ? note.chord
    : (note.phraseChord != null ? note.phraseChord : note.chord);
  let chord = cArps ? rawChord || 0 : 0;
  let intervals = tablePolyphonic
    ? tableOffsets
    : chordIntervals(chord);
  const chordDuration = Math.max(1, (note.chordRate || 0) + 1) * 20;
  let chordIndex = 0;
  let nextChordTime = note.start + chordDuration;

  const cEvents = [];
  if (!tablePolyphonic && note.chordChanges) {
    for (let i = 0; i < note.chordChanges.length; i++) {
      const cEvent = note.chordChanges[i];
      if (
        cEvent &&
        cEvent.time > note.start &&
        cEvent.time < note.end
      ) {
        cEvents.push({ time: cEvent.time, value: cEvent.value });
      }
    }
    cEvents.sort((a, b) => a.time - b.time);
  }
  let cEventIndex = 0;

  const tableSim = useTable && !tablePolyphonic && note.table
    ? cloneTableState(note.table)
    : null;

  if (tableSim && tableSim.active && tableSim.mode === "tick") {
    advanceTableTo(data, tableSim, note.start);
  }
  if (
    tableSim &&
    tableSim.active &&
    tableSim.stepChordChanged &&
    (tableSim.mode === "step" || tableSim.stepStart >= note.start)
  ) {
    chord = tableSim.tableChord == null ? chord : tableSim.tableChord;
    intervals = chordIntervals(chord);
    chordIndex = 0;
    nextChordTime = note.start + chordDuration;
  }

  let retrigEnabled = false;
  let retrigInterval = 0;
  let retrigOnce = false;
  let retrigDelta = 0;
  let retriggerCount = 0;
  let nextRetriggerTime = Infinity;
  let currentVelocity = DEFAULT_NOTE_VELOCITY;

  const rEvents = [];
  if (rRetriggers) {
    if (note.retrig != null) {
      rEvents.push({
        time: note.start,
        value: note.retrig,
        immediate: false
      });
    }
    if (note.retriggers) {
      for (let i = 0; i < note.retriggers.length; i++) {
        const rEvent = note.retriggers[i];
        if (rEvent && rEvent.time != null) {
          rEvents.push({
            time: rEvent.time,
            value: rEvent.value,
            immediate: rEvent.time > note.start
          });
        }
      }
    }
    rEvents.sort((a, b) => {
      if (a.time !== b.time) {
        return a.time - b.time;
      }
      if (a.immediate !== b.immediate) {
        return a.immediate ? 1 : -1;
      }
      return 0;
    });
  }

  function applyRetrigger(value, atTime, immediate) {
    const retrigX = (value >> 4) & 0x0f;
    const retrigY = value & 0x0f;
    if (retrigX === 8) {
      retrigEnabled = false;
      nextRetriggerTime = Infinity;
      return "stop";
    }
    retrigEnabled = true;
    retrigOnce = retrigY === 0;
    const retrigTicks =
      (retrigY === 0 ? 1 : retrigY) * ((note.chordRate || 0) + 1);
    retrigInterval = Math.max(1, retrigTicks) * 20;
    if (type === 0 || type === 3) {
      retrigDelta =
        retrigX <= 7 ? retrigX * 8 : -(16 - retrigX) * 8;
    } else {
      retrigDelta = 0;
    }
    if (immediate) {
      retriggerCount = 1;
      const velocity = DEFAULT_NOTE_VELOCITY + retrigDelta;
      if (velocity <= 0) {
        retrigEnabled = false;
        nextRetriggerTime = Infinity;
        return "silent";
      }
      currentVelocity = Math.min(127, velocity);
      nextRetriggerTime = retrigOnce ? Infinity : atTime + retrigInterval;
      return "retrigger";
    }
    retriggerCount = 0;
    currentVelocity = DEFAULT_NOTE_VELOCITY;
    nextRetriggerTime = atTime + retrigInterval;
    return "config";
  }

  let rEventIndex = 0;
  while (
    rEventIndex < rEvents.length &&
    rEvents[rEventIndex].time <= note.start
  ) {
    applyRetrigger(rEvents[rEventIndex].value, note.start, false);
    rEventIndex += 1;
  }

  const baseSegments = polyphonicC ? [] : null;
  const allIntervals = polyphonicC ? new Set() : null;

  let time = note.start;
  let guard = 0;
  while (time < note.end && guard < 200000) {
    guard += 1;
    let nextTime = note.end;
    if (!polyphonicC && intervals.length && nextChordTime < nextTime) {
      nextTime = nextChordTime;
    }
    if (
      tableSim &&
      tableSim.active &&
      tableSim.mode === "tick" &&
      tableSim.stepEnd < nextTime
    ) {
      nextTime = tableSim.stepEnd;
    }
    if (retrigEnabled && nextRetriggerTime < nextTime) {
      nextTime = nextRetriggerTime;
    }
    if (
      rEventIndex < rEvents.length &&
      rEvents[rEventIndex].time < nextTime
    ) {
      nextTime = rEvents[rEventIndex].time;
    }
    if (
      cEventIndex < cEvents.length &&
      cEvents[cEventIndex].time < nextTime
    ) {
      nextTime = cEvents[cEventIndex].time;
    }
    if (!(nextTime > time)) {
      nextTime = Math.min(note.end, time + 1);
    }

    while (
      cEventIndex < cEvents.length &&
      cEvents[cEventIndex].time === time
    ) {
      chord = cEvents[cEventIndex].value || 0;
      intervals = chordIntervals(chord);
      chordIndex = 0;
      nextChordTime = time + chordDuration;
      cEventIndex += 1;
    }

    let segmentRetrigger = false;
    let silentRetrigger = false;
    while (
      rEventIndex < rEvents.length &&
      rEvents[rEventIndex].time === time
    ) {
      const result = applyRetrigger(
        rEvents[rEventIndex].value,
        time,
        rEvents[rEventIndex].immediate
      );
      if (result === "retrigger") {
        segmentRetrigger = true;
      } else if (result === "silent") {
        silentRetrigger = true;
      }
      rEventIndex += 1;
    }
    if (silentRetrigger) {
      break;
    }
    if (retrigEnabled && time === nextRetriggerTime) {
      retriggerCount += 1;
      const nextVelocity = DEFAULT_NOTE_VELOCITY + retrigDelta * retriggerCount;
      if (nextVelocity <= 0) {
        break;
      }
      currentVelocity = Math.min(127, nextVelocity);
      segmentRetrigger = true;
      if (retrigOnce) {
        retrigEnabled = false;
      } else {
        nextRetriggerTime += retrigInterval;
      }
    }

    const tableOffset =
      tableSim && tableSim.active ? tableTransposeAt(data, tableSim) : 0;

    if (polyphonicC) {
      const segmentIntervals = uniqueChordIntervals(intervals);
      for (let u = 0; u < segmentIntervals.length; u++) {
        allIntervals.add(segmentIntervals[u]);
      }
      baseSegments.push({
        start: time,
        end: nextTime,
        basePitch: note.note + tableOffset,
        velocity: currentVelocity,
        retrigger: segmentRetrigger,
        intervals: segmentIntervals
      });
    } else {
      const chordOffset = intervals.length ? intervals[chordIndex] : 0;
      const pitch =
        clampNote != null
          ? clampNote
          : note.note + chordOffset + tableOffset;

      pushExpandedSegment(
        segments,
        time,
        nextTime,
        pitch,
        note.instrument,
        note.source,
        currentVelocity,
        segmentRetrigger
      );
    }

    const atTableBoundary =
      tableSim &&
      tableSim.active &&
      tableSim.mode === "tick" &&
      nextTime === tableSim.stepEnd;
    const atChordBoundary =
      !polyphonicC && intervals.length > 0 && nextTime === nextChordTime;

    if (atTableBoundary) {
      const nextStepTime = tableSim.stepEnd;
      tableSim.step = tableSim.nextStep;
      beginTableStep(data, tableSim, nextStepTime);
      if (tableSim.active && tableSim.stepChordChanged) {
        chord = tableSim.tableChord == null ? chord : tableSim.tableChord;
        intervals = chordIntervals(chord);
        chordIndex = 0;
        nextChordTime = nextStepTime + chordDuration;
      }
    }
    if (atChordBoundary && !(atTableBoundary && tableSim && tableSim.stepChordChanged)) {
      if (intervals.length) {
        chordIndex = (chordIndex + 1) % intervals.length;
        nextChordTime += chordDuration;
      }
    }

    time = nextTime;
  }

  if (polyphonicC) {
    for (const interval of allIntervals) {
      const voiceSegments = [];
      for (let i = 0; i < baseSegments.length; i++) {
        const base = baseSegments[i];
        if (base.intervals.indexOf(interval) !== -1) {
          pushExpandedSegment(
            voiceSegments,
            base.start,
            base.end,
            base.basePitch + interval,
            note.instrument,
            note.source,
            base.velocity,
            base.retrigger
          );
        }
      }
      for (let i = 0; i < voiceSegments.length; i++) {
        segments.push(voiceSegments[i]);
      }
    }
  }

  if (!segments.length) {
    segments.push({
      start: note.start,
      end: note.end,
      note: clampNote != null ? clampNote : foldMidiNote(note.note),
      instrument: note.instrument,
      source: note.source,
      velocity: DEFAULT_NOTE_VELOCITY,
      retrigger: false
    });
  }
  return segments;
}

function expandNotes(data, notes, options) {
  let needsExpansion = !!(
    options &&
    (options.cArps || options.tableTransposes || options.rRetriggers)
  );
  if (!needsExpansion) {
    for (let i = 0; i < notes.length; i++) {
      if (notes[i].clampNote != null) {
        needsExpansion = true;
        break;
      }
    }
  }
  if (!needsExpansion) {
    return notes;
  }
  const expanded = [];
  for (let i = 0; i < notes.length; i++) {
    const segments = expandNote(data, notes[i], options);
    for (let j = 0; j < segments.length; j++) {
      expanded.push(segments[j]);
    }
  }
  return expanded;
}

// Walks the song once and produces absolute-time note events plus tempo events.
function buildNoteEvents(data) {
  const EFFECTS = getVersionEffects(data);
  const killCommand = EFFECTS.indexOf("K");
  const notes = [];
  const tempoEvents = [];

  for (let channel = 0; channel < CHANS.length; channel++) {
    const source = CHANS[channel];
    let lastEventTime = 0;
    let currNote;
    let currInstrument;
    let noteKillTime;
    let delayTime;
    let groove = 0;
    let grooveStep = 6;
    let eventList = [{ time: 0 }];
    let lastEvent = eventList[0];
    let chord = 0;
    let phraseChord = 0;
    let tableState = createTableState();

    for (let i = 0; i < 254; i++) {
      const currChain = data.songchains[source][i];
      if (currChain == 255) {
        continue;
      }
      for (let j = 0; j < 16; j++) {
        const currPhrase = data.chains.phrases[currChain][j];
        let transpose = data.chains.transpose[currChain][j];
        if (transpose > 127) {
          transpose -= 256;
        }
        if (currPhrase == 255) {
          j += 16;
          continue;
        }
        for (let k = 0; k < 16; k++) {
          const effect = EFFECTS[data.phrases.fx[currPhrase][k]];
          if (effect == "H") {
            k += 16;
            continue;
          }
          let rowRetrig = null;
          advanceTableTo(data, tableState, lastEventTime);
          chord = consumeTableChord(tableState, chord);
          if (tableState.killChord) {
            chord = 0;
            phraseChord = 0;
            tableState.killChord = false;
          }
          const rowNoteValue = data.phrases.notes[currPhrase][k];
          const rowInstrumentValue = data.phrases.instruments[currPhrase][k];
          if (
            rowNoteValue !== 0 &&
            rowInstrumentValue !== 255 &&
            currInstrument != null &&
            rowInstrumentValue !== currInstrument
          ) {
            chord = 0;
            phraseChord = 0;
          }
          if (effect == "A") {
            const tableValue = data.phrases.fxval[currPhrase][k];
            if (tableValue < 0x20) {
              startTable(data, tableState, tableValue, lastEventTime, "tick", "a");
            } else {
              stopTable(tableState);
            }
            chord = consumeTableChord(tableState, chord);
          }
          if (effect == "C") {
            phraseChord = data.phrases.fxval[currPhrase][k] || 0;
            chord = phraseChord;
            if (rowNoteValue === 0) {
              for (let e = eventList.length - 1; e >= 0; e--) {
                if (eventList[e].note !== undefined) {
                  if (!eventList[e].chordChanges) {
                    eventList[e].chordChanges = [];
                  }
                  eventList[e].chordChanges.push({
                    time: lastEventTime,
                    value: phraseChord
                  });
                  break;
                }
              }
            }
          }
          if (effect == "K") {
            chord = 0;
            phraseChord = 0;
          }
          if (effect == "R") {
            rowRetrig = data.phrases.fxval[currPhrase][k];
            if (rowNoteValue === 0) {
              for (let e = eventList.length - 1; e >= 0; e--) {
                if (eventList[e].note !== undefined) {
                  if (!eventList[e].retriggers) {
                    eventList[e].retriggers = [];
                  }
                  eventList[e].retriggers.push({
                    time: lastEventTime,
                    value: rowRetrig
                  });
                  break;
                }
              }
            }
          }
          if (effect == "T") {
            tempoEvents.push({
              time: lastEventTime,
              type: "Tempo",
              val: data.phrases.fxval[currPhrase][k]
            });
          }
          if (effect == "G") {
            groove = data.phrases.fxval[currPhrase][k];
            grooveStep = 0;
          }
          const grooveData = data.grooves[groove] || data.grooves[0] || [];
          if (grooveData[grooveStep] == 0 || grooveStep > 15) {
            grooveStep = 0;
          }
          currNote = rowNoteValue;
          if (currNote != 0) {
            let instrumentTriggered = false;
            if (rowInstrumentValue != 255) {
              currInstrument = rowInstrumentValue;
              instrumentTriggered = true;
            }
            const instrument = currInstrument == null ? 0 : currInstrument;
            const params = data.instruments.params[instrument];
            const type = params ? params[0] : -1;
            const transposeOff =
              instrument == SPEECH_INSTRUMENT ||
              ((type === 0 || type === 1) && (params[5] & 32));
            let midiNote;
            if (transposeOff) {
              midiNote = currNote + MIDIOFFSET;
            } else {
              midiNote = currNote + MIDIOFFSET + transpose;
            }
            while (midiNote > 127) {
              midiNote -= 12;
            }
            while (midiNote < 0) {
              midiNote += 12;
            }
            if (effect == "D") {
              delayTime = 20 * data.phrases.fxval[currPhrase][k];
            } else {
              delayTime = 0;
            }
            noteKillTime = 20 * findCommandInTable(data, instrument, killCommand);
            const noteStart = lastEventTime + delayTime;
            advanceTableTo(data, tableState, noteStart);
            chord = consumeTableChord(tableState, chord);
            if (tableState.killChord) {
              chord = 0;
              phraseChord = 0;
              tableState.killChord = false;
            }
            let stepTableTriggered = false;
            if (instrumentTriggered) {
              if (
                instrument != SPEECH_INSTRUMENT &&
                params &&
                (params[6] & 32)
              ) {
                const table = params[6] & 0x1f;
                const stepMode = (params[5] & 8) !== 0;
                if (stepMode) {
                  if (
                    !tableState.active ||
                    tableState.mode !== "step" ||
                    tableState.table !== table
                  ) {
                    startTable(
                      data,
                      tableState,
                      table,
                      noteStart,
                      "step",
                      "instrument"
                    );
                  }
                  chord = consumeTableChord(tableState, chord);
                  stepTableTriggered = true;
                } else {
                  startTable(
                    data,
                    tableState,
                    table,
                    noteStart,
                    "tick",
                    "instrument"
                  );
                  chord = consumeTableChord(tableState, chord);
                }
              } else if (
                tableState.active &&
                tableState.source === "instrument"
              ) {
                stopTable(tableState);
              }
            }
            if (tableState.killChord) {
              chord = 0;
              phraseChord = 0;
              tableState.killChord = false;
            }
            let chordRate = 0;
            if (instrument != SPEECH_INSTRUMENT && params) {
              const instrumentType = params[0];
              if (
                instrumentType === 0 ||
                instrumentType === 1 ||
                instrumentType === 3
              ) {
                chordRate = params[8] & 0x0f;
              }
            }
            const currEvent = {
              time: noteStart,
              note: midiNote,
              rawNote: currNote,
              kill: noteKillTime,
              instrument: instrument,
              source: source,
              chord: chord,
              phraseChord: phraseChord,
              chordRate: chordRate,
              retrig: rowRetrig,
              retriggers: [],
              chordChanges: [],
              table: cloneTableState(tableState)
            };
            if (currEvent.time <= lastEvent.time) {
              eventList.pop();
            }
            eventList.push(currEvent);
            lastEvent = eventList[eventList.length - 1];
            if (stepTableTriggered) {
              advanceStepTable(data, tableState, noteStart);
              if (tableState.killChord) {
                chord = 0;
                phraseChord = 0;
                tableState.killChord = false;
              }
            }
          }
          if (effect == "K") {
            const last = eventList[eventList.length - 1];
            if (last && last.note !== undefined) {
              const noteStartTime = last.time;
              const baseDuration = lastEventTime - noteStartTime;
              const extraDuration =
                data.phrases.fxval[currPhrase][k] > 0
                  ? data.phrases.fxval[currPhrase][k] * 20
                  : 0;
              last.kill = baseDuration + extraDuration;
            }
          }
          lastEventTime += 20 * (grooveData[grooveStep] || 0);
          grooveStep += 1;
        }
      }
    }

    const realEvents = eventList
      .filter(event => event.note !== undefined)
      .sort((a, b) => a.time - b.time);

    for (let i = 0; i < realEvents.length; i++) {
      const event = realEvents[i];
      let end;
      if (i + 1 < realEvents.length) {
        end = Math.min(event.time + event.kill, realEvents[i + 1].time);
      } else {
        end = event.time + Math.min(event.kill, 120);
      }
      if (!(end > event.time)) {
        end = event.time + 1;
      }
      notes.push({
        start: event.time,
        end: end,
        note: event.note,
        rawNote: event.rawNote,
        instrument: event.instrument,
        source: event.source,
        chord: event.chord,
        phraseChord: event.phraseChord,
        chordRate: event.chordRate,
        retrig: event.retrig,
        retriggers: event.retriggers || [],
        chordChanges: event.chordChanges || [],
        table: event.table
      });
    }
  }

  return { notes: notes, tempoEvents: tempoEvents };
}

function analyze(data) {
  const result = buildNoteEvents(data);
  const usage = {};
  for (let i = 0; i < result.notes.length; i++) {
    const note = result.notes[i];
    if (!usage[note.instrument]) {
      usage[note.instrument] = {
        count: 0,
        sourceCounts: {},
        hasCArps: false,
        hasTable: false,
        hasR: false,
        sourceHasCArps: {},
        sourceHasTable: {},
        sourceHasR: {}
      };
    }
    const instrumentUsage = usage[note.instrument];
    instrumentUsage.count += 1;
    instrumentUsage.sourceCounts[note.source] =
      (instrumentUsage.sourceCounts[note.source] || 0) + 1;

    // Only expose per-instrument expansion toggles for features the
    // instrument actually uses.
    if (note.chord || note.phraseChord) {
      instrumentUsage.hasCArps = true;
      instrumentUsage.sourceHasCArps[note.source] = true;
    }
    if (note.table && note.table.active) {
      instrumentUsage.hasTable = true;
      instrumentUsage.sourceHasTable[note.source] = true;
    }
    if (note.retrig != null
        || (note.retriggers && note.retriggers.length)) {
      instrumentUsage.hasR = true;
      instrumentUsage.sourceHasR[note.source] = true;
    }
  }

  const instruments = [];
  for (let i = 0; i < 0x40; i++) {
    const type = getInstrumentType(data, i);
    instruments.push({
      index: i,
      hex: i.toString(16).toUpperCase().padStart(2, "0"),
      type: type,
      typeName: INSTRUMENT_TYPES[type] || "UNKNOWN",
      name: getInstrumentName(data, i),
      allocated: !!(data.instruments.allocation && data.instruments.allocation[i]),
      noteCount: usage[i] ? usage[i].count : 0,
      sourceCounts: usage[i] ? usage[i].sourceCounts : {},
      hasCArps: !!(usage[i] && usage[i].hasCArps),
      hasTable: !!(usage[i] && usage[i].hasTable),
      hasR: !!(usage[i] && usage[i].hasR),
      sourceHasCArps: usage[i] ? usage[i].sourceHasCArps : {},
      sourceHasTable: usage[i] ? usage[i].sourceHasTable : {},
      sourceHasR: usage[i] ? usage[i].sourceHasR : {}
    });
  }
  instruments.push({
    index: SPEECH_INSTRUMENT,
    hex: "40",
    type: 4,
    typeName: "SPEECH",
    name: "SPEECH",
    allocated: true,
    noteCount: usage[SPEECH_INSTRUMENT] ? usage[SPEECH_INSTRUMENT].count : 0,
    sourceCounts: usage[SPEECH_INSTRUMENT] ? usage[SPEECH_INSTRUMENT].sourceCounts : {},
    hasCArps: !!(usage[SPEECH_INSTRUMENT] && usage[SPEECH_INSTRUMENT].hasCArps),
    hasTable: !!(usage[SPEECH_INSTRUMENT] && usage[SPEECH_INSTRUMENT].hasTable),
    hasR: !!(usage[SPEECH_INSTRUMENT] && usage[SPEECH_INSTRUMENT].hasR),
    sourceHasCArps: usage[SPEECH_INSTRUMENT]
      ? usage[SPEECH_INSTRUMENT].sourceHasCArps
      : {},
    sourceHasTable: usage[SPEECH_INSTRUMENT]
      ? usage[SPEECH_INSTRUMENT].sourceHasTable
      : {},
    sourceHasR: usage[SPEECH_INSTRUMENT]
      ? usage[SPEECH_INSTRUMENT].sourceHasR
      : {}
  });

  return {
    notes: result.notes,
    tempoEvents: result.tempoEvents,
    instruments: instruments
  };
}

function channelTrackName(channel, notes, programName) {
  if (programName && channel !== 10) {
    return "Ch." + channel + ": " + programName;
  }
  const sources = [];
  for (let i = 0; i < notes.length; i++) {
    if (sources.indexOf(notes[i].source) === -1) {
      sources.push(notes[i].source);
    }
  }
  const sourceText = sources.map(source => source.toUpperCase()).join("+");
  if (channel === 10) {
    return "Ch.10 GM Drums" + (sourceText ? ": " + sourceText : "");
  }
  return "Ch." + channel + (sourceText ? " " + sourceText : "");
}

function wrapTrack(track, name) {
  const header = [0x4d, 0x54, 0x72, 0x6b];
  const content = [];
  if (name) {
    const nameBytes = [];
    for (let i = 0; i < name.length; i++) {
      nameBytes.push(name.charCodeAt(i) & 0x7f);
    }
    content.push(0x00, 0xff, 0x03);
    content.push(...deltaTime(nameBytes.length));
    content.push(...nameBytes);
  }
  for (let i = 0; i < track.length; i++) {
    content.push(track[i]);
  }
  return header.concat(toBytes(content.length, 4), content);
}

function buildChannelEventList(notes) {
  const events = [];
  for (let i = 0; i < notes.length; i++) {
    events.push({
      time: notes[i].start,
      on: true,
      note: notes[i].note,
      source: notes[i].source,
      velocity: notes[i].velocity == null
        ? DEFAULT_NOTE_VELOCITY
        : notes[i].velocity
    });
    events.push({
      time: notes[i].end,
      on: false,
      note: notes[i].note,
      source: notes[i].source
    });
  }
  events.sort((a, b) => {
    if (a.time !== b.time) {
      return a.time - b.time;
    }
    if (a.on !== b.on) {
      return a.on ? 1 : -1;
    }
    return 0;
  });

  const active = new Map();
  const output = [];
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    if (event.on) {
      if (active.has(event.note)) {
        output.push({ time: event.time, on: false, note: event.note });
        active.get(event.note).add(event.source);
      } else {
        active.set(event.note, new Set([event.source]));
      }
      output.push({
        time: event.time,
        on: true,
        note: event.note,
        velocity: event.velocity
      });
    } else {
      const holders = active.get(event.note);
      if (holders && holders.has(event.source)) {
        holders.delete(event.source);
        if (holders.size === 0) {
          output.push({ time: event.time, on: false, note: event.note });
          active.delete(event.note);
        }
      }
    }
  }

  if (active.size > 0) {
    let finalTime = 0;
    for (let i = 0; i < output.length; i++) {
      if (output[i].time > finalTime) {
        finalTime = output[i].time;
      }
    }
    active.forEach((holders, note) => {
      output.push({ time: finalTime, on: false, note: note });
    });
  }

  return output;
}

function makeChannelTrack(channel, notes, program, programName) {
  const output = buildChannelEventList(notes);
  const statusOn = 0x90 + (channel - 1);
  const statusOff = 0x80 + (channel - 1);
  const track = [];
  if (program != null && channel !== 10) {
    track.push(0x00, 0xC0 + (channel - 1), program & 0x7f);
  }
  let lastTime = 0;
  for (let i = 0; i < output.length; i++) {
    const event = output[i];
    track.push(
      ...deltaTime(event.time - lastTime),
      event.on ? statusOn : statusOff,
      event.note & 0x7f,
      event.on ? (event.velocity == null ? DEFAULT_NOTE_VELOCITY : event.velocity) : 0x00
    );
    lastTime = event.time;
  }
  track.push(0x00, 0xff, 0x2f, 0x00);
  return wrapTrack(track, channelTrackName(channel, notes, programName));
}

function foldDrumNoteIntoGmRange(note) {
  let value = note;
  while (value < 27) value += 12;
  while (value > 87) value -= 12;
  return value;
}

function mappedKitNoteValues(data, config, note) {
  const params = data.instruments.params[note.instrument];
  if (!params) return [];
  const kit1 = params[2] & 0x3f;
  const kit2 = params[9] & 0x3f;
  const rawNote = note.rawNote != null ? note.rawNote : note.note;
  const high = (rawNote >> 4) & 0x0f;
  const low = rawNote & 0x0f;
  const values = [];

  function add(kit, sample) {
    if (sample < 0) return;
    const key = kit + ":" + sample;
    let value = null;
    if (Object.prototype.hasOwnProperty.call(config.kitMappings, key)) {
      const selected = config.kitMappings[key];
      if (selected === -1) return;
      if (Number.isInteger(selected) && selected >= 0 && selected <= 127) {
        value = selected;
      }
    }
    if (value == null) {
      const info = kitSampleInfo(data, kit, sample);
      if (info.unused) return;
      value = info.defaultNote;
    }
    if (value == null) return;
    if (values.indexOf(value) === -1) values.push(value);
  }

  add(kit1, high > 0 ? high - 1 : -1);
  add(kit2, low > 0 ? low - 1 : -1);
  return values;
}

function prepareExportNotes(data, config, noteData) {
  const preparedNotes = [];
  for (let i = 0; i < noteData.notes.length; i++) {
    const note = noteData.notes[i];
    const channel = resolveMidiChannel(
      data,
      note.source,
      note.instrument,
      config
    );
    let clampNote = null;
    if (channel === 10) {
      const sourceOverride = sourceOverrideFor(
        config,
        note.instrument,
        note.source
      );
      clampNote = sourceOverride
        ? (sourceOverride.clampNote != null ? sourceOverride.clampNote : null)
        : config.clampNotes[note.instrument];

      if (clampNote === "kit" && getInstrumentType(data, note.instrument) === 2) {
        const mapped = mappedKitNoteValues(data, config, note);
        for (let m = 0; m < mapped.length; m++) {
          preparedNotes.push(
            Object.assign({}, note, { clampNote: mapped[m] })
          );
        }
        continue;
      }
    }
    if (clampNote != null && clampNote !== "kit") {
      preparedNotes.push(
        Object.assign({}, note, { clampNote: Number(clampNote) })
      );
    } else {
      preparedNotes.push(note);
    }
  }
  const expanded = expandNotes(data, preparedNotes, config);
  if (!config.clampKitDrums) return expanded;

  const clamped = [];
  for (let i = 0; i < expanded.length; i++) {
    const note = expanded[i];
    const channel = resolveMidiChannel(
      data,
      note.source,
      note.instrument,
      config
    );
    if (channel === 10 && getInstrumentType(data, note.instrument) === 2) {
      const folded = foldDrumNoteIntoGmRange(note.note);
      if (folded !== note.note) {
        clamped.push(Object.assign({}, note, { note: folded }));
        continue;
      }
    }
    clamped.push(note);
  }
  return clamped;
}

function computeMidiTiming(data, config) {
  let grooveSum = 0;
  let grooveLength = 16;
  for (let i = 0; i < 16; i++) {
    grooveSum += data.grooves[0][i];
    if (data.grooves[0][i] == 0) {
      grooveLength = i;
      break;
    }
  }
  if (grooveLength <= 0) {
    grooveLength = 1;
  }
  const grooveTempo = (data.tempo * grooveLength * 6.0) / grooveSum;
  const useGrooveTempo = config.tempoIncludesGroove;
  const ticksPerQuarter = useGrooveTempo
    ? toBytes(((grooveSum * 1.0) / grooveLength) * 80, 2)
    : toBytes(480, 2);
  const ppq = (ticksPerQuarter[0] << 8) | ticksPerQuarter[1];
  const effectiveTempo = useGrooveTempo ? grooveTempo : data.tempo;
  const midiTempo = Math.round((1 / (effectiveTempo / 60.0)) * 1000000);
  const tempoAdjust = useGrooveTempo ? grooveTempo / data.tempo : 1;
  return {
    ppq,
    ticksPerQuarter,
    effectiveTempo,
    midiTempo,
    tempoAdjust
  };
}

function makeMIDI(data, mapping, analysis) {
  const config = normalizeMapping(mapping);
  const noteData = analysis || analyze(data);
  const notes = prepareExportNotes(data, config, noteData);
  const metaEventList = noteData.tempoEvents || [];
  const timing = computeMidiTiming(data, config);
  const ticksPerQuarter = timing.ticksPerQuarter;
  const midiTempo = timing.midiTempo;
  const tempoAdjust = timing.tempoAdjust;

  const grouped = new Map();
  for (let i = 0; i < notes.length; i++) {
    const note = notes[i];
    const channel = resolveMidiChannel(data, note.source, note.instrument, config);
    if (channel == null) {
      continue;
    }
    if (!grouped.has(channel)) {
      grouped.set(channel, []);
    }
    grouped.get(channel).push(note);
  }

  // Program-change mode only emits channels that actually have notes.
  // Default mode keeps the four base channel tracks plus any extra channels.
  const trackChannels = [];
  for (let channel = 1; channel <= 16; channel++) {
    if (config.insertProgramChange) {
      if (grouped.has(channel)) {
        trackChannels.push(channel);
      }
    } else if (channel <= 4 || grouped.has(channel)) {
      trackChannels.push(channel);
    }
  }

  const metaTrack = [
    0x00,
    0xff,
    0x58,
    0x04,
    0x04,
    0x02,
    0x18,
    0x08,
    0x00,
    0xff,
    0x59,
    0x02,
    0x00,
    0x00,
    0x00,
    0xff,
    0x51,
    0x03,
    ...toBytes(midiTempo, 3)
  ];
  if (metaEventList.length > 0) {
    metaTrack.push(...processTempoMetaTrack(metaEventList, tempoAdjust));
  }
  metaTrack.push(0x00, 0xff, 0x2f, 0x00);
  const metaTrackBytes = wrapTrack(metaTrack, null);

  const tracks = [];
  for (let i = 0; i < trackChannels.length; i++) {
    const channel = trackChannels[i];
    const hasNotes = grouped.has(channel);
    const program =
      config.insertProgramChange && channel !== 10 && hasNotes
        ? programNumberForChannel(config.channelPrograms, channel)
        : null;
    const programName =
      program != null && config.programNames
        ? config.programNames[program] || null
        : null;
    tracks.push(
      makeChannelTrack(
        channel,
        grouped.get(channel) || [],
        program,
        programName
      )
    );
  }

  const mThd = [
    0x4d,
    0x54,
    0x68,
    0x64,
    0x00,
    0x00,
    0x00,
    0x06,
    0x00,
    0x01,
    ...toBytes(1 + tracks.length, 2),
    ...ticksPerQuarter
  ];

  const totalLength =
    mThd.length +
    metaTrackBytes.length +
    tracks.reduce((sum, track) => sum + track.length, 0);
  const midiOutput = new Uint8Array(totalLength);
  let offset = 0;
  midiOutput.set(mThd, offset);
  offset += mThd.length;
  midiOutput.set(metaTrackBytes, offset);
  offset += metaTrackBytes.length;
  for (let i = 0; i < tracks.length; i++) {
    midiOutput.set(tracks[i], offset);
    offset += tracks[i].length;
  }
  return midiOutput;
}

const RPP_START_POSITION = 1.0;
const RPP_TEMPO_SUFFIX = '1 262148 0 1 0 "" 0 0 0 ....';

function rppHexByte(value) {
  return (value & 0x7f).toString(16).padStart(2, "0");
}

function rppNumber(value, decimals) {
  const number = Number(value);
  return (Number.isFinite(number) ? number : 0).toFixed(decimals);
}

function rppStripRpnFromMidiBlock(blockText) {
  const lines = blockText.split("\n");
  let hasRpn = false;
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(
      /^\s*[Ee]\s+\d+\s+([0-9a-fA-F]{2})\s+([0-9a-fA-F]{2})\s+([0-9a-fA-F]{2})\s*$/
    );
    if (!match) continue;
    const status = parseInt(match[1], 16);
    const data1 = parseInt(match[2], 16);
    if ((status & 0xf0) === 0xb0 && (data1 === 100 || data1 === 101)) {
      hasRpn = true;
      break;
    }
  }
  if (!hasRpn) return blockText;

  const output = [];
  let pendingDelta = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(
      /^(\s*)([Ee])\s+(\d+)\s+([0-9a-fA-F]{2})\s+([0-9a-fA-F]{2})\s+([0-9a-fA-F]{2})\s*$/
    );
    if (!match) {
      output.push(line);
      continue;
    }

    const delta = Number(match[3]);
    const status = parseInt(match[4], 16);
    const data1 = parseInt(match[5], 16);
    const remove =
      (status & 0xf0) === 0xb0 &&
      (data1 === 100 || data1 === 101 || data1 === 6 || data1 === 38);

    if (remove) {
      pendingDelta += delta;
      continue;
    }

    const nextDelta = delta + pendingDelta;
    pendingDelta = 0;
    output.push(
      match[1] + match[2] + " " + nextDelta + " " +
      match[4] + " " + match[5] + " " + match[6]
    );
  }
  return output.join("\n");
}

function rppRemovePitchBendRpn(text) {
  const lines = text.split("\n");
  const output = [];
  let i = 0;
  while (i < lines.length) {
    const match = lines[i].match(/^(\s*)<SOURCE MIDI\s*$/);
    if (!match) {
      output.push(lines[i]);
      i += 1;
      continue;
    }

    const indent = match[1];
    const start = i;
    i += 1;
    while (i < lines.length && lines[i] !== indent + ">") {
      i += 1;
    }
    if (i < lines.length) i += 1;

    const block = lines.slice(start, i).join("\n");
    output.push(...rppStripRpnFromMidiBlock(block).split("\n"));
  }
  return output.join("\n");
}

function rppDrumNoteNamesBlock(noteNames) {
  if (!noteNames || !noteNames.length) return null;
  const lines = ["    <MIDINOTENAMES"];
  for (let i = 0; i < noteNames.length; i++) {
    const entry = noteNames[i];
    if (!entry || entry.length < 2) continue;
    const note = Number(entry[0]);
    if (!Number.isInteger(note) || note < 0 || note > 127) continue;
    const name = String(entry[1]).replace(/"/g, "");
    lines.push(
      "      -1 " + note + ' "' + name + '" 0 ' + note
    );
  }
  if (lines.length === 1) return null;
  lines.push("    >");
  return lines.join("\n");
}

function rppSetMidiNoteNames(trackText, block) {
  if (!block) return trackText;
  const lines = trackText.split("\n");
  let start = -1;
  let end = -1;
  for (let i = 0; i < lines.length; i++) {
    if (start < 0 && lines[i] === "    <MIDINOTENAMES") {
      start = i;
    } else if (start >= 0 && lines[i] === "    >") {
      end = i;
      break;
    }
  }
  if (start >= 0 && end >= 0) {
    lines.splice(start, end - start + 1);
  }

  let insertAt = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^    MIDIOUT\s/.test(lines[i])) {
      insertAt = i + 1;
      break;
    }
  }
  if (insertAt < 0) {
    for (let i = 0; i < lines.length; i++) {
      if (/^    MAINSEND\s/.test(lines[i])) {
        insertAt = i;
        break;
      }
    }
  }
  if (insertAt < 0) return trackText;

  lines.splice(insertAt, 0, ...block.split("\n"));
  return lines.join("\n");
}

function rppSetTrackName(trackText, name) {
  const clean = String(name).replace(/"/g, "");
  return trackText.replace(/^(    NAME ).*$/m, function (match, prefix) {
    return prefix + '"' + clean + '"';
  });
}

function rppSetItemField(item, field, value) {
  const pattern = new RegExp("^(\\s*)" + field + " .*$", "m");
  if (!pattern.test(item)) return item;
  return item.replace(pattern, function (match, indent) {
    return indent + field + " " + value;
  });
}

function rppSetItemPpq(item, ppq) {
  return item.replace(
    /^(\s*HASDATA\s+1\s+)\d+(\s+QN\s*)$/m,
    function (match, prefix, suffix) {
      return prefix + ppq + suffix;
    }
  );
}

function rppReplaceItemEvents(item, eventLines) {
  const lines = item.split("\n");
  let poolIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*POOLEDEVTS\s/.test(lines[i])) {
      poolIndex = i;
      break;
    }
  }
  if (poolIndex < 0) return item;

  let endIndex = -1;
  for (let i = poolIndex + 1; i < lines.length; i++) {
    if (/^\s*CCINTERP\s/.test(lines[i])) {
      endIndex = i;
      break;
    }
  }
  if (endIndex < 0) return item;

  lines.splice(
    poolIndex + 1,
    endIndex - poolIndex - 1,
    ...eventLines
  );
  return lines.join("\n");
}

function rppUpdateProgramChange(item, channel, program) {
  if (channel === 10) return item;

  const lines = item.split("\n");
  const channelNibble = (channel - 1).toString(16);
  const programByte = rppHexByte(program);
  let found = false;

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(
      /^(\s*)([Ee])\s+(\d+)\s+[cC]([0-9a-fA-F])\s+[0-9a-fA-F]{2}\s+[0-9a-fA-F]{2}\s*$/
    );
    if (!match) continue;
    if (parseInt(match[4], 16) !== channel - 1) continue;
    found = true;
    lines[i] =
      match[1] + match[2] + " " + match[3] +
      " c" + channelNibble + " " + programByte + " 00";
  }

  if (!found) {
    let poolIndex = -1;
    for (let i = 0; i < lines.length; i++) {
      if (/^\s*POOLEDEVTS\s/.test(lines[i])) {
        poolIndex = i;
        break;
      }
    }
    if (poolIndex >= 0) {
      lines.splice(
        poolIndex + 1,
        0,
        "        E 0 c" + channelNibble + " " + programByte + " 00"
      );
    }
  }

  return lines.filter(function (line) { return line !== null; }).join("\n");
}

function rppNoteEventLines(notes, channel) {
  const events = buildChannelEventList(notes);
  const statusOn = (0x90 + channel - 1).toString(16);
  const statusOff = (0x80 + channel - 1).toString(16);
  const lines = [];
  let lastTime = 0;
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    const time = Math.round(event.time);
    // REAPER MIDI source events store delta ticks, like a MIDI track.
    const delta = Math.max(0, time - lastTime);
    lastTime = time;
    lines.push(
      "        E " + delta + " " +
      (event.on ? statusOn : statusOff) + " " +
      rppHexByte(event.note) + " " +
      (event.on
        ? rppHexByte(event.velocity == null ? DEFAULT_NOTE_VELOCITY : event.velocity)
        : "00")
    );
  }
  return lines;
}

function rppFindTrackBlocks(text) {
  const lines = text.split("\n");
  const blocks = [];
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (start < 0 && /^  <TRACK\s/.test(lines[i])) {
      start = i;
    } else if (start >= 0 && lines[i] === "  >") {
      const blockLines = lines.slice(start, i + 1);
      let name = "";
      for (let j = 0; j < blockLines.length; j++) {
        if (/^    NAME\s/.test(blockLines[j])) {
          name = blockLines[j].replace(/^    NAME\s+/, "").trim();
          if (name.length >= 2 && name[0] === '"' && name[name.length - 1] === '"') {
            name = name.slice(1, -1);
          }
          break;
        }
      }
      blocks.push({
        index: blocks.length,
        start: start,
        end: i,
        name: name,
        text: blockLines.join("\n")
      });
      start = -1;
    }
  }
  return blocks;
}

function rppTransformItem(trackText, transform) {
  const lines = trackText.split("\n");
  let start = -1;
  let end = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i] === "    <ITEM") {
      start = i;
      break;
    }
  }
  if (start < 0) return trackText;
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i] === "    >") {
      end = i;
      break;
    }
  }
  if (end < 0) return trackText;

  const itemText = lines.slice(start, end + 1).join("\n");
  const replacement = transform(itemText);
  if (replacement == null || replacement === "") {
    lines.splice(start, end - start + 1);
  } else {
    lines.splice(start, end - start + 1, ...replacement.split("\n"));
  }
  return lines.join("\n");
}

function rppRemoveItem(trackText) {
  return rppTransformItem(trackText, function () { return null; });
}

function rppTempoLineSuffix(line) {
  const match = line.match(/^    PT\s+\S+\s+\S+\s+(.*)$/);
  return match ? match[1] : RPP_TEMPO_SUFFIX;
}

function rppTempoLineTime(line) {
  const match = line.match(/^    PT\s+(\S+)/);
  return match ? Number(match[1]) : NaN;
}

function rppReplaceTempoEnvelope(text, markers) {
  const lines = text.split("\n");
  let start = -1;
  let end = -1;
  for (let i = 0; i < lines.length; i++) {
    if (start < 0 && /^  <TEMPOENVEX(?:\s|$)/.test(lines[i])) {
      start = i;
    } else if (start >= 0 && lines[i] === "  >") {
      end = i;
      break;
    }
  }
  if (start < 0 || end < 0) return text;

  const inner = lines.slice(start + 1, end);
  let suffix = RPP_TEMPO_SUFFIX;
  for (let i = 0; i < inner.length; i++) {
    if (/^    PT\s/.test(inner[i]) && rppTempoLineTime(inner[i]) >= RPP_START_POSITION) {
      suffix = rppTempoLineSuffix(inner[i]);
      break;
    }
  }

  const kept = [];
  for (let i = 0; i < inner.length; i++) {
    const line = inner[i];
    if (/^    PT\s/.test(line)) {
      const time = rppTempoLineTime(line);
      if (Number.isFinite(time) && time < RPP_START_POSITION) {
        kept.push(line);
      }
    } else {
      kept.push(line);
    }
  }

  const newPoints = markers.map(function (marker) {
    return "    PT " + rppNumber(marker.time, 12) + " " +
      rppNumber(marker.bpm, 10) + " " + suffix;
  });

  const output = lines.slice(0, start + 1)
    .concat(kept)
    .concat(newPoints)
    .concat(lines.slice(end));
  return output.join("\n");
}

function rppBuildTempoData(noteData, timing) {
  const eventMap = new Map();
  const sourceEvents = noteData.tempoEvents || [];
  for (let i = 0; i < sourceEvents.length; i++) {
    const event = sourceEvents[i];
    if (!event || event.type !== "Tempo") continue;
    const tick = Math.round(Number(event.time));
    const bpm = Number(event.val) * timing.tempoAdjust;
    if (!Number.isFinite(tick) || tick < 0) continue;
    if (!Number.isFinite(bpm) || bpm <= 0) continue;
    eventMap.set(tick, bpm);
  }

  let initialBpm = timing.effectiveTempo;
  if (eventMap.has(0)) {
    initialBpm = eventMap.get(0);
    eventMap.delete(0);
  }

  const changes = [];
  eventMap.forEach(function (bpm, tick) {
    changes.push([tick, bpm]);
  });
  changes.sort(function (a, b) { return a[0] - b[0]; });

  const markers = [{ time: RPP_START_POSITION, bpm: initialBpm }];
  let currentTick = 0;
  let currentTime = 0;
  let currentBpm = initialBpm;
  for (let i = 0; i < changes.length; i++) {
    const tick = changes[i][0];
    const bpm = changes[i][1];
    currentTime +=
      ((tick - currentTick) * 60) / (timing.ppq * currentBpm);
    currentTick = tick;
    currentBpm = bpm;
    markers.push({
      time: RPP_START_POSITION + currentTime,
      bpm: bpm
    });
  }

  return {
    markers: markers,
    initialBpm: initialBpm,
    changes: changes
  };
}

function rppSecondsAtTick(tick, timing, tempoData) {
  if (tick <= 0) return 0;
  let currentTick = 0;
  let currentTime = 0;
  let currentBpm = tempoData.initialBpm;
  for (let i = 0; i < tempoData.changes.length; i++) {
    const eventTick = tempoData.changes[i][0];
    const eventBpm = tempoData.changes[i][1];
    if (eventTick >= tick) break;
    currentTime +=
      ((eventTick - currentTick) * 60) / (timing.ppq * currentBpm);
    currentTick = eventTick;
    currentBpm = eventBpm;
  }
  return currentTime +
    ((tick - currentTick) * 60) / (timing.ppq * currentBpm);
}

function makeRPP(data, mapping, analysis, template) {
  if (typeof template !== "string" || !template.trim()) {
    throw new Error("REAPER template is not available.");
  }

  const templateText = template.replace(/\r\n?/g, "\n");
  const config = normalizeMapping(mapping);
  const noteData = analysis || analyze(data);
  const timing = computeMidiTiming(data, config);
  const notes = prepareExportNotes(data, config, noteData);
  const grouped = new Map();

  for (let i = 0; i < notes.length; i++) {
    const note = notes[i];
    const channel = resolveMidiChannel(
      data,
      note.source,
      note.instrument,
      config
    );
    if (channel == null) continue;
    if (!grouped.has(channel)) {
      grouped.set(channel, []);
    }
    grouped.get(channel).push(note);
  }

  let maxEndTick = 0;
  grouped.forEach(function (channelNotes) {
    for (let i = 0; i < channelNotes.length; i++) {
      if (channelNotes[i].end > maxEndTick) {
        maxEndTick = channelNotes[i].end;
      }
    }
  });

  const tempoData = rppBuildTempoData(noteData, timing);
  const itemLength = Math.max(
    0.5,
    rppSecondsAtTick(maxEndTick, timing, tempoData) + 0.5
  );

  let output = rppReplaceTempoEnvelope(templateText, tempoData.markers);
  const blocks = rppFindTrackBlocks(output);
  const replacements = new Map();

  for (let i = 0; i < blocks.length - 1; i++) {
    const block = blocks[i];
    const match = block.name.match(/^Ch\.([1-9]|1[0-6])$/);
    if (!match) continue;
    const channel = Number(match[1]);
    const child = blocks[i + 1];
    const program = programNumberForChannel(
      config.channelPrograms,
      channel
    );
    let folderText = block.text;
    const programName =
      config.updateRppPrograms && channel !== 10 && config.programNames
        ? config.programNames[program]
        : null;
    let childText = programName
      ? rppSetTrackName(child.text, programName)
      : child.text;

    if (channel === 10) {
      const drumNames = rppDrumNoteNamesBlock(config.drumNoteNames);
      if (drumNames) {
        folderText = rppSetMidiNoteNames(folderText, drumNames);
        childText = rppSetMidiNoteNames(childText, drumNames);
      }
    }

    if (config.updateRppPrograms && channel !== 10) {
      replacements.set(
        block.index,
        rppTransformItem(folderText, function (item) {
          return rppUpdateProgramChange(item, channel, program);
        })
      );
    } else if (folderText !== block.text) {
      replacements.set(block.index, folderText);
    }

    const channelNotes = grouped.get(channel) || [];
    if (channelNotes.length) {
      replacements.set(
        child.index,
        rppTransformItem(childText, function (item) {
          let next = rppReplaceItemEvents(
            item,
            rppNoteEventLines(channelNotes, channel)
          );
          next = rppSetItemPpq(next, timing.ppq);
          next = rppSetItemField(
            next,
            "POSITION",
            rppNumber(RPP_START_POSITION, 12)
          );
          next = rppSetItemField(
            next,
            "LENGTH",
            rppNumber(itemLength, 12)
          );
          next = rppSetItemField(next, "SOFFS", "0 0");
          return next;
        })
      );
    } else {
      replacements.set(child.index, rppRemoveItem(childText));
    }
  }

  const lines = output.split("\n");
  const blockStarts = new Map();
  for (let i = 0; i < blocks.length; i++) {
    blockStarts.set(blocks[i].start, blocks[i]);
  }

  const rebuilt = [];
  for (let i = 0; i < lines.length; i++) {
    const block = blockStarts.get(i);
    if (!block) {
      rebuilt.push(lines[i]);
      continue;
    }
    const replacement = replacements.has(block.index)
      ? replacements.get(block.index)
      : block.text;
    if (replacement) {
      rebuilt.push(...replacement.split("\n"));
    }
    i = block.end;
  }

  return rppRemovePitchBendRpn(rebuilt.join("\n"))
    .replace(/^  CURSOR .*$/m, "  CURSOR 0");
}

function getVersionEffects(data) {
  let output = ["-", "A"];
  if (data.version > 7) {
    output.push("B");
  }
  return output.concat([
    "C",
    "D",
    "E",
    "F",
    "G",
    "H",
    "K",
    "L",
    "M",
    "O",
    "P",
    "R",
    "S",
    "T",
    "V",
    "W",
    "Z"
  ]);
}
// At the end:
window.lsdsng = {
  unpack,
  makeHTML,
  makeMIDI,
  makeRPP,
  analyze,
  expandNotes,
  kitSampleInfo
};
