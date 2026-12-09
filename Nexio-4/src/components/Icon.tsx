import {
  Award, BookOpen, Bot, Box, Briefcase, Building2, Cable, Camera, Cast, ClipboardList, Cpu, Eye, FlaskConical,
  Frame, GraduationCap, HardDrive, Headset, HeartHandshake, Hospital, Images, Keyboard, Landmark, Laptop, Layers,
  Lightbulb, ListChecks, Mic, Monitor, Network, Package, PcCase, PenLine, Plug, Pointer, Presentation, RefreshCcw,
  Rocket, Ruler, School, Search, Server, Settings2, ShieldCheck, Signpost, Smartphone, Sparkles, Speaker, Tablet,
  Target, TrendingUp, Truck, Tv, Users, Wifi, Wrench, type LucideIcon,
} from "lucide-react";
import type { IconKey } from "@/data/content";

/** One consistent icon system (Lucide) for the whole site. */
const map: Record<IconKey, LucideIcon> = {
  cpu: Cpu, network: Network, truck: Truck, wrench: Wrench, flask: FlaskConical, touch: Pointer, pen: PenLine,
  image: Images, users: Users, plug: Plug, cast: Cast, book: BookOpen, monitor: Monitor, led: Tv, signage: Signpost,
  server: Server, speaker: Speaker, mount: Frame, cable: Cable, laptop: Laptop, graduation: GraduationCap,
  school: School, building: Building2, presentation: Presentation, support: Headset, sparkles: Sparkles,
  shield: ShieldCheck, award: Award, heart: HeartHandshake, trending: TrendingUp, pc: PcCase, tablet: Tablet,
  keyboard: Keyboard, landmark: Landmark, briefcase: Briefcase, hospital: Hospital, quiz: ListChecks,
  clipboard: ClipboardList, lightbulb: Lightbulb, settings: Settings2, package: Package, wifi: Wifi, camera: Camera,
  mic: Mic, layers: Layers, bot: Bot, search: Search, ruler: Ruler, eye: Eye, box: Box, harddrive: HardDrive,
  target: Target, refresh: RefreshCcw, rocket: Rocket, phone: Smartphone,
};

export function Icon({ name, size = 22, strokeWidth = 1.7, className }: { name: IconKey; size?: number; strokeWidth?: number; className?: string }) {
  const Cmp = map[name];
  return <Cmp size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" focusable="false" />;
}
