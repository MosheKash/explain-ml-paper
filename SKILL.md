---
name: explain-ml-paper
description: 'Explain a difficult ML paper or model with an interactive web page (one running everyday analogy, step-by-step animated diagrams, playable demos, hover definitions, line-by-line code, quiz) plus two exact TikZ figures (overview and fully detailed), then answer follow-up questions and review the user''s notes. Every module is shown as a function: what it takes, gives and why it is there, down to the official PyTorch code, for a reader who knows only basic ML, CS and math. Use whenever the user wants to understand, draw, diagram, visualize, explain or break down the architecture, training procedure, loss, or inference / sampling / planning / decoding of any ML paper or model (transformers, diffusion, world models, GNNs, RL, VAEs, MoE, CNNs, ...), e.g. "draw me a tikzpicture of this architecture", "explain how this model works step by step", "make an interactive explainer of this paper", "help me go through this paper", even if they do not say "TikZ", "page" or "figure".'
---

# Explain an ML paper, step by step

The goal is an explanation the reader can play with and study on its own and come away understanding the method exactly: what
goes in, every transformation, what each part can see, how the loss is built, how training updates the
weights, and how the trained model is used. The reader knows basic ML, CS and math and nothing else, so
every term used must be explained where it is met. An interactive page carries the story and the hands-on
understanding; two figures carry the complete, exact reference.

## 0. The cornerstone: every module is a function from inputs to outputs

Every neural network, and every part inside it, is a function that maps some inputs onto some desired
outputs. This is how the reader understands a method, so the explanation is built around it.

**Start with the outermost function, written as a formula.** Before any mechanism, state what the whole
trained model is a function *of* and what it should produce, as one line of math with every symbol defined:

  f(x₁, x₂, …, x_k) → y

and say **where the desired outputs come from**: what supplies the target y for each training input (human
labels, another pipeline or model that produced them offline, later frames of the same data, a reward, the
input itself for an autoencoder). The training data is a set of pairs (inputs, target y), and training
chooses f's weights so that f(inputs) ≈ y. If the method has several trained functions (stages, separately
trained parts), write one such formula per function, each with its own target source. The deployed function
(what runs at test time) gets its own formula too, especially when it differs from the trained one (a
module dropped, an output fed back in, a search wrapped around f). Put these formulas at the top of section
0 of the detailed figure and at the top of the overview, and repeat them in the hand-off reply.

Then, for **every module and every submodule** (a whole model, an encoder, one layer type, a head, a
quantizer, a loss, a sampler, a planner, even a non-learned step like patchify or argmax), state what it
**takes**, what it **gives**, and **why it is there**:

- **Words first, symbols second.** "x maps to y" explains nothing. Say what the thing *is* in everyday
  words ("the 64 squares of the current image, one vector each"); add the symbol and shape only as a small
  grey aside after the words, for readers who want to match it to the paper. Never write a symbol alone.
- **Takes**: each input in words (plus the aside).
- **Gives**: each output in words (plus the aside).
- **Why**: one plain sentence on what job this part does for its parent, and what would go wrong without
  it. For a trained module, also say what teaches it: its own target, or "nothing directly: it learns
  through the loss of <parent>". For a non-learned step, say it is a fixed rule.
- **Hidden inputs**: anything else the function reads, such as conditioning, masks, time-step embeddings,
  positional codes, or frozen weights. An input missing from the signature confuses the reader more than any
  missing detail.

Show the **structure**, not a list. A function contains parts, and the parts are chained: what one gives
is what the next takes. The reader must see the parts *inside* their parent, in data-flow order, so the
chain visibly adds up to the parent's inputs and outputs (and any extra input, such as a skip connection
or conditioning, visibly enters from outside the chain). Keep it to the parts a reader needs to follow the
idea, at most ~6 per parent: fold plumbing (a reshape, a norm, a single linear layer) into the card of the
part it serves, and leave the full detail to the step-by-step sections.

