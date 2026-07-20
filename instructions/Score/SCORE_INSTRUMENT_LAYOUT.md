# SCORE LAYOUT

This document provides instructions on how instruments should be displayed in the score.

## NEW SCORE INSTRUMENT LAYOUT

Upon user selects Voice as first instrument and at the beginning adding one Keyboard instrument, the look in the score should be displayed together in messures. Please see the example image in /screenshots/InstrumentsLayout.png.

At the moment, instruments are displaying but incorrectly. First Voice is being displayed fully (example: messure 1-16) and than Keyboard (messure 1-16). Instead, both of those instruments should work together one above the other throughout messures 1-16 like in real score with multiple instruments.


## Add instrument option

Inside the sheet editor/writer/canvas, same false positioning is occuring. Upon adding new instrument to the score, new instrument is being add to the end of the score instead of starting from the beginning and following original instrument throughout the score, from messure one.

NOTE: This seems to be only visual issue since the time signature change (while inside of the editor) is being applied correctly to both instruments at the same time. The only issue is that first instrument is being displayed fully and after its last messure next one is being displayed.