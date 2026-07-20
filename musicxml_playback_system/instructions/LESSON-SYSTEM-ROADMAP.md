# lesson-system-roadmap.md

# ToneLab — Lesson System Development Roadmap

## Purpose

This document defines the next development phases for the ToneLab lesson system after the initial MVP scaffold.

The goal is to gradually transform the current static JSON-driven lesson prototype into a polished, scalable, music-focused educational platform architecture.

The roadmap prioritizes:

- educational UX
- readability
- music-centered workflows
- scalability
- future React migration
- future CMS integration
- future MusicXML support

This roadmap intentionally avoids premature backend complexity and focuses first on strengthening the lesson experience itself.

---

# Current State Summary

The current MVP already includes:

- block-based lesson architecture
- JSON-driven lesson rendering
- modular renderer system
- responsive layout
- sidebar lesson navigation
- dark mode
- local asset support
- multimedia blocks
- multi-lesson support

This is already a strong foundation.

The next phases should focus on:
- UX polish
- media interaction quality
- educational reading flow
- future-proof content architecture

---

# PHASE 4 — UX & Educational Experience Polish

## Goal

Improve the overall educational experience and visual polish of the lesson system.

This phase focuses heavily on:
- readability
- spacing
- visual rhythm
- media usability
- navigation comfort

---

# Phase 4 Tasks

---

## 4.1 Sticky Reading Progress Bar

### Goal

Show lesson progress based on scroll position.

### Features

- thin top progress bar
- updates while scrolling
- smooth animation
- reflects reading progress

### Benefits

- improves orientation
- increases completion motivation
- creates modern learning feel

---

## 4.2 Typography Polish System

### Goal

Improve long-form reading experience.

### Improvements

- prose styling
- optimized line-height
- better paragraph spacing
- improved heading hierarchy
- quote styling
- list spacing
- notation caption styling

### Recommended Typography

```
css
line-height: 1.7;
font-size: 18px;
max-width: 780px;
```

## 4.3 Global Spacing System

Goal

Create consistent visual rhythm.

Add CSS Variables

```
:root {
  --content-max-width:
  --block-spacing:
  --section-spacing:
  --radius-md:
  --radius-lg:
}
```
Benefits
- consistent layout
- easier future redesigns
- scalable design system

## 4.4 Sticky Audio Player

Goal

Allow audio playback while scrolling.

Features
- sticky bottom mini-player
- current track title
- play/pause
- progress indicator

Importance

This is one of the most important music-focused UX improvements.


## 4.5 Image Zoom / Lightbox

Goal

Improve notation and diagram readability.

Features
click-to-zoom
overlay modal
keyboard close support
mobile pinch support (future)
Important Use Cases
notation examples
harmonic analysis diagrams
instrument illustrations

## Section Anchors & Lesson TOC
Goal

Improve navigation for long lessons.

Features
auto-generated table of contents
scroll-to-section
active section highlight
Benefits
easier navigation
better educational structure
improves long lessons significantly

## Local Progress Memory
Goal

Remember user lesson state.

Features
last opened lesson
scroll position
lesson completion memory
Storage

Use:
```
localstorage
```

Benefits

Creates a much more professional learning experience.

## 4.8 Better Empty & Error States
Goal

Improve resilience and polish.

Add States
- lesson loading
- missing asset
- failed media
- empty block
- invalid JSON block


# PHASE 5 — Advanced Educational Blocks

Goal

Expand lesson flexibility and educational power.

This phase adds richer educational structures.

## Phase 5 Tasks

## Tabs Block
Purpose

Organize content into switchable views.

Example

```
Theory | Analysis | Practice
```
Usage

Useful for:

- harmony explanations
- alternate interpretations
- practice variations

## 5.2 Accordion Block
Purpose

Hide optional or advanced content.

Usage
- teacher notes
- advanced theory
- additional examples

## 5.3 Timeline Block
Purpose

Display chronological content.

Usage
- music history
- composer timelines
- genre evolution

## 5.4 Comparison Block
Purpose

Compare musical ideas side-by-side.

Example
```
Classical phrasing vs Jazz phrasing
```

Supports
- audio A/B comparison
- notation comparison
- text explanation comparison

Importance

Potentially one of ToneLab’s strongest educational features.

## 5.5 Practice Block
Purpose

Dedicated practice instructions.

Features
- tempo goals
- repetition tasks
- exercise checklist

## 5.6 Listening Exercise Block
Purpose

Ear training integration.

Future Features
- reveal answers
- repeat playback
- hidden solutions


#PHASE 6 — MusicXML Architecture Planning
Goal

Prepare the platform for advanced notation rendering.

IMPORTANT:
This phase focuses on architecture planning,
NOT full implementation yet.

# Phase 6 Tasks

## 6.1 MusicXML File Strategy

Define
- file storage structure
- lesson linking strategy
- asset naming conventions

## 6.2 MusicXML Block Schema
Example

```
{
  "type": "musicxml",
  "file": "/assets/music/example.musicxml",
  "title": "ii-V-I Progression"
}
```

## 6.3 Playback State Architecture
Plan For
- play/pause
- tempo control
- loop sections
- mute instruments
- playback sync

## 6.4 Renderer Research

Evaluate
- OpenSheetMusicDisplay
- Verovio
- VexFlow

Compare
- rendering quality
- mobile support
- playback compatibility
- React integration


## 6.5 Notation Interaction Planning
Future Features
- highlighted measures
- synchronized playback
- click-to-play measure
- loop selection


# PHASE 7 — React Migration
Goal

Convert the validated static architecture into a scalable React application.

IMPORTANT:
React migration should happen ONLY after:

- block system stabilizes
- UX stabilizes
- layout rules stabilize

# Phase 7 Tasks

## 7.1 Component Extraction
Convert Blocks Into

```
<TextBlock />
<ImageBlock />
<AudioBlock />
<NotationBlock />
```

## 7.2 State Architecture
Plan
- lesson state
- playback state
- navigation state
- UI state


## 7.3 Routing
Add
- lesson routes
- module routes
- course routes


## 7.4 Theme System
Add
- theme provider
- dark/light toggle
- design tokens


## 7.5 React Performance Optimization

Plan
- lazy loading
- media optimization
- code splitting
- asset preloading

# PHASE 8 — CMS & Lesson Builder

Goal

Connect Lesson system with already made CMS in another bigger project. Lesson system is part of that system. This is future work.