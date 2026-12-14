# explain-ml-paper

A [Claude Code](https://claude.com/claude-code) skill that explains a difficult ML paper or model with an interactive
web page (a running everyday analogy, step-by-step animated diagrams, playable demos, a quiz) plus two TikZ figures:
an overview and a fully detailed one.

## Install

```bash
mkdir -p ~/.claude/skills
git clone https://github.com/MosheKash/explain-ml-paper.git ~/.claude/skills/explain-ml-paper
```

Start a new Claude Code session, then:

```
/explain-ml-paper https://arxiv.org/abs/...
```

Update later with `git -C ~/.claude/skills/explain-ml-paper pull`.

## Requirements

- LaTeX with TikZ (`pdflatex`): builds the figures
- Poppler (`pdftoppm`, `pdftocairo`): converts figures to PNG / SVG
- Python 3: builds the interactive page
- Node + Playwright with Chromium: checks the page for layout errors

macOS: `brew install poppler node && brew install --cask mactex`

Ubuntu: `sudo apt install texlive-latex-extra texlive-pictures poppler-utils nodejs npm`

Playwright (both): `npm i -g playwright && npx playwright install chromium`

## Example

See `assets/examples/` for the figures and page source made for LeWorldModel.
