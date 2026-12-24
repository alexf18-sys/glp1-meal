# Saved-history tests

`history.test.js` opens the built site in Chromium and checks that plans, favorites, grocery ticks and sync survive real life: missed days, sessions and logs recorded twice, late logs, time zone changes, clock changes, wrong device clocks, two open tabs, save collisions, changes made apart on two devices, and damaged data. `fake-history.js` makes up the history. GitHub and claude.ai are simulated, so nothing real is read or changed.

Run from the repo root, with Playwright installed:

    node .github/tests/history.test.js              # everything
    node .github/tests/history.test.js time zone    # only tests whose name contains these words

Set `APP_ROOT` to test a build in another folder.
