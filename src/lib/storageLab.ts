import { diskAngle } from './diskGeometry';
import type { storageDevices } from '../data/syllabus';

export type StorageDevice = (typeof storageDevices)[number]['id'];
export type Operation = 'write' | 'read';
export type Phase =
  | 'ready'
  | 'seek'
  | 'align'
  | 'transfer'
  | 'off'
  | 'on'
  | 'done';

export interface StorageFrame {
  operation: Operation;
  phase: Phase;
  progress: number;
  transfer: number;
  bits: string;
  input: string;
  track: number;
  sector: number;
  fromTrack: number;
  fromAngle: number;
  selectTarget: (track: number, sector: number) => void;
  canSelect: boolean;
  powered: boolean;
  cell: number;
  selectCell: (index: number) => void;
  marks: boolean[];
}

export const INPUT = '1010';
const EMPTY = '––––';

export interface Stage {
  operation: Operation;
  phase: Phase;
  duration: number;
  title: string;
  caption: string;
}

function stagesFor(device: StorageDevice, operation: Operation, seek: boolean) {
  const writing = operation === 'write';
  const steps: Stage[] = [];
  function add(phase: Phase, duration: number, title: string, caption: string) {
    steps.push({ operation, phase, duration, title, caption });
  }
  if (device === 'hdd') {
    if (seek)
      add(
        'seek',
        1800,
        'Find the track',
        'The arm pivots to move the read/write head across the spinning platter.',
      );
    add(
      'align',
      2000,
      'Align the sector',
      'The head stays on the track as the target sector rotates underneath it.',
    );
    if (writing)
      add(
        'transfer',
        3400,
        'Magnetise the surface',
        'An electromagnet changes the magnetic direction of tiny regions to store the bits.',
      );
    else
      add(
        'transfer',
        3400,
        'Sense the pattern',
        'The read head detects the magnetic pattern as the sector passes underneath.',
      );
  } else if (device === 'ssd') {
    if (writing) {
      add(
        'seek',
        1600,
        'Apply voltage',
        'The drive applies a programming voltage to the control gates of the selected cells.',
      );
      add(
        'transfer',
        4200,
        'Trap electrons',
        'Electrons pass through the thin insulation into the floating gates of cells 2 and 4.',
      );
      add(
        'off',
        2200,
        'Power off',
        'The insulating layer keeps the electrons trapped even without power.',
      );
      add(
        'on',
        1400,
        'Power on',
        'Power returns with the same charge still stored in each floating gate.',
      );
    } else {
      add(
        'seek',
        1500,
        'Apply a read voltage',
        'A small voltage lets the drive check which cells conduct.',
      );
      add(
        'transfer',
        3500,
        'Detect the charge',
        'In this model, a conducting cell reads as 1 and a charged cell reads as 0.',
      );
    }
  } else {
    add(
      'seek',
      1800,
      'Find the spiral',
      'The disc spins as the laser head moves into position on the spiral track.',
    );
    if (writing)
      add(
        'transfer',
        5200,
        'Write the pattern',
        'The laser forms a pattern of pits and lands along the spiral to represent the data.',
      );
    else
      add(
        'transfer',
        5200,
        'Detect reflected light',
        'A sensor detects changes in reflected laser light as the pits and lands pass the beam.',
      );
  }
  return steps;
}

// The surface starts on a land. Changes in the optical profile carry the
// example bits, so the same height can occur in different bit positions.
function encode(device: StorageDevice) {
  let pit = false;
  return Array.from(INPUT, (bit) => {
    if (device === 'optical') {
      if (bit === '1') pit = !pit;
      return pit;
    }
    return device === 'ssd' ? bit === '0' : bit === '1';
  });
}

function decode(device: StorageDevice, media: boolean[]) {
  return media
    .map((state, i) => {
      if (device === 'optical')
        return Number(state !== (media[i - 1] ?? false));
      return Number(device === 'ssd' ? !state : state);
    })
    .join('');
}

interface Position {
  track: number;
  sector: number;
  fromTrack: number;
  fromAngle: number;
}

export interface Session extends Position {
  device: StorageDevice;
  cell: number;
  media: Record<string, boolean[]>;
  steps: Stage[];
  index: number;
  progress: number;
  stopAt: number;
  running: boolean;
}

const address = (s: Session) =>
  s.device === 'hdd' ? `${s.track}/${s.sector}` : s.device;

export function newSession(
  device: StorageDevice,
  position: Position = {
    track: 3,
    sector: 6,
    fromTrack: 1,
    fromAngle: 0,
  },
): Session {
  return {
    ...position,
    device,
    cell: 1,
    media: {},
    steps: [
      ...stagesFor(device, 'write', position.fromTrack !== position.track),
      ...stagesFor(device, 'read', false),
    ],
    index: -1,
    progress: 0,
    stopAt: -1,
    running: false,
  };
}

