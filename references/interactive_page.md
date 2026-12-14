# The interactive page

One self-contained HTML file that tells the whole paper as a story the reader can play with. It is where most readers
start; the TikZ figures stay the exact reference and are embedded in it. Read this file before writing the page.

Contents: [What it is for](#what-it-is-for) · [The running story](#the-running-story) · [Sections](#sections) ·
[Choosing demos](#choosing-demos) · [Kit reference](#kit-reference) · [Look](#look) · [Build and check](#build-and-check)

## What it is for

A figure shows everything at once. A page can do what paper cannot: reveal one step at a time, let the reader break the
method and see why each piece is there, and define a word at the moment it is met. Use it for those three things. A page
that only repeats the figure's text in boxes is not worth making.

Facts come from the same notes as the figures (SKILL.md section 1). Write the page after the figures are correct, so
both agree, and fix both when one turns out wrong.

## The running story

Pick **one everyday scene that carries the whole paper**, not a new comparison per section. The reader learns the cast
once and then reuses it. Example: a pool player who jots a short note about the table (encoder), says what the next note
will be after a shot (predictor), is tempted to write the same note every time (collapse), has a coach who forbids that
(SIGReg), and rehearses 300 shots before playing one (CEM).

How to find it: write the method as verbs without any ML word ("shrink, guess, compare, spread out, rehearse"), then look
for a job or game where a person does those things in that order **for the same reasons**. Prefer physical scenes with
something to draw. Test it on the paper's hardest idea first; if the story has nothing to say there, choose another.

- Write a "who is who" table: each element of the story next to the exact thing it stands for.
- Always add **Where the story breaks**: what the comparison gets wrong. An analogy without limits teaches false
  facts, and this is the part experts look for.
- Each step of a stepper has a story line. Leave `story` out where it would be forced.
- A local mechanism that the story cannot carry may get one small analogy of its own (a mixing desk for AdaLN), also with
  its limit.
- The story never replaces the real statement. Plain words and exact facts stand beside it.

## Sections

Follow `assets/page_template.src.html`. Order and purpose:

| Section | Holds |
|---|---|
| First screen | Title, the trained and deployed functions as formulas with the source of the right answers, one moving picture of the mechanism |
| The story | The scene, who is who, where it breaks |
| Why this design | Same content as section 0 of the figure, plus the demo where the reader causes the failure the design prevents |
| The parts | The module map: nested takes / gives / why cards and "follow one thing" buttons |
| Training | Stepper with every step of section A of the figure |
| Inside X | One section per mechanism worth opening: words, small analogy, demo |
| Using it | Stepper for inference, what differs from training, a playable version of it |
| The code | Every class of the code map, line by line; unread classes dashed |
| Results | Finding as the heading, including where the method loses; bars, with figure and table numbers |
| Test yourself | 4 to 6 questions on *why*, each wrong answer explained |
| Full figures | Both TikZ figures, zoomable |
| Symbols and sources | Symbol key, paper-versus-code table, what was not checked, links |

More phases (pretraining, distillation, RL) get a stepper each. Drop a section only if the paper has nothing for it.

## Choosing demos

Two to four demos, each answering a question the reader would otherwise have to take on trust. Pick from the method's
own "what if": remove a loss term, change the one knob that matters, change the number of samples, look through the mask.

- **Run the real maths at a small size** rather than a scripted animation. A 2-number version of the model trained live
  (the collapse demo in the example) convinces; a drawing of it does not. Often 4 inputs, 2 outputs and plain gradient
  steps are enough.
- **Check the toy before building around it.** Run its maths in node at several settings and confirm that it shows the
  effect, and for the right reason. If it does not reproduce the paper's behaviour, fix or drop it; never tune the picture.
- Say beside every demo what is real and what is a toy.
- Report the state in words that change ("Collapsed. The guesses are perfect and every table gets the same note"), so
  the reader knows what they are looking at.
- Start in a meaningful state. Nothing important may depend on finding the right slider.
- Lists and simple chains need no demo.

## Kit reference

`assets/page_kit/kit.js` and `kit.css` are inlined at build time. Pages give data; don't rewrite the components. If a
paper needs something the kit lacks, write it in the page, and move it into the kit when a second paper needs it.

- `Kit.bar()`: top bar from every `section[id][data-nav]`, reading progress, Glossary button. Call it first.
- `Kit.glossary({key:{g:'group',t:'Term',d:'definition'}})`: then write `<dfn data-g="key">word</dfn>` anywhere, also in
  strings given to other components. Mark a term at its first use in each section, not every time.
- `Kit.stepper('#id',{w,h,minw,label,nodes,edges,steps})`
  - node `{id,x,y,w,h,role,t,s,at}`: centre position, title `t`, optional small lines `s` (split with `|`), `at` = the
    step that introduces it. Roles: `learn fixed loss data copy unused frame note`. Default size 110 × 44; give 52+ height
    with one small line.
  - edge `{a,b,t,at,from,to,via,loop,tx,ty}`: sides are chosen automatically; `from:'b:20'` means bottom side shifted 20.
    `via` = corner points, `loop:1` = red, `tx,ty` = label position.
  - step `{t,plain,story,spec,hot}`: the figure's text layers. `hot` overrides which nodes are highlighted.
  - Use `copy` nodes instead of long arrows, as in the figures.
- `Kit.modules('#id',[fn],tensors)`: fn `{name,job,taught,takes,gives,kind,parts}`; a part is a card
  `{name,role,takes,gives,why,uses,makes,steps,side}` or a nested `{name,job,parts}`. `uses` / `makes` drive the follow
  buttons, so fill them for every tensor listed. `side:true` = fed from outside the chain.
- `Kit.code('#id',[cls])`: cls `{sig,file,is,open,unread,lines:[{c,say,shape,role}]}`. Code is escaped; `say` and `is`
  are HTML. Quote the real lines; shortening is fine, inventing is not.
- `Kit.quiz`, `Kit.bars('#id',[[name,value,isThisPaper]],max,unit)`, `Kit.zoom()` for `<div data-zoom="1"><img></div>`.
- Demo helpers: `Kit.canvas`, `Kit.slider`, `Kit.whileVisible`, `Kit.css`, `Kit.gauss`, `Kit.still`.

Use Unicode for maths (ẑ₂, λ, →, ²) and `<i class="v">z<sub>t</sub></i>` for symbols in text.

## Look

The hero takes the story's world: its colours and one object drawn recognisably (a pool table with wood rails and
pockets, not an abstract network). Set that with the five `--field*` / `--accent*` tokens. Role colours (blue trained,
grey fixed, pink score, red loop, green plain English, amber story) never change between papers, so the reader learns
them once. Short sentences, headings that state the point, no emoji icons, no section numbers.

## Build and check

```
python3 -I <skill-dir>/scripts/build_page.py  name_page.src.html  name_page.html
node <skill-dir>/scripts/check_page.cjs  name_page.html  <scratch>/shots
```

The checker opens the page at phone, tablet and desktop width in light and dark, walks every step and quiz button, and
lists: script errors, sideways scrolling, undefined terms, dead links, diagram text that does not fit, arrows through
boxes, overlaps, tiny text. Fix all of them. Then **read the screenshots**, at least every section once on desktop, the
steppers on the phone, and two sections in dark. Screenshots use reduced motion, so also operate each demo once (set the
slider, wait, read its status line). If the checker cannot find Playwright, ask before installing anything; say in the
hand-off if the page was not checked in a browser.
