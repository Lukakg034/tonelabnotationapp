# Notation APP User Flow Description

## Initial greetings

Upon landing on webpage, user is greeted with welcome message.
Beneath that message are two cards: New score and Load score.

### New score

1. New score opens a popup menu which would contain two (or three if needed) flexboxes:
	- Instruments and voices. Here user can pick Voice which contains one staff (stave), which is empty for the beginning. If user selects
	Keyboard, by default, it would be piano keyboard with two (for now) empty staves.
	- One arrow or equial sign. Functionality of this sign is to allow user to select option from the left flexbox (Instruments and voices) and 
	import them to the right flexbox (Score). This option should allow multiple "copies" to be transfered to the Score (example: 3 voices and 
	one keyboard - piano).
	- Score is the right side of the flexbox are stored user selected options. Each voice have little dropdown menu named clef, which allows
	user to select (Treble or Bas) clef for each individual voice he selected. If keyboard/piano is selected, dropdown option suggests following:
	Option 1: Treble and bas clef, which means that piano would be displayed by default with upper (right hand) part in treble clef and the
	lower (left hand) part with bas clef.
	Option 2: Two treble clefs
	Option 3: Two bas clefs
	For each instrument or voice selected, there should be also option to remove item from the list.
	Order of the items in the Score should be Orchestral, meaning that voices are one above the other and the keyboard/piano is last.
	On Score side, user should be able to rename voices and instruments. For example, Voice is selected, user should be able to rename first voice
	into Alt, second into Bas, and instrument into Piano/Klavir. And, for instrument  which has two staves, example piano, naming of each stave
	is more than welcome.
	
2. On the bottom of the menu there are buttons Cancel, for canceling and Next for applying changes and proceed to the next window for configuration.

3. Score setup. Here user defines following:
	- Key signature (card) which upon pressing opens up list of small cards which contain all scales divided into two groups, major and minor.
	User will be able to pick up only one scale, so this can be done with radio buttons, or this little cards acting like radio buttons.
	- Time signature (card) which upon pressing opens up little option for picking up signature. Use list for now: 2/4, 3/4, 4/4, 5/8, 6/8, 7/8,
	9/8, 11/8, 2/2, 4/2. Keep in mind that until rhytmic part is fully operational, only 2/4, 3/4, 4/4 and 6/8 will be implemented into initial logic.
	- Tempo. User will be able to define tempo with by selecting how fast quarter note would be. There needs to be shord input element or "counter" with 
	up and down errows which would allow user to type in numbers from 20 - 300. This will in future represent BPM.
4. Measures (card). User will be able to select how many empty measures will be imported when initial score is loaded. By default number is 16,
which means that 16 measures will be imported if user does not define differently.
5. Four input field are required beneath those four cards. 
	- Title, for displaying title in the score,
	- Composer
	- Subtitle
	- Optional description
6. On the bottom of the menu, button Cancel persists, which upon pressing would cancel creation, button Next is replaced with button Back, in 
order to back one step into the Instrument selection, and button Done for confirming changes and creating score.


### Load score

Load score will have the option to load .musicxml file and display it on the screen.