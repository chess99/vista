import type { Point, XZ } from './math'
export type {TimeOfDay} from '../../../../shared/records'
export type Waypoint={
  title:string
  pos:XZ
  look:Point
  portrait?:Point
  portraitPos?:XZ
  note:string
}
export type Destination={
  id:string
  name:string
  district:string
  area:string
  theme:'湖泊'|'古镇'|'山野'|'人文'
  coord:XZ
  /** Bearing of local -Z in degrees clockwise from true north. */
  bearing:number
  elevation:number
  summary:string
  taste:[string,string]
  spots:Waypoint[]
  assets?:string[]
  mist?:number
  /** Density of shaft lighting from sunlight filtered by the actual canopy. */
  canopy?:number
}
export type Surface=(x:number,z:number)=>number
export interface CameraPose {x:number;y:number;z:number;yaw:number;pitch:number;air:boolean}
