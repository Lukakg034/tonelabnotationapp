# Mouse interaction on toolbar

- Initially, by default none of the button elements for note selection are being selected. Leave that for user to select 
what he will press initially.
- User can select AND deselect note input by pressing same button again (shortcuts will later be implemented).
This allows user to use mouse without selected note to, for example, select another bar and change time signature,
or select another note in the canvas and change its duration or accidentals.


# Toolbar positioning

Toolbar should become sticky, and once it overlaps canvas, background color should change into a darker variant for visibility. Same goes for its nested elements.
Additionally, toolbar might be placed vertical on the left or right side, outside of canvas. We can aproach this as floating div and user might unlock and lock its position on the screen (this might be optional later implementation)



# Rest input

- For rest buttons use VexFlow rests as svg/image.
- Ghost notes and rests should also be from VexFlow.
- Placing rest that equals the duration of the measure should position that rest in the middle of that measure.

# DOTS

- Upon pressing dot button, it does not show if it is selected or not - bad UX.
- Dot should impact note and rest duration. If dot button is selected and quarter note for example is selected also, it should be displayed on canvas as quarter note with dot next to it (since this dot prolongs the duration of note by half of its duration)


# Add instrument button

This button by default should not insert new instrument just by user clicking on it. It should open selection like in the initial application launch and let user pick from available instruments.


# UPGRADES

1. Add tuplet button. 
2. Add Export image button (functionallity will be later implemented)
3. Add Export musicxml button (displayed name: "xml")
4. Add Change key signature button (displayed name: "Key")
5. Add Change Clef button (displayed name: "Clef")

=====================================================

# INSTRUCTIONS ARE BELOW

Overview

This document defines behavior, interaction logic, and future upgrades for the Toolbar component in the Notation App.

Toolbar is responsible for:

Note/rest input selection
Score manipulation shortcuts
Access to additional score features (key, clef, export, etc.)
1. Mouse Interaction Logic
Default State
No note/rest button is selected by default.
User must explicitly select a note/rest before input.
Selection Behavior
Clicking a note/rest button → selects it.
Clicking the same button again → deselects it.
Purpose of Deselect

Allows user to:

Navigate the canvas freely
Select existing notes
Modify properties (duration, accidentals)
Change time signature or other score parameters


# 2. Toolbar Positioning
Sticky Behavior
Toolbar should be sticky (top of viewport).
When overlapping the canvas:
Background color must change to a darker variant.
Nested elements should also adapt (contrast/visibility).
Floating Mode (Future / Optional)
Toolbar can be:
Horizontal (top)
Vertical (left or right side)
Floating Behavior
Implement as draggable/floating container.
User can:
Lock position
Unlock and reposition

#3. Rest Input

Visuals
Use VexFlow-generated SVGs/images for rests.
Behavior
Rest duration follows selected value (same as notes).
Whole-measure rest:
If rest duration equals full measure → center it in measure.
Additional
Ghost notes/rests should also use VexFlow visuals.

#4. Dot (Augmentation Dot)

Current Issue
No visual feedback when dot is selected → BAD UX
Required Behavior
Dot button must have active/selected state.
Logic
Dot modifies currently selected note/rest duration:
Example:
Quarter note + dot → dotted quarter note
Dot increases duration by 50% of base value.
Interaction Rule
Dot is a modifier, not standalone input.
Must work in combination with selected note/rest.

#5. Add Instrument Button

Behavior
Clicking button should NOT instantly add instrument.
Instead:
Open instrument selection modal (same as app start).
User selects instrument from list.
After selection → instrument is added to score.

#6. Planned Features (UPGRADES)

## 6.1 Tuplet Button

Add button for tuplets (triplets, etc.)
Functionality defined later

##6.2 Export Image

Button: Export Image
Only UI for now (no functionality yet)

## 6.3 Export MusicXML

Button label: xml
Will export score as MusicXML (future implementation)

## 6.4 Change Key Signature

Button label: Key
Opens key signature selection

## 6.5 Change Clef

Button label: Clef
Opens clef selection (treble, bass, etc.)

#7. UX Notes

Toolbar must always clearly indicate:
Active selection
Available actions
Avoid hidden states (especially for modifiers like DOT)
Prioritize fast mouse workflow (keyboard shortcuts later)


#8. Implementation Notes (for Cursor)

Use clear state model:
selectedNoteDuration
selectedRestDuration
dotActive
Avoid implicit state changes
Prefer explicit toggles
Ensure toolbar state and canvas rendering are synchronized