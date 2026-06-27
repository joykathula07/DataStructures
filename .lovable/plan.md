# DSA Visualizer — Build Plan

A production-grade interactive DSA learning platform with real algorithm logic, animated visualizations, quizzes, complexity tables, and persistent operation history.

## Scope

This is large (~20 routes, ~30 algorithms). I'll build it in one pass with focused, reusable components rather than mockups. Every button executes real logic on real state.

## Tech & Architecture

- **Stack**: TanStack Start (already scaffolded) + React 19 + TypeScript + Tailwind v4 + Framer Motion + shadcn/ui
- **State**: Per-visualizer local React state + `localStorage` for history/progress/theme
- **Animations**: Framer Motion `<AnimatePresence>` + `layout` for shifting elements; SVG for trees/graphs
- **Design system**: Dark-default, indigo+emerald accents, glassmorphism cards, mono font for data, defined in `src/styles.css` via semantic tokens (no purple)

## Routes (file-based under `src/routes/`)

```
/                  landing page (hero, features, DS cards, footer)
/array             /linked-list   /stack          /queue
/circular-queue    /deque         /bst            /heap
/graph             /hash-table    /sorting        /searching
/complexity        /quiz
```

Shared layout via `__root.tsx`: sticky navbar (logo, global search, theme toggle), responsive sidebar of visualizers, operation history slide-over.

## Shared Components

- `VisualizerShell` — page chrome (title, description, controls panel, viz canvas, explanation panel, complexity badges)
- `OperationPanel` — inputs + operation buttons, validates input, dispatches to algorithm
- `ExplanationPanel` — shows last operation: Before / Process / After / Time / Space
- `HistoryDrawer` — global, persisted to localStorage, export as JSON, clear
- `GlobalSearch` — fuzzy match across keywords (push→/stack, bfs→/graph etc.), navigates and pre-selects op
- `ComplexityBadge`, `Toast` (sonner) for friendly validation errors

## Algorithms (all real)

- **Array**: insert begin/end/at, delete begin/end/at, update, linear search, traverse, bubble sort, reverse, clear
- **Linked List**: Singly + Doubly + Circular — insert/delete (begin/end/pos), search, reverse, traverse, count
- **Stack**: push, pop, peek, size, isEmpty, clear (with overflow at cap=10)
- **Queue / Circular Queue / Deque**: enqueue/dequeue + front/rear with circular index math
- **BST**: insert, delete (3 cases), search, min, max, height, count, in/pre/post/level order; SVG layout via recursive x/y assignment
- **Heap**: min/max insert with sift-up, deleteRoot with sift-down, buildHeap, animated swaps
- **Graph**: adjacency list, add/remove vertex/edge, BFS, DFS with step-by-step coloring; draggable SVG nodes
- **Hash Table**: hash = sum(charCodes) % bucketCount, chaining for collisions
- **Searching**: linear + binary with step highlighting
- **Sorting**: bubble, selection, insertion, merge, quick, heap — generator-based steps with play/pause/speed/reset

## Quizzes

8 topics, 5 MCQs each, score + per-question feedback, results saved to localStorage.

## Complexity Page

Table comparing best/avg/worst time + space for all DS operations.

## Implementation Order

1. Design system (`src/styles.css`) + theme toggle + root layout (nav, sidebar, history drawer, global search)
2. Landing page
3. Shared visualizer primitives + history store
4. Array, Stack, Queue, Circular Queue, Deque (linear DS — share patterns)
5. Linked List (3 variants in tabs)
6. BST, Heap (tree SVG layout helper)
7. Graph, Hash Table
8. Sorting, Searching (algorithm step generators)
9. Complexity, Quiz
10. 404 / not-found polish, sitemap, robots

## Out of scope (calling out explicitly)

- No backend / accounts — progress is localStorage only
- Quiz bank: ~5 questions per topic (not hundreds) — extendable structure
- Graph layout: force-directed light version + manual drag, not full d3-force
- AVL/Red-Black trees not included (BST + Heap cover the brief)

Approve and I'll build it.