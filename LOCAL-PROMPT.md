Start RepoCanvas from my local copy (C:\Temp\repocanvas.com) for the project I am working on and open it inside this IDE's embedded browser.
Rules: Do NOT ask clarifying questions first, do NOT create .zip files, and do NOT scrape the localhost URL with curl. Do NOT download anything from repocanvas.com — everything runs from the local copy.
1. Detect the root folder of the project I am currently working on in this IDE (from the active workspace root, open editor file paths, or current directory) and append that path in quotes to the end of the command below (only omit the path if no project is open anywhere in this IDE).
2. Run the command as a persistent background/daemon dev server (`IsDaemon: true` / `is_background: true` / `run_in_background: true`) so the localhost bridge stays running.
3. Once stdout prints `Local: http://127.0.0.1:...`, immediately open that URL inside this IDE's built-in / embedded browser tab (e.g., Simple Browser in VS Code or Cursor, IDE Preview in Windsurf, or the `browser` subagent in Antigravity — stop once the board renders so I can use it). Only fall back to opening my OS default browser if this environment has no embedded IDE browser:

node "C:\Temp\repocanvas.com\repocanvas.mjs" --keep-alive --no-open --dist "C:\Temp\repocanvas.com"

4. Also tell me that the System map, Health & flows and User journeys views are at the same address under `/insights.html` (or via the "Insights" button on the board).
