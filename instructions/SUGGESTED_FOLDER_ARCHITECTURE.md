src/
│
├── app/
│   ├── App.tsx
│   └── main.tsx
│
├── components/
│   ├── Toolbar/
│   │   ├── Toolbar.tsx
│   │   └── NoteButton.tsx
│   │
│   ├── ScoreCanvas/
│   │   ├── ScoreCanvas.tsx
│   │   └── MeasureView.tsx
│   │
│   └── VexRenderer/
│       ├── VexRenderer.ts
│       └── renderScore.ts
│
├── state/
│   ├── scoreModel.ts
│   ├── useScoreStore.ts (useReducer)
│   └── cursorModel.ts
│
├── music/
│   ├── noteUtils.ts
│   ├── durationUtils.ts
│   └── measureUtils.ts
│
├── types/
│   └── musicTypes.ts
│
├── constants/
│   ├── durations.ts
│   └── defaults.ts
│
└── utils/
    ├── validation.ts
    └── math.ts