This shows up in the interactive page (§6) and in five places of the figures, described in the sections below: the **module map** section (§2), the
**code map** section (§2, the same functions drawn as the real PyTorch code), the in → out line on every box
(§3), the overview's in → out labels (§2), and the I/O check before hand-off (§5).

Three deliverables. The first two are standalone TikZ `.tex` files compiled to PDF + PNG:

1. **Overview** (`<name>_overview.tex`): the big picture in about 10–15 boxes, typically one small row for
   training and one for inference. No hyperparameters. A reader should grasp the idea in 10 seconds.
   Every module box still shows its signature in short form under the name, e.g. `image → d-dim vector`,
   and every arrow carries the name of the tensor it carries.
2. **Detailed** (`<name>.tex`): every step explicit, sized for accuracy, not compactness. It may be very
   large (a tall single page is fine). It always includes the **code map** (§2, section C) whenever code
   exists, official or a faithful reimplementation; if none exists, say so in the figure and draw the
   paper's pseudo-code or equations as the closest equivalent.

3. **Interactive page** (`<name>_page.html`, §6): one self-contained HTML file that tells the same facts through one
   running everyday story, with animated step-by-step diagrams, demos the reader can break, hover definitions, the code
   line by line and a short quiz, and with both figures embedded.

Make all three by default. If the user asks for only one ("just a TikZ figure"), make only that.

`assets/examples/` holds one worked set (a latent world model, LeWorldModel): both figures and the page source
(`leworldmodel_page.src.html`). Use it as a reference for
visual style, layout technique and level of detail only. Its sections (frames, actions, CEM planning) are
specific to that paper; derive each new paper's sections from that paper's own method. Start the detailed
figure from `assets/template_detailed.tex`, which holds the shared styles.

## 1. Gather the facts first (paper and code)

Read the paper in full (`pdftotext -layout paper.pdf out.txt`, then grep for the method's nouns plus: loss,
objective, mask, attention, layers, heads, dimension, batch, steps, schedule, appendix, algorithm,
pseudo-code, hyperparameters). Then read the official code if it exists (repo link in the paper; fetch the
model, module and training files). A step-by-step figure exposes every vague spot in a paper, and the code
usually settles it. Check these explicitly, because they are where first drafts go wrong:

- **Exact inputs and targets of each loss**: which elements are context vs target, any shift/offset, any
  input that is computed but never used.
- **Visibility**: what each token/position/node can attend to or aggregate from (causal, bidirectional,
  windowed, neighbourhood), and *all* the information each position carries (e.g. a token plus a
  conditioning signal), not just the obvious one.
- **Gradient flow**: `detach`, `no_grad`, stop-gradient, EMA/target networks, frozen pretrained parts.
- **Reductions**: how each loss goes from per-element to one number, and over which axes.
- **Conditioning**: how extra inputs enter (concatenated token, cross-attention, AdaLN/FiLM, added embedding,
  classifier-free guidance).
- **Inference**: what is sampled, decoded, optimized or searched; the score or cost; what is returned; how
  many steps; what differs from training (dropout off, teacher forcing off, a sampler instead of a loss).
- **Concrete sizes** for one named setting (input size, widths, depths, heads, sequence/step counts, batch
  size, schedule values).
- **Every module's signature** (§0): read each `forward()` (or equivalent) for its arguments and return
  values and the shapes going in and out. Write a module tree in your notes, e.g.
  `Model(x)→y = Head(Body(Stem(x)))`, with one signature line per node, before you draw anything. Modules that
  return several things (a loss plus logits, codes plus indices plus a commitment loss) are where readers get
  lost, so list every return value and where each one goes.
- **The code itself, for the code map** (§2 C): for every `nn.Module` class the method uses, read
  `__init__` and `forward` in full. Record each attribute's name and constructor call
  (`self.norm1 = nn.LayerNorm(dim, elementwise_affine=False)`), init overrides (zero-init, custom init),
  every functional call and its flags (`F.scaled_dot_product_attention(..., is_causal=True)`), tensor
  operations (`chunk`, `cat`, `rearrange`, masking, indexing like `[:, -1:]`), loops over sub-blocks,
  `detach`/`no_grad`, train-only or eval-only branches, and the concrete argument values passed in by the
  training config. Also read the training step (where the loss is computed) and the inference loop. Note
  which files you did *not* read, so the figure can mark those parts as unchecked.

