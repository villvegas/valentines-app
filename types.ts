
export enum AppStage {
  LANDING = 'LANDING',
  CAMERA = 'CAMERA',
  PREVIEW = 'PREVIEW',
  ENHANCING = 'ENHANCING',
  SUCCESS = 'SUCCESS'
}

export interface CapturedPhoto {
  original: string;
  enhanced?: string;
  timestamp: number;
}
