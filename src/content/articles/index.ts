// Every article on /guides. A new one: add a file next to this one and list it here (docs/REDAKTION.md).
import type { Article } from "@/lib/articles";
import { digitakt } from "./digitakt";
import { fm1Beginners } from "./fm-1-beginners";
import { fm1Dock } from "./fm-1-dock";
import { fm1Rescue } from "./fm-1-rescue";
import { fm1Update } from "./fm-1-update";
import { games } from "./games";
import { makerCharlesVestal } from "./maker-charles-vestal";
import { makerGenkigenki } from "./maker-genkigenki";
import { pick20261207 } from "./pick-2026-12-07";
import { pick20261210Shrub } from "./pick-2026-12-10-shrub";
import { reportFm1Story } from "./report-fm-1-story";
import { reportMpcSample } from "./report-mpc-sample";
import { reportVibeCoding } from "./report-vibe-coding";
import { selfPlaying } from "./self-playing";

export const articles: Article[] = [fm1Rescue, fm1Update, fm1Dock, pick20261210Shrub, pick20261207, reportMpcSample, reportVibeCoding, reportFm1Story, fm1Beginners, digitakt, selfPlaying, games, makerCharlesVestal, makerGenkigenki];
