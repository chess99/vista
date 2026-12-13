import {
  Ship, FerrisWheel, LogOut, createElement, AudioLines, VolumeX, Camera, Maximize, Minimize, CircleHelp, Sun, Sunset, MoonStar, Map, BookOpen,
  Info, Footprints, Bird, MapPin, MapPinned, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, X, Play, Pause, Route,
  ScanLine, Focus, Bookmark, Search, Trees, Mountain, Shell, Waves, Download, Images, MousePointer2, Mouse, Keyboard,
  Navigation2, CircleDot, Check, List, Landmark, Utensils, Move, Heart, Eye, AlignJustify, Redo2, Plus, Minus, Target,
  Locate, Grid2x2, View, Compass, ImageDown, Headset, Glasses, Volume2, SunMedium, Sparkles, Music, Sparkle, Square,
  type IconNode
} from 'lucide'
const icons={Ship,FerrisWheel,LogOut,AudioLines,VolumeX,Camera,Maximize,Minimize,CircleHelp,Sun,Sunset,MoonStar,Map,BookOpen,
  Info,Footprints,Bird,MapPin,MapPinned,ChevronDown,ChevronUp,ChevronLeft,ChevronRight,X,Play,Pause,Route,ScanLine,
  Focus,Bookmark,Search,Trees,Mountain,Shell,Waves,Download,Images,MousePointer2,Mouse,Keyboard,Navigation2,CircleDot,
  Check,List,Landmark,Utensils,Move,Heart,Eye,AlignJustify,Redo2,Plus,Minus,Target,Locate,Grid2x2,View,Compass,ImageDown,
  Headset,Glasses,Volume2,SunMedium,Sparkles,Music,Sparkle,Square}
export type Icon=keyof typeof icons
export function icon(name:Icon|IconNode,size=21,stroke=1.7){
  return createElement(typeof name==='string'?icons[name]:name,{width:size,height:size,'stroke-width':stroke,'aria-hidden':'true'}).outerHTML
}
export function btn(act:string,name:Icon,text:string,cls='round',size=21){
  return `<button class="${cls}" data-action="${act}" aria-label="${text}" title="${text}">${icon(name,size)}</button>`
}
export const brand=`<div class="brand" aria-label="漫游玉溪，云南">
<svg viewBox="0 0 65 45" width="55" height="39" fill="none" aria-hidden="true">
 <circle cx="43" cy="10" r="7" fill="#ffd18b"/>
 <g stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
 <path d="M3 30Q11 26 18 16L24 8L38 27M18 24L29 16M33 22L39 17Q49 27 62 29M43 25L49 21L57 27"/>
 <path d="M5 35Q15 30 30 35T59 34M16 41Q23 38 31 41T47 41" stroke-width="2.4"/>
 </g></svg><span>漫游玉溪</span><em>云南</em></div>`
export const $=<T extends HTMLElement=HTMLElement>(sel:string,parent:ParentNode=document)=>parent.querySelector<T>(sel)!
