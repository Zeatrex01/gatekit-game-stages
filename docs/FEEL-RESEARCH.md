# Design evidence behind FEEL.md

These are case studies and scoped findings. The stage sequence, diagnostic examples and
comparison protocol are GateKit recommendations. None of the studies validates GateKit itself.

## What happens in one action

1. [Pichlmair & Johansen, Designing Game Feel](https://arxiv.org/abs/2011.09201).
   Their survey of over 200 sources groups work into physicality, amplification and support.
   Diagnose an inconsistent rule, an unclear result and a missed intention separately.
2. [Nintendo, Iwata Asks: Splatoon](https://iwataasks.nintendo.com/interviews/wiiu/splatoon/0/2/).
   A painted wall gained a purpose when an ink creature could climb it. Start from either a
   visible effect or a rule and test the capability players predict. This is a design account.
3. [Celeste & Forgiveness](https://www.mattmakesgames.com/articles/celeste_and_forgiveness/index.html).
   Brief grace after an edge, queued early jumps and small corner corrections protect intended
   actions. Compare missed and unintended actions rather than copying another game's timing.
4. [Jay Hosfelt, Animation Prototyping for Games, GDC, PDF](https://media.gdcvault.com/GDC2014/Presentations/Hosfelt_Jay_Animation_Bootcamp_Animation.pdf#page=28).
   Test the meaning and responsiveness of movement early and isolate variables. Check if the
   pose needs another cue before investing in final art.
5. [Housemarque, Returnal UX](https://blog.playstation.com/?p=348960).
   A rising sound communicates charge progress. A distinct sound and prioritized haptic signal
   mark readiness. Separate continuous state from a discrete transition. Provide muted equivalents.
6. [Developer analysis of God of War](https://blog.playstation.com/2022/10/04/game-developers-explain-what-makes-god-of-war-2018s-combat-tick/).
   Developers describe how restrained shake and a readable field of view can coexist with weight
   communicated through animation and layered audio. This is practitioner interpretation.
7. [The effects of juiciness in an action RPG](https://doi.org/10.1016/j.entcom.2020.100359).
   In one action RPG experiment (3,018 participants, four conditions), no added feedback and
   extreme feedback underperformed medium and high settings on several outcomes including play
   time and performance. No universal preset follows. Test both clarity and overload.

## What changes over time

8. [Ryan, Rigby & Przybylski, The Motivational Pull of Video Games, PDF](https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf).
   Four studies relate competence and autonomy to enjoyment. The multiplayer survey also links
   relatedness with future play. Explore relevant motives, not a compulsory social layer.
9. [Wirth et al., The development of video game enjoyment in a role playing game](https://pubmed.ncbi.nlm.nih.gov/23363226/).
   Enjoyment rose over several sessions in a longitudinal RPG study (62 people). Exploration,
   competence and suspense/resolution were among predictors. Do not equate initial reaction with
   later enjoyment, or later enjoyment with measured return.
10. [Lomas et al., Is Difficulty Overrated?](https://research.tudelft.nl/en/publications/is-difficulty-overrated-the-effects-of-choice-novelty-and-suspens/).
    Three educational game experiments spanning over 20,000 sessions found different motivation
    patterns for chosen and assigned challenge. Moderate novelty worked best in the novelty test.
    Test choice and novelty separately. This evidence does not prescribe retention targets.
11. [Mike Booth, The AI Systems of Left 4 Dead, PDF](https://steamcdn-a.akamaihd.net/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf#page=81).
    Its director varies buildup, peaks and relief. Plan contrast at the encounter scale as well
    as inside a single action. Calm games may benefit from stability instead.
12. [Pleasure to play, arousal to stay](https://pubmed.ncbi.nlm.nih.gov/21875354/).
    Immediate and three-week preferences had different predictors in this study. Separate what
    players say they prefer, how long they play and whether they independently return.

## Worked decision: pleasant cleanup or chores?

The pitch promises a continuous sweep. The sound currently confirms every individual leaf.
A player slows down at a clean-looking patch. Two explanations compete: the last leaf is hidden,
or the chime makes a partial pickup sound complete. In the same scene keep rules fixed and
reserve the completion chime for an actually cleared patch. Compare hesitation, false finishes
and the ability to keep steering. If the problem survives, test contrast on the last leaf alone.
Do not ship both changes together and guess which helped.

Next offer the same tool in an open area and around benches. Let the player stop after a patch.
If they try a new route, ask what they expected. If they choose the open area again for rhythm,
that also fits the promise. If they want a clean ending, do not turn the activity into a chore.
These are predicted observations, not playtest results.
