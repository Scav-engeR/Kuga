export enum AppTab {
  UPLOAD = 'UPLOAD',
  LOGS = 'LOGS',
  SRT = 'SRT'
}

export enum OperationMode {
  TRANSLATE = 'translate',
  TRANSCRIBE = 'transcribe'
}

export interface ConfigState {
  mode: OperationMode;
  engine: string;
  modelSize: string;
  repoId: string;
  useInt8: boolean;
  beamWidth: number;
  speakers: number | '';
  format: string;
  diarization: boolean;
  contextDesc: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
}

export enum ProcessStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface HistoryItem {
  id: string;
  date: string;
  preview: string;
  fullText: string;
}