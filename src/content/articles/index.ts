// Every article on /guides. A new one: add a file next to this one and list it here (docs/REDAKTION.md).
import type { Article } from "@/lib/articles";
import { digitakt } from "./digitakt";
import { fm1Beginners } from "./fm-1-beginners";
import { games } from "./games";
import { makerCharlesVestal } from "./maker-charles-vestal";
import { makerGenkigenki } from "./maker-genkigenki";
import { pick20261207 } from "./pick-2026-12-07";
import { selfPlaying } from "./self-playing";

export const articles: Article[] = [pick20261207, fm1Beginners, digitakt, selfPlaying, games, makerCharlesVestal, makerGenkigenki];
