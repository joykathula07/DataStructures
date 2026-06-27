import {
  Boxes, Layers, ListOrdered, Workflow, GitBranch, Hash, Search, ArrowDownUp,
  Activity, ListChecks, BarChart3, Repeat2, CircleDot, ArrowLeftRight, TreePine,
} from "lucide-react";

export const TOPICS = [
  { route: "/array", label: "Array", icon: Boxes, group: "Linear" },
  { route: "/linked-list", label: "Linked List", icon: Workflow, group: "Linear" },
  { route: "/stack", label: "Stack", icon: Layers, group: "Linear" },
  { route: "/queue", label: "Queue", icon: ListOrdered, group: "Linear" },
  { route: "/circular-queue", label: "Circular Queue", icon: CircleDot, group: "Linear" },
  { route: "/deque", label: "Deque", icon: ArrowLeftRight, group: "Linear" },
  { route: "/bst", label: "Binary Search Tree", icon: TreePine, group: "Trees" },
  { route: "/heap", label: "Heap", icon: Activity, group: "Trees" },
  { route: "/graph", label: "Graph", icon: GitBranch, group: "Graph" },
  { route: "/hash-table", label: "Hash Table", icon: Hash, group: "Hashing" },
  { route: "/searching", label: "Searching", icon: Search, group: "Algorithms" },
  { route: "/sorting", label: "Sorting", icon: ArrowDownUp, group: "Algorithms" },
  { route: "/complexity", label: "Complexity", icon: BarChart3, group: "Reference" },
  { route: "/quiz", label: "Quiz", icon: ListChecks, group: "Practice" },
] as const;

export const TOPIC_GROUPS = Array.from(new Set(TOPICS.map((t) => t.group)));
export const _unused = Repeat2;
