/* Stable IDs identify individual cards. A concept identifies the underlying
   action, independent of phrasing, timer length, or which player leads. */
globalThis.SlowBurnCards = (() => {
  const levels = [
    { name: "Glow", actions: ["Stroke", "Kiss", "Touch", "Massage"], areas: ["Neck", "Stomach", "Thighs"] },
    { name: "Ember", actions: ["Stroke", "Kiss", "Touch", "Massage", "Lick"], areas: ["Neck", "Stomach", "Thighs"] },
    { name: "Heat", actions: ["Stroke", "Suck", "Kiss", "Touch", "Massage", "Lick"], areas: ["Neck", "Stomach", "Thighs"] },
    { name: "Inferno", actions: ["Stroke", "Suck", "Kiss", "Touch", "Massage", "Lick"], areas: ["Neck", "Stomach", "Thighs"] },
  ];
  const locations = ["Couch", "Shower", "Bed", "Floor"];
  const positions = ["Missionary", "From behind", "Girl on top"];
  const sexLocations = ["Couch", "Bed", "Floor"];
  const durations = [30, 45, 60];

  const cards = [
    { id: "held-gaze", concept: "eye contact with hand on thigh", min: 0, max: 0, title: "Hold the gaze", text: "{lead}, rest a hand on {partner}’s thigh and hold eye contact.", seconds: 10 },
    { id: "quiet-secret", concept: "whisper a compliment", min: 0, max: 0, title: "Just between you", text: "{lead}, lean close and whisper something you find irresistible about {partner}." },
    { id: "slow-dance", concept: "slow dance together", min: 1, max: 1, title: "One slow dance", text: "{lead}, pull {partner} close and sway together. You can do it in silence.", seconds: 25 },
    { id: "blindfold-voice", concept: "blindfold with voice guidance", min: 1, max: 1, requires: "blindfold", title: "Follow my voice", text: "{partner}, put on the blindfold. {lead}, tell them three things you’d like to do later. Take it off when the turn ends." },
    { id: "oil-shoulders", concept: "shoulder massage with oil", min: 0, max: 0, requires: "oil", title: "Warm hands", text: "{lead}, warm a little massage oil in your palms and work it into {partner}’s shoulders.", seconds: 30 },
    { id: "almost-kiss", concept: "hover before a kiss", min: 1, max: 1, title: "Almost", text: "{lead}, lean in until you’re almost kissing {partner}. Hold there until the chime, then share one kiss.", seconds: 15 },
    { id: "one-layer", concept: "remove a piece of clothing for the session", min: 1, max: 1, title: "One less layer", text: "{lead}, choose a piece of your own clothing to remove and leave it off for the rest of the game, for as long as you’re comfortable.", effect: "layer-off" },
    { id: "touch-reels", concept: "randomize location action and body area", min: 0, max: 3, title: "A change of scene", kind: "touch" },
    { id: "guided-hand", concept: "guide partner hand to chosen spot", min: 2, max: 2, title: "Show me where", text: "{partner}, guide {lead}’s hand to one place you want to be touched. {lead}, keep your hand there until the chime.", seconds: 20 },
    { id: "short-oral", fallback: "oral", intense: true, concept: "timed oral sex", min: 2, max: 2, title: "Thirty seconds", text: "{lead}, give {partner} oral sex until the chime. Then pause and come back to the game.", seconds: 30 },
    { id: "blindfold-touch", concept: "blindfold with tracing touch", min: 2, max: 2, requires: "blindfold", title: "Out of sight", text: "{partner}, put on the blindfold. {lead}, slowly trace a path with your fingertips from their shoulder to their hip. Remove the blindfold at the chime.", seconds: 30 },
    { id: "oil-back", concept: "lower back and hip massage with oil", min: 2, max: 2, requires: "oil", title: "Take your time", text: "{lead}, use massage oil to slowly massage {partner}’s lower back and hips.", seconds: 35 },
    { id: "sex-reels", concept: "randomize sex location position and duration", min: 3, max: 3, title: "Playing with fire", kind: "sex" },
    { id: "edge-of-bed", concept: "kiss seated astride partner", min: 3, max: 3, title: "Stay close", text: "{partner}, sit down somewhere comfortable. {lead}, sit astride their lap and kiss until the chime.", seconds: 30 },
    { id: "finger-trace", concept: "finger trace", min: 0, max: 0, title: "Palm reader", text: "{lead}, trace a short word on {partner}’s palm and let them guess it." },
    { id: "first-impression", concept: "first impression", min: 0, max: 0, title: "First impression", text: "{lead}, tell {partner} the first thing you remember noticing about them." },
    { id: "slow-breath", concept: "slow breath", min: 0, max: 0, title: "In sync", text: "{lead}, sit back to back with {partner} and match their breathing.", seconds: 20 },
    { id: "hands-linked", concept: "hands linked", min: 0, max: 0, title: "Interlace", text: "{lead}, interlace your fingers with {partner} and slowly turn your joined hands over." },
    { id: "pick-a-song", concept: "pick a song", min: 0, max: 0, title: "Our song", text: "{lead}, choose a song that reminds you of {partner} and explain why." },
    { id: "temple-kiss", concept: "temple kiss", min: 0, max: 0, title: "Soft landing", text: "{lead}, give {partner} one slow kiss on the temple." },
    { id: "hairline", concept: "hairline", min: 0, max: 0, title: "Sweep it back", text: "{lead}, gently brush {partner}’s hair back from their face." },
    { id: "lean-in", concept: "lean in", min: 0, max: 0, title: "A place to rest", text: "{lead}, offer {partner} your shoulder and let them rest their head there.", seconds: 20 },
    { id: "nose-touch", concept: "nose touch", min: 0, max: 0, title: "Close enough", text: "{lead}, touch noses with {partner} and see how long you can both keep a straight face.", seconds: 10 },
    { id: "wrists", concept: "wrists", min: 0, max: 0, title: "Pulse", text: "{lead}, rest two fingers on {partner}’s wrist and count their pulse in silence.", seconds: 15 },
    { id: "future-date", concept: "future date", min: 0, max: 0, title: "Next time", text: "{lead}, describe a date you’d like to take {partner} on, down to one specific detail." },
    { id: "hand-kiss", concept: "hand kiss", min: 0, max: 0, title: "Old-fashioned", text: "{lead}, lift {partner}’s hand and kiss their knuckles once." },
    { id: "matching-smile", concept: "matching smile", min: 0, max: 0, title: "Caught smiling", text: "{lead}, make {partner} smile without using words or touching them." },
    { id: "warm-palms", concept: "warm palms", min: 0, max: 0, title: "A little warmth", text: "{lead}, rub your palms together, then cup {partner}’s hands between them.", seconds: 15 },
    { id: "chin-lift", concept: "chin lift", min: 0, max: 0, title: "Look up", text: "{lead}, offer {partner} your hand under their chin and let them lift their face into it." },
    { id: "shared-memory", concept: "shared memory", min: 0, max: 0, title: "Remember when", text: "{lead}, tell {partner} about a small moment together you still think about." },
    { id: "waist-embrace", concept: "waist embrace", min: 0, max: 0, title: "Come closer", text: "{lead}, stand or sit facing {partner} and give them a slow embrace around the waist.", seconds: 15 },
    { id: "ear-kiss", concept: "ear kiss", min: 1, max: 1, title: "Close to the ear", text: "{lead}, kiss the skin just behind {partner}’s ear once, then pull back." },
    { id: "hip-hold", concept: "hip hold", min: 1, max: 1, title: "Stay here", text: "{lead}, sit beside {partner} and rest your open palm against their hip.", seconds: 20 },
    { id: "forehead-words", concept: "forehead words", min: 1, max: 1, title: "At this distance", text: "{lead}, rest your forehead against {partner}’s and tell them what you want from the next kiss." },
    { id: "shirt-trace", concept: "shirt trace", min: 1, max: 1, title: "Through the fabric", text: "{lead}, draw a slow circle between {partner}’s shoulder blades through their clothes.", seconds: 20 },
    { id: "slow-dip", concept: "slow dip", min: 1, max: 1, title: "The dip", text: "{lead}, with {partner}’s feet firmly planted, invite them to lean back slightly into your arms, then bring them close." },
    { id: "collar-adjust", concept: "collar adjust", min: 1, max: 1, title: "The collar", text: "{lead}, smooth {partner}’s collar or neckline and leave your hand at their shoulder for one breath." },
    { id: "three-kiss-path", concept: "three kiss path", min: 1, max: 1, title: "Three stops", text: "{lead}, kiss {partner} on the cheek, at the jaw hinge, and once on the corner of the mouth." },
    { id: "cuddle-switch", concept: "cuddle switch", min: 1, max: 1, title: "Switch sides", text: "{lead}, let {partner} settle in front of you, then wrap your arms around their middle.", seconds: 20 },
    { id: "shoulder-nuzzle", concept: "shoulder nuzzle", min: 1, max: 1, title: "Nestle", text: "{lead}, rest your face against {partner}’s shoulder and let them draw you closer." },
    { id: "invite-close", concept: "invite close", min: 1, max: 1, title: "Come to me", text: "{lead}, hold out your hand and ask {partner} to move as close as they want. Keep your hands still once they arrive." },
    { id: "voice-distance", concept: "voice distance", min: 1, max: 1, title: "Across the room", text: "{lead}, from a few steps away, tell {partner} how you want them to approach you. Let them set the pace." },
    { id: "two-word", concept: "two word", min: 1, max: 1, title: "Two words", text: "{lead}, ask {partner} for two words describing how they want to be kissed tonight." },
    { id: "backhand", concept: "backhand", min: 1, max: 1, title: "The back of your hand", text: "{lead}, slowly run the backs of your fingers down {partner}’s forearm." },
    { id: "catch-the-waist", concept: "catch the waist", min: 1, max: 1, title: "Behind you", text: "{lead}, ask to stand behind {partner}, then put both hands on their waist for one slow breath." },
    { id: "ankle-stroke", concept: "ankle stroke", min: 1, max: 1, title: "Ankle to knee", text: "{lead}, draw your fingertips along the outside of {partner}’s calf, from ankle to knee." },
    { id: "eye-closed-kiss", concept: "eye closed kiss", min: 1, max: 1, title: "Eyes closed", text: "{lead}, ask {partner} to close their eyes while you choose which cheek to kiss." },
    { id: "kiss-and-freeze", concept: "kiss and freeze", min: 2, max: 2, title: "After the kiss", text: "{lead}, share a deep kiss with {partner}, then freeze in place and feel their breath for five seconds." },
    { id: "mouth-to-shoulder", concept: "mouth to shoulder", min: 2, max: 2, title: "Down to the shoulder", text: "{lead}, start with a kiss on {partner}’s mouth and work down to the top of their shoulder.", seconds: 25 },
    { id: "bare-back", concept: "bare back", min: 2, max: 2, title: "Bare skin", text: "{lead}, ask {partner} to lift the back of their shirt slightly, then stroke the exposed skin with your whole palm.", seconds: 20 },
    { id: "hands-behind", concept: "hands behind", min: 2, max: 2, title: "Receiving only", text: "{lead}, keep your own hands behind your back while {partner} decides how to kiss you.", seconds: 20 },
    { id: "voice-cue", concept: "voice cue", min: 2, max: 2, title: "Tell me when", text: "{lead}, stroke along {partner}’s hip above the waistband and let them say when to pause.", seconds: 20 },
    { id: "sitting-close", concept: "sitting close", min: 2, max: 2, title: "Draw near", text: "{lead}, sit facing {partner} with your legs alongside theirs, then pull them close by the waist.", seconds: 20 },
    { id: "ask-for-touch", concept: "ask for touch", min: 2, max: 2, title: "Say it plainly", text: "{lead}, tell {partner} one specific place you’d like them to touch. {partner}, touch them there." },
    { id: "open-shirt", concept: "open shirt", min: 2, max: 2, title: "One button", text: "{lead}, ask {partner} to open one button or move their neckline enough for you to kiss the newly exposed skin." },
    { id: "knee-kiss", concept: "knee kiss", min: 2, max: 2, title: "From below", text: "{lead}, ask {partner} to sit, then kiss just above their knee and look up at them." },
    { id: "two-tempos", concept: "two tempos", min: 2, max: 2, title: "Two Speeds", text: "{lead}, let {partner} pick two speeds. Kiss them at the first speed until they ask for the second.", seconds: 25 },
    { id: "bare-shoulders", concept: "bare shoulders", min: 2, max: 2, title: "Over the shoulder", text: "{lead}, stand behind {partner} and kiss one bare shoulder while they rest their hands over yours.", seconds: 20 },
    { id: "lap-invitation", concept: "lap invitation", min: 2, max: 2, title: "Make room", text: "{lead}, invite {partner} to sit sideways across your lap and tell them something you want later.", seconds: 20 },
    { id: "side-body", concept: "side body", min: 2, max: 2, title: "Down the side", text: "{lead}, run both palms slowly from {partner}’s ribs to their hips, letting them set the pressure.", seconds: 20 },
    { id: "warm-cool", concept: "warm cool", min: 2, max: 2, title: "Two temperatures", text: "{lead}, warm one palm against your chest and leave the other cool. Ask {partner} to compare how they feel on their waist." },
    { id: "lower-stomach-kiss", concept: "lower stomach kiss", min: 2, max: 2, title: "Just above", text: "{lead}, give {partner} one kiss on the lower stomach, then come back up to their face." },
    { id: "repeat-request", concept: "repeat request", min: 2, max: 2, title: "Tell me again", text: "{lead}, ask {partner} which touch from tonight they want repeated. Let them describe it as precisely as they like." },
    { id: "warm-breath", concept: "warm breath", min: 2, max: 2, title: "A breath away", text: "{lead}, hold your lips a finger’s width from {partner}’s neck and let them feel only your breath.", seconds: 10 },
    { id: "over-fabric-pressure", intense: true, concept: "over fabric pressure", min: 3, max: 3, title: "Keep the fabric", text: "{lead}, ask {partner} whether they’d like intimate touch through their underwear. Let them choose the pressure and tell you when to stop.", seconds: 25 },
    { id: "remove-together", concept: "remove together", min: 3, max: 3, title: "Together", text: "{lead}, if you both want to, help each other take off your underwear, then pause and look at each other before moving on." },
    { id: "kiss-with-intimate-touch", intense: true, concept: "kiss with intimate touch", min: 3, max: 3, title: "Two things at once", text: "{lead}, kiss {partner} while they show you how they’d like you to touch their genitals.", seconds: 25 },
    { id: "their-pace", intense: true, concept: "their pace", min: 3, max: 3, title: "They set the pace", text: "{lead}, touch {partner} intimately while they give you verbal directions about rhythm. Pause whenever they stop speaking.", seconds: 25 },
    { id: "still-contact", concept: "still contact", min: 3, max: 3, title: "Hold still", text: "{lead}, if you both want to, press your naked bodies together and hold completely still until the chime.", seconds: 20 },
    { id: "self-show", intense: true, concept: "self show", min: 3, max: 3, title: "Show me", text: "{lead}, if they want to, watch {partner} show you how they touch themselves. Keep your hands on your own thighs.", seconds: 30 },
    { id: "take-over", intense: true, concept: "take over", min: 3, max: 3, title: "Trade places", text: "{lead}, ask {partner} to touch you intimately. At the halfway point, switch who gives and who receives.", seconds: 30 },
    { id: "thighs-together", concept: "thighs together", min: 3, max: 3, title: "Close your legs", text: "{lead}, let {partner} place your hand on their inner thigh, then have them gently close their thighs around it and hold it there.", seconds: 20 },
    { id: "edge-distance", concept: "edge distance", min: 3, max: 3, title: "Within reach", text: "{lead}, ask {partner} to undress as far as they want while you watch from just beyond arm’s reach." },
    { id: "naked-embrace", concept: "naked embrace", min: 3, max: 3, title: "Skin to skin", text: "{lead}, lie side by side naked if you both want to. Hold {partner} close and kiss them slowly.", seconds: 30 },
    { id: "oral-receiving-choice", concept: "oral receiving choice", min: 3, max: 3, title: "Your choice of angle", text: "{lead}, ask {partner} to describe how they want to be positioned to receive oral sex later. Help them settle into it and share a kiss." },
    { id: "oral-angle-payoff", concept: "delayed oral reward in a previously chosen position", min: 3, max: 3, followUpOnly: true, intense: true, fallback: "oral", title: "Just as you were", text: "{partner}, if you kept the position you settled into earlier, {lead} gives you oral sex for 30 seconds. If you changed positions, pass this card.", seconds: 30 },
    { id: "chest-mouth", concept: "chest mouth", min: 3, max: 3, title: "One side at a time", text: "{lead}, ask {partner} where on their chest they’d like your mouth. Kiss the spot they choose, then let them pick another.", seconds: 25 },
    { id: "mutual-show", intense: true, concept: "mutual show", min: 3, max: 3, title: "Match me", text: "{lead}, if you both want to, touch yourselves while facing each other and try to match each other’s pace.", seconds: 30 },
    { id: "body-between", concept: "body between", min: 3, max: 3, title: "Between your legs", text: "{lead}, ask {partner} to sit with their legs open. Sit between them and kiss them while they hold you around the waist.", seconds: 25 },
    { id: "consent-to-watch", concept: "consent to watch", min: 3, max: 3, title: "Take a look", text: "{lead}, ask {partner} if they’d like to show you a part of their body while you keep your hands still. Tell them what you like about what they choose." },
    { id: "bodies-rocking", concept: "bodies rocking", min: 3, max: 3, title: "Slow rhythm", text: "{lead}, lie on your sides facing each other and gently rock your hips together in a shared rhythm.", seconds: 25 },
    { id: "hands-and-voice", intense: true, concept: "hands and voice", min: 3, max: 3, title: "Let me hear you", text: "{lead}, touch {partner} anywhere and ask them how it feels. {partner}, tell them to do one thing different.", seconds: 30 },
    { id: "release-cue", concept: "release cue", min: 3, max: 3, title: "Let go", text: "{lead}, ask {partner} to pull you as close as they want by the hips. Stay there until they choose to let go.", seconds: 20 },
    { id: "quiet-count", concept: "quiet count", min: 3, max: 3, title: "Count with me", text: "{lead}, touch a place {partner} chooses, keeping the same rhythm while you both count out loud from one to ten." },
    { id: "solo-sip", concept: "solo sip", min: 0, max: 0, requires: "drinks", title: "A sip", text: "{lead}, take a sip of your drink." },
    { id: "shared-sip", concept: "shared sip", min: 0, max: 0, requires: "drinks", title: "Both drink", text: "{lead} and {partner}, each take a sip of your own drink." },
    { id: "taste-note", concept: "taste note", min: 0, max: 0, requires: "drinks", title: "First taste", text: "{lead}, take a sip and describe one flavor you notice to {partner}." },
    { id: "toast-to-you", concept: "toast to you", min: 1, max: 1, requires: "drinks", title: "To you", text: "{lead}, raise your glass and toast one small thing you appreciate about {partner}, then take a sip." },
    { id: "pick-the-moment", concept: "pick the moment", min: 1, max: 1, requires: "drinks", title: "On your signal", text: "{partner}, choose the moment for both of you to take a sip. {lead}, watch for their signal." },
    { id: "drink-memory", concept: "drink memory", min: 1, max: 1, requires: "drinks", title: "A familiar taste", text: "{lead}, take a sip and tell {partner} about a place or memory the taste brings back." },
    { id: "guess-the-flavor", concept: "guess the flavor", min: 2, max: 2, requires: "drinks", title: "Guess the note", text: "{lead}, take a sip, then tell {partner} what flavor you think they’ll notice first. {partner}, take a sip and tell them whether you were right." },
    { id: "sip-then-dare", concept: "sip then dare", min: 2, max: 2, requires: "drinks", title: "Finish the sentence", text: "{lead}, take a sip, set the glass down, and finish this sentence for {partner}: “I’d love it if you…”" },
    { id: "sip-apart", concept: "sip apart", min: 2, max: 2, requires: "drinks", title: "Across the room", text: "{lead} and {partner}, take a sip from opposite sides of the room, set your drinks down, and meet in the middle." },
    { id: "next-with-a-sip", concept: "next with a sip", min: 3, max: 3, requires: "drinks", title: "What comes next", text: "{lead} and {partner}, take a sip. Then each name one way you’d like the other to start the finale." },
    { id: "set-it-down", concept: "set it down", min: 3, max: 3, requires: "drinks", title: "Hands free", text: "{lead}, take a sip and set your drink down. Ask {partner} where on your body they’d like to kiss you next, then invite them to do it." },
    { id: "sip-with-a-promise", concept: "sip with a promise", min: 3, max: 3, requires: "drinks", title: "For later", text: "{lead}, take a sip and tell {partner} one specific thing you’d like to save for after the game." },
    { id: "hand-slow", fallback: "hand-slow", concept: "hand slow", title: "Slow hands", min: 2, max: 2, recipient: "man", intense: true, text: "{lead}, give {partner} a very slow handjob until the chime.", seconds: 30 },
    { id: "hand-choice", fallback: "hand-choice", concept: "hand choice", title: "Your rhythm", min: 3, max: 3, recipient: "man", intense: true, text: "{lead}, give {partner} a handjob however you like, checking that your pace and pressure feel good to them.", seconds: 30 },
    { id: "outer-slow", concept: "outer slow", title: "Soft circles", min: 2, max: 2, recipient: "woman", intense: true, text: "{lead}, very slowly stimulate {partner}’s vagina, letting them guide where you touch.", seconds: 30 },
    { id: "outer-choice", concept: "outer choice", title: "Explore", min: 3, max: 3, recipient: "woman", intense: true, text: "{lead}, stimulate the outside of {partner}’s vagina however you like, using the pressure they prefer.", seconds: 30 },
    { id: "internal-shallow", fallback: "internal-slow", concept: "internal shallow", title: "Just inside", min: 3, max: 3, recipient: "woman", intense: true, text: "{lead}, if {partner} wants penetration, stimulate them vaginally with a finger, staying shallow and moving very slowly.", seconds: 30 },
    { id: "internal-deep", fallback: "internal-choice", concept: "internal deep", title: "A little deeper", min: 3, max: 3, recipient: "woman", intense: true, text: "{lead}, if {partner} wants penetration, stimulate them vaginally with a finger and let them guide you deeper as far as feels comfortable.", seconds: 30 },
    { id: "internal-choice", fallback: "internal-choice", concept: "internal choice", title: "Follow the feeling", min: 3, max: 3, recipient: "woman", intense: true, text: "{lead}, if {partner} wants penetration, stimulate them vaginally with a finger however you like, checking what depth and pace feel good to them.", seconds: 30 },
    { id: "sip-on-grin", concept: "grin triggers a sip after a cheesy line", min: 0, max: 0, requires: "drinks", title: "Try not to grin", text: "{lead}, give {partner} your cheesiest pickup line with a straight face. If {partner} smiles before you finish, they take a sip." },
    { id: "sip-on-shiver", concept: "shiver triggers a sip after a whispered invitation", min: 1, max: 1, requires: "drinks", title: "A shiver counts", text: "{lead}, whisper an invitation close to {partner}’s ear without touching them. If {partner} shivers, they take a sip." },
    { id: "sip-on-gasp", concept: "gasp triggers a sip after a kiss below the ear", min: 2, max: 2, requires: "drinks", title: "Caught your breath", text: "{lead}, give {partner} one slow kiss just below the ear. If {partner} gasps, they take a sip." },
    { id: "sip-on-moan", concept: "moan triggers a sip after a chosen intimate touch", min: 3, max: 3, requires: "drinks", title: "One sound", text: "{partner}, choose an intimate touch you want {lead} to try. If {partner} moans, pause the touch and have them take a sip.", intense: true },
    { id: "lap-dance-no-contact", concept: "no contact lap dance", title: "Look only", min: 1, max: 1, text: "{partner}, take a seat. {lead}, give them a lap dance by dancing close to their lap. Neither of you can touch the other.", actor: "woman", seconds: 25 },
    { id: "lap-dance-hands-off", concept: "grinding lap dance hands off with one layer removed", title: "Hands off", min: 2, max: 2, text: "{partner}, sit down and keep your hands at your sides. {lead}, take off one piece of clothing, then sit on their lap and grind slowly. {partner}, keep your hands off them until the chime.", actor: "woman", intense: true, seconds: 30 },
    { id: "lap-dance-touch", concept: "grinding lap dance with touch and two layers removed", title: "Hands on", min: 3, max: 3, text: "{partner}, sit down. {lead}, take off up to two pieces of clothing, then sit on their lap and grind. {partner}, you can touch their hips or anywhere else they invite you to.", actor: "woman", intense: true, seconds: 35 },
    { id: "lap-top-off", concept: "topless lap straddle with breasts near face", title: "Up close", min: 3, max: 3, text: "{partner}, sit or recline somewhere comfortable. {lead}, sit astride his lap, take off your top, and bring your bare breasts close to his face. Put your top back on when you finish.", actor: "woman", recipient: "man", intense: true },
    { id: "trace-low-stomach", concept: "fingertip tracing around lower stomach", title: "Below the navel", min: 1, max: 1, text: "{lead}, slowly trace a wide circle around {partner}’s lower stomach with a fingertip.", seconds: 20 },
    { id: "trace-inner-thighs", concept: "alternating fingertip tracing along inner thighs", title: "Inside lines", min: 2, max: 2, text: "{lead}, trace a slow line up the inside of one of {partner}’s thighs, then down the other. Repeat until the chime.", seconds: 25 },
    { id: "kiss-through-pants", concept: "kiss between legs through pants", title: "Through the fabric", min: 2, max: 2, text: "If {partner} is wearing pants, {lead}, kiss them gently between the legs through the fabric until the chime. If they aren’t wearing pants, pass this card.", intense: true, seconds: 20 },
    { id: "pants-kiss-five", concept: "penis kisses through pants with five kiss stopping cue", title: "Five more", min: 2, max: 2, text: "If {partner} is wearing pants, {lead}, kiss his penis through the fabric. If he gets hard, give exactly five more kisses, then stop. Otherwise, stop at the chime. If he isn’t wearing pants, pass this card.", recipient: "man", intense: true, seconds: 25 },
    { id: "pants-kiss-oral", concept: "penis kisses through pants escalate to oral", title: "Past the fabric", min: 3, max: 3, text: "If {partner} is wearing pants, {lead}, kiss his penis through the fabric. If he gets hard and wants you to continue, take it out and suck the tip for the time remaining. If he isn’t hard yet, keep kissing through the fabric until the chime. If he isn’t wearing pants, pass this card.", recipient: "man", intense: true, seconds: 30 },
    { id: "oral-stop-start", concept: "oral stimulation with two pauses", title: "Stop and start", min: 2, max: 2, intense: true, text: "{lead}, give {partner} oral sex. Pause twice for a full breath before starting again.", seconds: 30 },
    { id: "oral-pressure-scale", concept: "oral pressure chosen on a three point scale", title: "Pick the pressure", min: 2, max: 2, intense: true, text: "{partner}, choose light, medium, or firm pressure. {lead}, use that pressure for oral sex until the chime.", seconds: 25 },
    { id: "oral-receiver-signal", concept: "oral stimulation guided by a finger tap", title: "The signal", min: 2, max: 2, intense: true, text: "{lead}, start giving {partner} oral sex slowly. When they tap your shoulder, hold the same rhythm until the chime.", seconds: 30 },
    { id: "oral-kiss-return", concept: "oral interrupted by a kiss on the mouth", title: "Come back up", min: 2, max: 2, intense: true, text: "{lead}, start with oral sex, pause halfway to kiss {partner} on the mouth, then return to oral until the chime.", seconds: 30 },
    { id: "oral-tongue-pattern", concept: "receiver chooses tongue pattern before oral", title: "Lines or circles", min: 2, max: 2, intense: true, text: "{partner}, choose short strokes or small circles. {lead}, use that tongue movement for oral sex until the chime.", seconds: 25 },
    { id: "oral-featherweight", concept: "light tongue only oral stimulation", title: "Featherweight", min: 2, max: 2, intense: true, text: "{lead}, give {partner} oral sex using only light brushes of your tongue. Let them show you where it feels best.", seconds: 20 },
    { id: "oral-hand-still", concept: "oral with a stationary hand on the hip", title: "Steady anchor", min: 2, max: 2, intense: true, text: "{lead}, rest one hand still on {partner}’s hip while giving them oral sex. Let that hand stay in place until the chime.", seconds: 25 },
    { id: "hand-fingertips", concept: "light external genital touch using fingertips", title: "At your fingertips", min: 2, max: 2, intense: true, text: "{lead}, stimulate {partner} externally with only your fingertips. Ask them to choose one small spot to focus on.", seconds: 25 },
    { id: "hand-one-finger-circle", concept: "single finger external circles with direction reversal", title: "Change direction", min: 2, max: 2, intense: true, text: "{lead}, use one finger to make small circles on a spot {partner} chooses externally. Halfway through, reverse direction.", seconds: 30 },
    { id: "hand-lift-reset", concept: "external strokes broken by lifting hand", title: "One stroke at a time", min: 2, max: 2, intense: true, text: "{lead}, give {partner} three slow external strokes, lift your hand entirely for one breath, then repeat.", seconds: 25 },
    { id: "hand-counted-beats", concept: "external strokes timed to an audible count", title: "On the beat", min: 2, max: 2, intense: true, text: "{lead}, touch {partner} externally in time with their count. Let them speed the count up or slow it down once.", seconds: 25 },
    { id: "hand-two-textures", concept: "alternate palm and fingertips externally", title: "Palm to fingertips", min: 2, max: 2, intense: true, text: "{lead}, alternate a broad stroke with your palm and a light stroke with your fingertips. Ask {partner} which they want next.", seconds: 30 },
    { id: "hand-over-hand", concept: "receivers hand rests on givers hand during external stimulation", title: "Hand over hand", min: 2, max: 2, intense: true, text: "{lead}, start touching {partner} externally. {partner}, rest your hand over theirs and guide it without speaking.", seconds: 25 },
    { id: "hand-no-travel", concept: "stationary external touch with changes in pressure", title: "Keep your place", min: 2, max: 2, intense: true, text: "{lead}, let {partner} pick an external spot to touch. Keep your hand in that spot and vary only the pressure until the chime.", seconds: 20 },
    { id: "underpants-lap-facing", concept: "strip to underwear lap sit facing partner", title: "Face to face", min: 2, max: 2, intense: true, text: "{partner}, sit down. {lead}, strip down to your underpants and sit on their lap facing them. Grind slowly if you both want to.", seconds: 30, actor: "woman" },
    { id: "underpants-lap-away", concept: "strip to underwear lap sit facing away", title: "Back to you", min: 2, max: 2, intense: true, text: "{partner}, sit down. {lead}, strip down to your underpants, then sit on their lap facing away from them. Grind if you both want to.", seconds: 30, actor: "woman" },
    { id: "mutual-oral-sixty-nine", concept: "simultaneous oral in sixty nine position", title: "69", min: 3, max: 3, intense: true, text: "{lead} and {partner}, get into a comfortable 69 position and give each other oral sex until the chime. Pause if either of you wants to stop.", seconds: 30 },
  ];

  const validate = (catalog = cards) => {
    for (const key of ["id", "concept"]) {
      const used = new Set();
      for (const card of catalog) {
        const value = card[key]?.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
        if (!value || used.has(value)) throw new Error("Missing or duplicate " + key + " on " + card.id);
        used.add(value);
      }
    }
    for (const card of catalog) {
      const validRange = Number.isInteger(card.min) && Number.isInteger(card.max) &&
        card.min >= 0 && card.max < levels.length && card.min <= card.max;
      if (!validRange || !card.title || (card.kind ? !["touch", "sex"].includes(card.kind) : !card.text) ||
          (card.requires && !["blindfold", "oil", "drinks"].includes(card.requires)) ||
          (card.fallback && !["hand-slow", "hand-choice", "oral", "internal-slow", "internal-choice"].includes(card.fallback)) ||
          (card.actor && !["man", "woman"].includes(card.actor)) ||
          (card.recipient && !["man", "woman"].includes(card.recipient)) ||
          (card.effect && card.effect !== "layer-off") ||
          (card.seconds !== undefined && (!Number.isInteger(card.seconds) || card.seconds < 1))) {
        throw new Error("Invalid card " + card.id);
      }
    }
  };

  return { levels, cards, locations, sexLocations, positions, durations, validate };
})();