When paper and code differ, draw the code's version and note the difference in small grey text. Cite
sections and files in a source line. If a detail can't be verified, say so in the figure rather than guess.

## 2. Structure of the detailed figure

Derive the sections from the method. A typical layout, top to bottom:

**0. Why this design (read first).** Short paragraphs with bold lead-ins: what problem the model solves;
why the obvious approach falls short; the core idea; the main difficulty or failure mode the design must
avoid; how earlier work handled it; this paper's answer and what it buys. Beside it, one or two mini
drawings (the core idea in miniature; failure vs healthy behaviour). Without this section a newcomer sees
mechanics but not the point.

**M. Module map: the parts and how they fit (right after section 0).** A diagram, not a table. Draw
each learned function (each stage, each separately trained model) as one large **frame**:

- At the top of the frame, in plain sentences: the function's name, **its job** (what it is for, in
  everyday words), and **what teaches it** (where its desired output comes from).
- On the frame's left, an input box saying in words what comes in; on its right (or at its end), an
  output box saying in words what comes out and where it goes next (the robot, the next stage, a loss).
- Inside the frame, its parts as **cards** in data-flow order, joined by arrows. A part that has
  important parts of its own is a smaller nested frame with its own one-line job (e.g. "Encoder: which
  action turned *now* into *later*?"). Each card has four short lines: **name** (with the step numbers
  where it is drawn in detail), **takes** (words, then the grey symbol/shape aside), **gives** (same),
  **why** (its job for the parent, and what teaches it). Colour the card by role (trained / fixed / loss).
