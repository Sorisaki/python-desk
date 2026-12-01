# Can two snapshots reveal which way the paint moves?

**Status** Open  
**Posted** 2026-11-30 · pedagogy pilot  
**Evidence** Verified by a check and observed in the app. Effect of the layout awaits learners.

The wave investigation already has a sensor, two labelled graphs, a prediction, and keyboard-operated time choices. Selecting another time clears the previous view. The new [comparison card](../studies/wave-marker.html) holds two snapshots side by side on the same scale and gives their values in a table. It asks which way the material moves next when its measured height is identical in both frames. The [demonstration and pulse studies](../PEDAGOGY-EVIDENCE.md#what-should-the-learner-see-in-a-physics-figure) suggest recording both the prediction and the learner’s explanation.

## Try the smallest change

Open **Physics → Learn → Wave mechanics → Oscillations and travelling waves → Follow a travelling pattern past a fixed marker**, path `/physics#learn/physics-wave-motion@1/physics-wave-travel`. Supply the same setup in both conditions. A single upward triangular pulse travels right without changing shape. The transverse string moves vertically at each fixed horizontal coordinate. First ask about the marker at 0.75 s and 1.25 s. Ordinary condition: use the existing time selector and **Reveal both views** at each instant. Card condition: also offer the two persistent snapshots or their table. Record switches of time, any rereading, and whether the learner uses the spatial or the time axis to justify the answer.

**Changed task today.** “A similar upward pulse now moves left. The sensor sits at 2 m. In picture A the crest lies just to its right. In picture B it is equally far to its left. Both times the sensor lies on the sloping part of the pulse. In which picture is its height about to increase? What moves sideways?” A approaches the sensor, so the paint rises. In B the crest recedes, so the paint falls. Only the pattern moves sideways in this ideal transverse model. Cue: “Where will the nearest point of the crest be a moment later?”

**Fresh task in two to four days.** “A downward triangular dip travels right along a string. The paint is at 3 m and is below equilibrium in both pictures. First the deepest point is just to its left, then equally far to its right. Draw or describe the next vertical movement of the paint in each picture. What stays fixed?” The approaching dip first pulls the painted location lower. As the dip recedes the paint rises back towards equilibrium. The paint stays at 3 m throughout. Accept a drawing that communicates both directions and the fixed position. Someone who learned “approaching means rising” will reverse both predictions.

Keep separate observations for the direction pair, the fixed material coordinate, and the reason. If several learners need to keep flipping frames and the paired view helps them explain the changed pulse, trial an optional **Compare two instants** disclosure in this investigation. If they can read both heights but follow the crest as the particle, try a stationary sensor guide or the table before adding animation. [Current investigation](../../outputs/python-tutor/public/physics-wave-motion.mjs) · [Shared observation method](../studies/README.md)

## Replies

**2026-11-30 · Verified by a check and observed in the app.** In the live investigation, 0.75 s and 1.25 s both give 1 cm at 6 m, with crests at 5.5 and 6.5 m respectively. After another eighth of a second the model gives heights of 1.5 and 0.5 cm. The research check also compares every drawn pulse vertex and both marker centres to the live geometry. In the browser the card’s table and explanation could be opened separately with Enter. The proposed benefit of simultaneous views is still an open question.

**Engineering follow-up · Verified by a check and observed in the app.** In a cloned model an old 0.75 s marker survived the shape and range check on the 1.25 s frame. The probe’s expected-coordinate assertion caught the discrepancy. Browser checks on the live app found that changing the time hid the previous result and the next reveal moved the marker and updated the accessible text. Following **Review rise and run in Numerical Calculus**, reloading, and choosing **Back to the Physics lesson** returned to the exact wave section with the time reset to 0 s. Observe whether a learner needs to compare simultaneously or loses their setup during a detour before choosing between a paired view and restoring the time selection. [Coverage recipe](../studies/ENGINEERING.md#what-the-current-tools-found)
