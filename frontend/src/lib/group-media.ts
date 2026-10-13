import meet from "@/assets/groups-meet.jpg";
import build from "@/assets/groups-build.jpg";
import overland from "@/assets/groups-overland.jpg";
import classics from "@/assets/groups-classics.jpg";

export const groupMedia = { meet, build, overland, classics };
export function groupPhoto(tags: string, seed: number) {
  if (/offroad|4x4|landcruiser|hilux|camp|tent|river|mud|road|mountain|kilimanjaro|convoy/.test(tags)) return overland;
  if (/classic|vintage|peugeot/.test(tags)) return classics;
  if (/engine|swap|garage|subaru|impreza|interior/.test(tags)) return build;
  return seed % 3 === 0 ? classics : meet;
}