- The loss sits inside the frame as a card, with the target arriving from its source (an input copy, or
  another function's frame) so the reader sees what the output is compared with.
- Draw how the frames connect: one function's output becoming another's labels, weights carried from one
  stage to the next.

Write it for someone reading it before any of the step-by-step sections: no undefined symbols, no shapes
without words. Template macros: `\card` and the `card`/`frame` styles.

**A. Training, step by step.** Numbered steps, one row per step. Pick the unit that repeats in this method
(token, time step, frame, patch, node, diffusion step, layer, expert) and draw a **small concrete instance**
of it as columns (e.g. 4 tokens, 3 nodes, 2 denoising steps), so every tensor is a visible node with its
shape. Show: inputs → each module → each intermediate; unused inputs greyed and dashed with "not used";
targets as dashed copies next to the predictions ("copied from Step k") instead of long crossing arrows;
one compare box per prediction; the reduction to a single loss number with the axes named; each auxiliary
loss or regularizer broken into lettered sub-steps (a), (b), …; finally the total loss and which modules the
gradient updates. Draw any attention/aggregation pattern as a small shaded matrix or graph whose labels name
everything each cell carries.

**B. Inference, step by step** (generation, sampling, decoding, planning, retrieval: whatever the paper
does). Same style. Unroll iterative procedures explicitly (draw the steps as a chain, not "×K") and draw
loop-back arrows for iterations and outer loops. Make the differences from training explicit.

If the paper has more phases (pretraining, fine-tuning, distillation, RL loop), give each its own lettered
section.

**C. Code map: the PyTorch code, drawn (always, when code exists).** The reader should be able to
understand the implementation completely without opening the code. Draw it as nested frames:

- **One frame per `nn.Module` class**, titled with its real signature, e.g.
  `ConditionalBlock.forward(x, c) → x`, plus one plain line on what the paper calls it and where it is drawn
  conceptually ("this is AdaLN-zero, Step 7 / panel A2"). Start with the outermost class (the whole model,
  or the training step) and nest downwards: a box for a sub-module that has its own frame says "drawn
  below" and shares that frame's border colour.
- **Inside a frame, one box per operation in `forward` order**, labelled exactly as in the code: the
  attribute name and its torch class with the arguments that matter (`norm1: nn.LayerNorm(192, no affine)`,
  `to_qkv: nn.Linear(192, 3·1024, bias=False)`), functional calls with their flags, and tensor operations
  written as code (`x * (1 + scale) + shift`, `.chunk(6, dim=-1)`, `x[:, -1:]`). Under every box, a short
  green plain-English line saying what it does ("every number of the token to mean 0, spread 1"). Use
  typewriter font for code, the usual sans for words.
- **Show the data flow like the conceptual sections:** arrows labelled with tensor names and shapes
  `(B,T,d)`, residual adds as `+` nodes with the skip drawn explicitly, every extra input (conditioning,
  masks, position tables) entering visibly, loops (`for blk in self.layers`) as "× N" with the body drawn
  once in its own frame, and init quirks, `detach`/`no_grad` and train/eval differences as small grey or
  red notes on the box they affect.
- **Never leave a paper-level name as if it were one PyTorch call.** When the paper names a mechanism
  (AdaLN, FiLM, GQA, RoPE, a VQ codebook, a "projector"), state which torch pieces implement it, e.g.
  "AdaLN is not one module: `nn.LayerNorm` (no affine) + `nn.SiLU` + `nn.Linear` + two tensor ops".
- **Also draw the code paths that are not modules:** the training step (forward pass → each loss term →
  how they are combined → `backward`), and the inference loop (what is fed back in, which output index is
  kept, the window or cache).
- **Classes whose code you did not read** get a dashed box: "not checked: defined in `<file>`".

Place it after the step-by-step section it details (usually after A, or after a zoom panel on the key
module), and cross-reference both ways: each code frame names its Steps, and the conceptual box for that
module says "code: section C".

In A and B, when the same module is used differently in different phases (e.g. teacher-forced in training,
autoregressive at inference; the decoder only used in training), say how its signature changes: which
inputs are now its own earlier outputs, and which outputs are now discarded.

**Symbol key.** Every symbol, one plain line each, with its concrete value.

**Glossary.** Every technical term the figure uses, in plain words, grouped (e.g. building blocks / training
/ math or statistics / inference). Add mini-diagrams for the 2–4 least obvious mechanisms. Before finishing,
scan the figure for any term a basic-ML reader would not know and make sure the glossary covers it.

**Legend + sources** at the bottom.

## 3. Four text layers on every step

Each step row carries four kinds of text, always in the same place, so the reader knows where to look:

- **Left column**: bold "Step k · short title" plus a green italic plain-English sentence saying what
  happens and why.
- **Centre**: the diagram. **Every module box carries its I/O line** (template macro `\io{in}{out}`, shown in
  blue-grey as `in: … → out: …`; words first, symbol and shape after, e.g. `in: current image x_t → out: 64
  tile vectors p_t (B,64,1024)`) under the module name, plus, where it helps, a short
  green italic line. Every arrow into or out of a module is labelled with, or ends at, the tensor node it
  carries, so no input or output is left implicit.
- **Right column**: grey exact specification (sizes, hyperparameters, tensor shapes like `(B, T, d)`,
  code-level facts).

Plain-English lines say what the thing *does* in everyday words. Define every symbol at its first
appearance, not only in the key: one unexplained symbol confuses a reader more than any missing detail.

## 4. Layout technique (what keeps a big TikZ figure clean)

- Use `x=1mm, y=1mm` and **absolute coordinates** on a grid: fixed column centres (`\def\xa{60}` …), one y
  value per step, left label column at x≈−14, spec column at x≈208. Relative positioning drifts in figures
  this size.
- Put sections in `scope`s with `yshift` so each can be moved as a block.
- Route arrows explicitly with `-|` / `|-` and waypoints; never let an arrow pass through a box or its text.
  Prefer a dashed copy of a tensor over a long arrow across the figure.
- Avoid style names that clash with TikZ keys (`step` is built in; the template uses `stp`).
- Put `\sffamily` in every `font=` key (`font=\sffamily\footnotesize`); `font=\footnotesize` alone falls
  back to serif.
- Inside italic text, emphasize with `\textbf{}`, not `\emph{}` (which turns it upright).
- Colours by role: trained (blue), not learned (grey), loss/cost (pink), loops/execution (red), plain English
  (dark green), unused (light grey). Keep the legend in sync.

## 5. Build and inspect (always look at the render)

Run `bash <skill-dir>/scripts/build.sh <file.tex> [dpi]`. It runs pdflatex, renders a PNG next to the PDF,
removes the build files, and prints the first LaTeX error with context if compilation fails.

**I/O check.** Go through every module box in both figures and confirm that (1) it has an I/O line, (2)
each input it lists arrives by an arrow or a dashed copy, (3) each output it lists leaves to a consumer or is
greyed as "not used", (4) it has a card in the module map whose takes/gives/why are in words, (5) the children's chained signatures match the
parent's, and (6) its code-map frame exists, names real attributes and classes from the code, and its
boxes chain to the same inputs and outputs as the conceptual box (or the frame is marked "not checked").

Then **read the PNG** and check for overlapping text, arrows through boxes, labels on lines, text running
into the next row, serif fallbacks, and arrows with no source. For dense regions render a zoomed crop:
`pdftoppm -png -r 200 -x X -y Y -W W -H H -singlefile file.pdf crop`. Fix and rebuild until clean; expect
two or three rounds. Don't report the figure as done before you have looked at it.

## 6. The interactive page

Read `references/interactive_page.md` before starting it: how to find the story, the section order, how to choose demos,
and the component reference. In short:

- Start from `assets/page_template.src.html` after the figures are right, reusing their facts and step numbers.
- **One running analogy for the whole paper**, with a "who is who" table and an honest "where the story breaks". Keep it
  beside the plain-words and exact lines, never in place of them.
- Training and inference are **steppers**: the diagram builds up step by step, and each step has plain words, the story
  and the exact specification (the figure's text layers).
- The module map and code map of §2 appear as nested cards with "follow one thing through the model" buttons and as real
  code lines with plain English beside them.
- **Two to four demos that run the real maths at toy size** and let the reader cause the failure the design prevents.
  Verify the toy's behaviour before building around it, and label what is a toy.
- Every technical term is a hover / tap definition and sits in the searchable glossary.
- Build with `scripts/build_page.py`, then run `scripts/check_page.cjs`, fix everything it lists, and read the
  screenshots before reporting it done.

## 7. Hand-off

Tell the user where the page and both figures are (the page first: it is the place to start), say the analogy in one
sentence and what each demo shows, summarize each section in a few bullets, and list any paper-vs-code
discrepancies or unverified details. Put the module tree in the reply as a compact text list
(`Module: inputs → outputs; trained to …`), so the reader can see the signatures without opening the figure,
and the code tree as a second compact list (`Class.forward(args) → returns: attr: torch class → … `), so the
reader can see how the code is built without opening either the figure or the code.

## 8. Going through the paper together (follow-ups)

The page and figures are the start of a study session, not the end. When the user asks follow-up questions:

- Start from the signature: name the module(s) the question is about, their inputs and outputs, and what
  they are trained to map. Then explain the mechanism.
- Answer in plain words, anchored to the figure's step numbers, with a tiny worked example or table when a
  mechanism is confusing (e.g. which position sees what and predicts what).
- Reuse the page's story when it helps, and say where it stops holding. If a question needs a "what if", offer a small
  demo for the page.
- If a question reveals that the figure was misleading or incomplete (a missing input, an undefined symbol,
  a hidden mechanism), say so plainly and offer to fix the figure and the page; then fix both and rebuild.
- If asked whether the explanation fits their background, audit it honestly: list the terms that are used
  but not explained, and propose additions.

When the user shares their own notes on the paper, review them against the paper and code: say what is
right, list statements that are wrong (with line references and a corrected version), list what is
missing in priority order, flag broken links or missing images, and give a per-section rating with an
overall score if they ask for one. On later versions, say what improved and what is still open.
