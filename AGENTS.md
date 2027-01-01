# Repository Guidelines

## Project Structure

QuoteCompare is a static website. Keep the three application files together at the project root.

- `index.html` defines the page structure, summary cards, and table container.
- `style.css` controls layout, price highlighting, and responsive behavior at widths up to 800px.
- `app.js` contains the comparison state, inline SVG icons, event handlers, calculations, and browser storage. Use `render()` for structural changes and `update()` for edits that should preserve input focus.

## Local Development

Run these commands from the project root in PowerShell.

- `Start-Process .\index.html` opens the site in your default browser. No dependency installation, build, or server is required.
- `node --check app.js` checks JavaScript syntax without running the site.

## Coding Style

Match the surrounding indentation, using spaces and one declaration per line in JavaScript. Prefer `const`, use `let` for reassignment, and follow the existing single-quote style. Use camelCase for functions and element IDs, such as `nameAt` and `addVendor`. No formatter or linter is configured.

Keep monetary calculations in integer paise. Format display values with `money()`. Escape user input with `escapeText()` before interpolating it into HTML. Preserve compatibility with the `quotecompare.v1` localStorage key when changing saved data.

## Testing Guidelines

There is no configured test runner or coverage threshold. Run the syntax check and verify these scenarios in a browser using disposable data.

- Enter ₹100 and ₹125. Confirm the cheaper quote wins and the difference shows ₹25 and 25%.
- Add a third vendor, tie the lowest price, and verify both winners.
- Override an item sum, then clear the override. Check blank, negative, and zero prices.
- Reload to verify autosave. Test reset and horizontal scrolling at 375px width.

## Commits and Pull Requests

No Git history is available in this checkout. Use short, imperative commit subjects such as `Fix ranking for incomplete quotes`. Describe the change, link relevant issues, and list checks performed. Include desktop and mobile screenshots for layout changes.