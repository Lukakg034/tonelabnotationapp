# Score

# PHASE ONE

## 1.Time signature

1. Add support for 2/4 signature
2. Add support for 3/4 signature
3. Add support for 6/8 signature
4. Add button and its functionallity to change time signature inside the score. Pressing "Time signature" button opens up dropdown which
gives the option to pick up time signature from the list: 2/4, 3/4, 4/4, 6/8. Option will be applied on the selected measure, onwards.




# PHASE TWO

## Accidentals

1. Add buttons for placing single and double accidentals before applying it to the score.
2. Add buttons for accidentals: double flat, single flat, natural, sharp, double sharp.
3. Add option to select already written note and add accidental to it.
4. Add key signature accidentals (this will be merged with option when user creates new score from the "wizard" menu.)
	- C major/a minor - no key signatures;
	- F major/d minor - 1 flat (b flat);
	- G major/e minor - 1 sharp (f sharp);
	- D major/b minor - 2 sharps (f sharp, c sharp);
	- B flat major/g minor - 2 flats (b flat, e flag);
	- A major/f sharp minor - 3 sharps (f sharp, c sharp, g sharp);
	- E flat major/c minor - 3 flats (b flat, e flat, a flat);
	- E major/c sharp minor - 4 sharps (f sharp, c sharp, g sharp, d sharp);
	- A flat major/f minor - 4 flats (b flat, e flat, a flat, d flat);
	- B major/g sharp minor - 5 sharps (f sharp, c sharp, g sharp, d sharp, a sharp);
	- D flat minor/b flat minor - 5 flats (b flat, e flat, a flat, d flat, g flat);
	- F sharp major/d sharp minor - 6 sharps (f sharp, c sharp, g sharp, d sharp, a sharp, e sharp);
	- G flat major/e flat minor - 6 flats (b flat, e flat, a flat, d flat, g flat, c flat);
	- C sharp major/a sharp minor - 7 sharps (f sharp, c sharp, g sharp, d sharp, a sharp, e sharp, b sharp);
	- C flat major/a flat minor - 7 flats (b flat, e flat, a flat, d flat, g flat, c flat, f flat);
	
	
# PHASE THREE

## Note and rest updates

1. Update buttons for notes and rests. Every note and rest duration should instead of text have their note durations displayed (icons).
2. Add sixteenth note button as well as rest.
3. Add sixteenth note and rest ghost note/rest.
4. Add logic and button for ntoe augmentation dot. Dot is agumenting selected note by the half of its duration.


# PHASE FOUR

1. Add multiple voicing support. Score should be able to handle multiple voices/staves made from the initial "Welcome" screen.
2. Add toolbar button for adding another instrument which would add selected voice to the already made score.



# PHASE FIVE

## Import .musicxml

1. Add support for loading score via .musicxml file.
2. Score is being loaded at the welcome screen and "Load Score" button which already exists on UI.
