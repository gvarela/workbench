# Reachable Controls

Shared reference for every agent that operates a page to prove or test something: `prover`, `test-writer`, `task-verifier`, and `test-reviewer`. A criterion that says a person picks, presses, or opens something holds only when a person could do it. This file is the one place the check is stated; other files link it.

## Why a script's click is not proof

Browser tools can operate a control that nobody can see or reach, and report success:

- **An element click scrolls first.** Playwright's `locator.click()`, and the browser tools built on it, scroll the element into view before clicking, including inside a container with `overflow: hidden`, which a person cannot scroll. An option list that is clipped away entirely can still be "picked".
- **"Visible" does not mean seen.** Playwright's `:visible` and `isVisible()` pass an element that is clipped by its container or covered by another one.
- **Some calls skip the check.** `element.click()`, `dispatchEvent`, `force: true`, and setting a value from script never ask what is under the pointer.

## The check

Make it once for each kind of control a criterion has a person use (one option of a list stands for the list), at each window size the criterion or the plan names, in the state the person meets it: the menu open, the panel open, the row scrolled in.

1. **Open it with the pointer**, as a person would.
2. **Hit test the target before touching it.** Take its box, and ask the page what is at the box's centre: `document.elementFromPoint(x, y)` returns the element, something inside it, or its label. Nothing there, or another element, means the pointer cannot reach it. Do not call a method that scrolls it into view first.
3. **If it is only further down, scroll as a person would**: put the pointer over the page or the list and turn the mouse wheel, then hit test again. A target the wheel brings in is reachable. A target that only a script's scroll brings in is not.
4. **Use it with the pointer at those coordinates** (`page.mouse.click(x, y)`), and check the result the criterion names.
5. **Look at a screenshot taken with the control open**, when you can view images. The hit test covers one point; the picture shows the cut-off label, the list behind a panel, and the field too narrow to read.

A control drawn by something else, such as a hidden checkbox with a styled label, is reached through what is drawn: hit test that. Inside a frame or a shadow root, ask that document or root.

A keyboard route is separate evidence. When the criterion is about the keyboard, use the keyboard; otherwise a working keyboard route does not make up for a control the pointer cannot reach.
