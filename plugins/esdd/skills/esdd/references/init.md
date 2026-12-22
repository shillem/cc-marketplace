# Init

## Flow

1. **Survey the project:**
   Run the CLI script: `node <skill-dir>/scripts/cli.mjs init --survey`.

2. **Present workflows:**
   Present the workflow choices to the user using their names and descriptions from the output, with `defaultWorkflow` first and marked as the default.

3. **Run init script:**
   Run the CLI script: `node <skill-dir>/scripts/cli.mjs init --create --workflow "<chosen-workflow>"`.

4. **Check for errors** in script output. If `error` field exists, report the error and stop.

5. **Show summary:**

   ```
   **Path**: <path>
   **Workflow**: <workflow>
   ```

6. **Suggest next steps:** `/esdd new <feature>` to plan a change, or `/esdd explore` to think about something first.
