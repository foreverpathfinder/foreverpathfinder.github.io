### 1.10.27

- Smoother with the window or the world map open: quest progress redraws the window at most every 0.3 s, quest chains are worked out once, and the trainer and reagent vendor pins are no longer recalculated on every event.
- A character set with /fp set that no longer exists after an update falls back to automatic detection instead of blocking the guide.
- /fp lang with an unknown language now says so instead of switching to another one; /fp find no longer cuts an accented letter in half; /fp help lists the languages and /fp help itself.
- Reagent vendor pins wait for Questie's zone data instead of failing.
