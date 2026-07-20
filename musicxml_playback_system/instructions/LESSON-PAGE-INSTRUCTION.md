# lesson-page-system-spec.md

# ToneLab — Lesson Page System Specification

## Overview

This document defines the UX, UI, layout architecture, content structure, and future scalability requirements for the ToneLab lesson page system.

The goal is to create a modern, scalable, multimedia-focused educational experience optimized for music learning.

The lesson page system must support:

- Long-form educational text
- Images
- Music notation examples
- Audio playback
- Video content
- Interactive exercises (future)
- MusicXML rendering and playback (future)
- Quizzes and assignments (future)

The system must remain flexible because different lessons may contain completely different media combinations and content lengths.

---

# Core Design Philosophy

The lesson experience should feel:

- Focused
- Calm
- Structured
- Educational
- Multimedia-oriented
- Easy to navigate
- Comfortable for long reading sessions

The platform should avoid:
- clutter
- dashboard overload
- aggressive card spam
- overly gamified layouts
- distracting side content

The experience should resemble a hybrid between:
- Notion
- Medium
- modern LMS systems
- Apple documentation
- premium online course platforms

---

# Core Architecture Concept

The lesson page must NOT be designed as a fixed template.

Instead, the system should use a:
# Block-Based Lesson Architecture

Every lesson consists of reusable content blocks.

Example:

```txt
Lesson
 └── blocks[]
      ├── text block
      ├── image block
      ├── notation block
      ├── audio block
      ├── video block
      ├── callout block
      ├── quiz block
      └── assignment block
```

General Layout Structure
Desktop Layout

```
-------------------------------------------------------
| Sidebar Navigation | Main Lesson Content           |
|                    |                               |
| Course info        | Lesson Header                |
| Lesson progress    |                               |
| Lesson list        | Content Blocks               |
|                    |                               |
|                    | Text                         |
|                    | Images                       |
|                    | Music notation               |
|                    | Audio                        |
|                    | Video                        |
|                    | Exercises                    |
-------------------------------------------------------
```


Main Layout Rules
Content Width

The main lesson content must remain readable.

Recommended max width:

max-width: 850px;

Ideal readable width:

780px - 850px

Avoid:

ultra wide text containers
full screen text blocks
Page Sections
1. Top Navigation

Contains:

Logo
Course title
User profile
Progress indicator
Back button

Behavior:

sticky on desktop
collapsible on mobile
2. Sidebar Navigation

Purpose:

course navigation
lesson navigation
progress tracking

Contains:

course title
module list
lesson list
current lesson indicator
completed lesson checkmarks

Behavior:

fixed/sticky on desktop
slide drawer on mobile/tablet
3. Main Lesson Area

Contains:

lesson header
all lesson blocks
navigation footer
Lesson Header

The lesson header should contain:

Lesson number
Lesson title
Subtitle / short description
Duration
Difficulty level
Tags / topics

Example:

```
Lesson 03
Introduction to Blues Harmony

Duration: 25 min
Difficulty: Beginner

Tags:
12-bar blues
dominant chords
blues scale
```
Content Block System
1. Text Block
Purpose

Main educational text content.

Supports
paragraphs
headings
lists
inline emphasis
inline links
inline images (optional)
Layout

Single column vertical reading experience.

Notes

Typography readability is critical.

Recommended:
```
line-height: 1.7;
font-size: 18px;
```
2. Image Block
Purpose

Educational diagrams, instruments, screenshots, historical images, theory examples.

Features
caption support
zoom support (future)
lightbox support (future)
Responsive

Images scale proportionally.

3. Music Notation Block
Purpose

Display sheet music examples.

MVP Version

Static notation image + optional audio playback.

Future Version

MusicXML renderer with:

playback
mute instruments
tempo control
loop sections
measure highlighting
Notes

This block is one of the core differentiators of the platform.

4. Audio Block
Purpose

Music listening examples.

Features
play/pause
progress bar
duration
title
optional waveform (future)
Future Features
A/B comparison
loop playback
slowed playback
pitch shift
5. Video Block
Purpose

Video demonstrations and explanations.

Features
embedded player
responsive ratio
captions support (future)
Recommended Ratio
```
16:9
```

6. Callout Block
Purpose

Highlight important information.

Types
Tip
Warning
Important
Listening task
Teacher note
Example
Important:
Listen carefully to the bass movement between measures 5 and 8.
7. Split Content Block
Purpose

Side-by-side educational comparisons.

Layout
| notation/image | explanation |
Usage

Useful for:

harmonic analysis
form analysis
instrument technique explanations
8. Quote Block
Purpose

Historical quotes, musical commentary, citations.

9. Divider Block
Purpose

Separate lesson sections visually.

10. Quiz Block (Future)
Purpose

Interactive lesson validation.

Future Support
multiple choice
audio recognition
notation recognition
drag-and-drop
chord identification
11. Assignment Block (Future)
Purpose

Homework and exercises.

12. Download Block
Purpose

Provide:

PDF
MIDI
MusicXML
worksheets
Lesson Flow Principles

The lesson should follow a:

Vertical Learning Flow

The student scrolls naturally through:

explanation
example
listening
notation
video
practice

Avoid:

excessive horizontal layouts
overwhelming dashboards
too many simultaneous elements
Visual Rhythm Rules

Music education requires:

whitespace
pacing
visual breathing room
section separation

Every block should have consistent spacing.

Recommended:

margin-bottom: 48px;
Typography System
Font Style

Recommended:

modern sans-serif
clean educational typography

Possible fonts:

Inter
Manrope
Geist
Source Sans Pro
Typography Hierarchy
H1

Lesson title

H2

Section title

H3

Subsection title

Paragraph

Readable and relaxed spacing

Color Philosophy

The lesson page should feel:

elegant
calm
modern
readable

Avoid:

saturated UI
excessive gradients
gaming aesthetics

Recommended:

neutral backgrounds
subtle cards
minimal shadows
restrained accent colors
Dark Mode

Dark mode support should exist from the beginning.

Reason:

musicians often work/study at night
notation readability
reduced eye fatigue
Responsive Design
Desktop

Sidebar visible.

Tablet

Collapsible sidebar.

Mobile

Single-column experience.

Important:
Content blocks must stack vertically.

Accessibility Requirements

The system should support:

keyboard navigation
screen readers
captions/transcripts
alt text for images
high contrast mode (future)

Future CMS Integration

Every lesson block should be stored as structured JSON.

Example:

```
{
  "type": "text",
  "content": "Lorem ipsum..."
}
```
Example:
```
{
  "type": "audio",
  "title": "Swing Example",
  "url": "/audio/example.mp3"
}
```
This architecture allows:

React rendering
dynamic lesson builders
CMS editors
drag-and-drop systems
Suggested Initial MVP Block Set

Recommended MVP blocks:

text
image
notation
audio
video
callout
divider

Avoid overbuilding initially.

Recommended MVP Workflow
Phase 1

Static HTML/CSS prototype.

Phase 2

Component extraction.

Phase 3

React migration.

Phase 4

CMS integration.

Phase 5

Interactive lesson builder.

Technical Recommendation

Before implementing React:

finalize visual structure
finalize block hierarchy
finalize spacing system
finalize responsive behavior

Only after validation:

create reusable React components
Final Goal

The lesson system should eventually become:

scalable
CMS-driven
reusable
multimedia-first
optimized for music education
suitable for both children and adults
adaptable for future mobile apps

The lesson page is the core educational experience of the ToneLab platform.