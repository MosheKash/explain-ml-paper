# explain-ml-paper

**Give Claude Code an ML paper, get back an interactive explainer you can actually follow.**

A [Claude Code](https://claude.com/claude-code) skill that turns a difficult paper or model into a web page built around
one everyday analogy, plus two exact TikZ figures. It is written for a reader who knows only basic ML, CS and math.

```
/explain-ml-paper https://arxiv.org/abs/2603.19312
```

![Top of a generated page: LeWorldModel explained as a game of pool](assets/screenshots/page.png)

<sub>All images below come from the example in this repo: [LeWorldModel](https://arxiv.org/abs/2603.19312), explained as a game of pool.</sub>

## What you get

### Diagrams you step through

Each step is explained three ways: in plain words, in the story, and exactly.

![Stepping through one training batch](assets/screenshots/training_steps.gif)

### Demos you can play with

Small working versions of the paper's ideas, running in the browser. Here, the planner searches for a good shot:

![The planning demo narrowing its plans round by round](assets/screenshots/planning_demo.gif)

And here you can train a tiny model, then turn off the anti-collapse term and watch it cheat:

![A tiny model trained in the browser](assets/screenshots/training_demo.png)

### The code, line by line

The official PyTorch code in the order it runs, with what each line does and the tensor shapes.

![Annotated training step](assets/screenshots/code.png)

### Two figures

An **overview** that fits on one screen:

<img src="assets/screenshots/figure_overview.png" alt="Overview figure" width="640">

And a **detailed** figure with every module, step, loss and term
([full PDF](assets/examples/leworldmodel_detailed.pdf)). This is how it starts:

![Opening panels of the detailed figure, in the page viewer](assets/screenshots/figure_detailed.png)

The page also has hover definitions for technical terms and a quiz. Afterwards you can ask follow-up questions or have
your own notes reviewed.

## Install

```bash
mkdir -p ~/.claude/skills
git clone https://github.com/MosheKash/explain-ml-paper.git ~/.claude/skills/explain-ml-paper
```

Start a new Claude Code session and run `/explain-ml-paper` with a link, a PDF or a model name. Asking in your own words
works too: "explain how this model works step by step".

Update with `git -C ~/.claude/skills/explain-ml-paper pull`.

## Requirements

| Program | Used for |
|---|---|
| LaTeX with TikZ (`pdflatex`) | building the figures |
| Poppler (`pdftoppm`, `pdftocairo`) | converting figures to PNG / SVG |
| Python 3 | building the page |
| Node + Playwright with Chromium | checking the page for layout errors |

**macOS**

```bash
brew install poppler node
brew install --cask mactex
npm i -g playwright && npx playwright install chromium
```

**Ubuntu**

```bash
sudo apt install texlive-latex-extra texlive-pictures poppler-utils nodejs npm
npm i -g playwright && npx playwright install chromium
```

## Try the example page

```bash
cd ~/.claude/skills/explain-ml-paper
python3 scripts/build_page.py assets/examples/leworldmodel_page.src.html leworldmodel.html
```

Then open `leworldmodel.html` in a browser.
