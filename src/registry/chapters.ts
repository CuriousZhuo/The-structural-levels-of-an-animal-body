import type { ChapterDef } from "./types";
import Coldopen from "../chapters/01-cold-open/Coldopen";
import { narrations as coldopenNarrations } from "../chapters/01-cold-open/narrations";
import FourTissues from "../chapters/02-four-tissues/FourTissues";
import { narrations as fourTissuesNarrations } from "../chapters/02-four-tissues/narrations";
import TissuesToOrgans from "../chapters/03-tissues-to-organs/TissuesToOrgans";
import { narrations as tissuesToOrgansNarrations } from "../chapters/03-tissues-to-organs/narrations";
import OrgansToSystems from "../chapters/04-organs-to-systems/OrgansToSystems";
import { narrations as organsToSystemsNarrations } from "../chapters/04-organs-to-systems/narrations";
import SkinQuiz from "../chapters/05-skin-quiz/SkinQuiz";
import { narrations as skinQuizNarrations } from "../chapters/05-skin-quiz/narrations";

export const CHAPTERS: ChapterDef[] = [
  {
    id: "cold-open",
    title: "从一个细胞到万亿细胞：细胞分化",
    narrations: coldopenNarrations,
    Component: Coldopen,
  },
  {
    id: "four-tissues",
    title: "人体四种基本组织",
    narrations: fourTissuesNarrations,
    Component: FourTissues,
  },
  {
    id: "tissues-to-organs",
    title: "组织组装成器官",
    narrations: tissuesToOrgansNarrations,
    Component: TissuesToOrgans,
  },
  {
    id: "organs-to-systems",
    title: "器官构成系统与人体",
    narrations: organsToSystemsNarrations,
    Component: OrgansToSystems,
  },
  {
    id: "skin-quiz",
    title: "皮肤里的学问 + 总结",
    narrations: skinQuizNarrations,
    Component: SkinQuiz,
  },
];
