This document defines behavior, interaction logic, and future upgrades for the Toolbar component in the Notation App.


# Toolbar background

Revert changes for toolbar background over canvas. Make the default color back as it is when not over canvas.

# Note buttons

From note and rest buttons remove svg lines. Leave only note/rest displaying its duration


# Clef and key button

Let user select measure on which he wants to apply clef or key change.
How should it work:
When user select measure, by applying clef or key change, that change is being applied to that specific measure and to the the end of the score.

When changing clef, modal should open letting user choose which in which part he wants to change clef.
At the moment, by applying clef change to piano part, both parts (treble and bas) can be only changed in 2x bas or 2x treble clef. This needs to be upgraded so that user can choose if bo