export function describe(s: Session) {
  const stage = s.steps[s.index];
  const operation = stage?.operation ?? 'write';
  const phase = stage?.phase ?? 'ready';
  const stored = s.media[address(s)];
  const powered = phase !== 'off';
  const complete = s.progress === 1;
  const done = phase === 'transfer' && complete;
  const free =
    !s.running &&
    (phase === 'ready' ||
      done ||
      (complete && (phase === 'on' || phase === 'off')));
  const transfer =
    phase === 'transfer'
      ? s.progress
      : phase === 'off' || phase === 'on'
        ? 1
        : 0;
  const marks = operation === 'write' ? encode(s.device) : stored;
  const count = Math.floor(transfer * INPUT.length);
  const bits = stored
    ? decode(s.device, stored)
    : s.device === 'ssd'
      ? '1111'
      : EMPTY;
  const visibleBits =
    operation === 'write' && phase === 'transfer' && s.device !== 'ssd'
      ? decode(s.device, marks).slice(0, count) + bits.slice(count)
      : bits;
  const output =
    operation === 'read'
      ? bits.slice(0, count).padEnd(INPUT.length, '–')
      : EMPTY;
  return {
    stage,
    operation,
    phase: done ? ('done' as const) : phase,
    powered,
    transfer,
    marks,
    bits: visibleBits,
    output,
    free,
    written: Boolean(stored),
    finished: done && operation === 'read',
    paused: !s.running && s.index >= 0 && !complete,
  };
}

function positionAfter(s: Session) {
  const { track, sector, fromTrack, fromAngle } = s;
  if (s.index < 0 || s.device !== 'hdd')
    return { track, sector, fromTrack, fromAngle };
  return {
    track,
    sector,
    fromTrack: track,
    fromAngle: diskAngle({ ...s, phase: 'done', transfer: 1 }) % 360,
  };
}

export function chooseTarget(
  s: Session,
  track: number,
  sector: number,
): Session {
  if (!describe(s).free || (s.track === track && s.sector === sector)) return s;
  return {
    ...newSession(s.device, { ...positionAfter(s), track, sector }),
    media: s.media,
  };
}

export function play(s: Session, mode: 'step' | 'all' | 'resume'): Session {
  if (mode === 'resume') return { ...s, running: true };
  const advance = s.index === -1 || s.progress === 1;
  const index = s.index + Number(advance);
  if (index >= s.steps.length) return s;
  const handover =
    advance &&
    s.steps[s.index]?.operation === 'write' &&
    s.steps[index].operation === 'read';
  return {
    ...s,
    ...(handover ? positionAfter(s) : {}),
    running: true,
    index,
    progress: advance ? 0 : s.progress,
    stopAt: mode === 'step' ? index : s.steps.length - 1,
  };
}

export function operate(s: Session, operation: Operation | 'replay'): Session {
  const replay = operation === 'replay';
  const base = newSession(
    s.device,
    replay
      ? {
          track: s.track,
          sector: s.sector,
          fromAngle: 0,
          fromTrack: s.track === 1 ? 5 : 1,
        }
      : positionAfter(s),
  );
  const media = { ...s.media };
  if (operation !== 'read') delete media[address(s)];
  const steps =
    operation === 'read'
      ? stagesFor(s.device, 'read', base.fromTrack !== base.track)
      : base.steps;
  return {
    ...base,
    steps,
    media,
    cell: s.cell,
    running: true,
    index: 0,
    stopAt: replay
      ? steps.length - 1
      : steps.findIndex((step) => step.phase === 'transfer'),
  };
}

export function switchPower(s: Session): Session {
  const { free, written, powered } = describe(s);
  if (s.device !== 'ssd' || !free || !written) return s;
  const base = newSession(s.device);
  const index = base.steps.findIndex(
    (step) => step.phase === (powered ? 'off' : 'on'),
  );
  return {
    ...base,
    cell: s.cell,
    media: s.media,
    index,
    stopAt: index,
    progress: 1,
  };
}

export function tick(s: Session, elapsed: number): Session {
  if (!s.running) return s;
  const step = s.steps[s.index];
  const progress = Math.min(1, s.progress + elapsed / step.duration);
  if (progress < 1) return { ...s, progress };
  const write = step.operation === 'write' && step.phase === 'transfer';
  const completed = {
    ...s,
    progress,
    running: s.index < s.stopAt,
    media: write ? { ...s.media, [address(s)]: encode(s.device) } : s.media,
  };
  if (!completed.running) return completed;
  return { ...play(completed, 'all'), stopAt: s.stopAt };
}
