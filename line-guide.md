# Source walkthrough

## rules.ts

1. A reading holds Unix time in milliseconds, elapsed milliseconds and the HTTP status. We use zero when no response arrives.

2. Keep the warning boundary in one place so the chart and the server agree.

3. Declare a reusable function. TypeScript checks the fields callers supply during type checking.

4. Reject missing, infinite or negative durations. A bad timer must never look like a quick response.

5. Our health contract requires a 2xx response. An error takes priority over speed. Down means this check failed.

6. At exactly 200 ms return slow. Otherwise choose ok for the faster response.

7. End the function. It depends only on the input and the fixed rule.

8. Accept a list of readings. The dashboard supplies its most recent window.

9. Keep successful requests, even if they were slow.

10. Copy the durations and sort numerically. A default text sort would put 100 before 20.

11. Round the 95 percent position up and subtract one because array positions start at zero.

12. Report counts and the nearest-rank 95th percentile. An empty success list gives null, preserving a real zero.

13. Finish the window calculation without changing the original readings.

## probe.ts

1. Share the shape of the result without loading any runtime code.

2. Accept a target and optional deadline. Promise means the reading arrives later.

3. Start a clock for elapsed time that is independent of wall-clock adjustments.

4. Start with the no-response marker. Let allows a later assignment.

5. A refused connection or expired deadline can interrupt the request.

6. Request fresh data, reject redirects and cancel at the deadline. Await pauses this function while other work continues.

7. Wait for the whole small health response. Only use a small endpoint because the body is held in memory.

8. Record the HTTP code after the body finishes. Fetch can return a 503 without throwing.

9. A network failure, redirect or interrupted body leads here.

10. Record a failed check. Zero alone cannot tell you which network error occurred.

11. End error handling and build a reading for either outcome.

12. Stamp the completion time, round the elapsed time and include the status.

13. Resolve the promise with one sample.

## api.ts

1. The API can accept any history provider that supplies readings.

2. Pass in the request and a function that retrieves history. Tests can supply an in-memory list.

3. Extract the path and ignore the query string.

4. Reject writes and tell clients which method the API accepts.

5. Provide a fast demo endpoint for checking the monitor itself.

6. Read the latest rows only when requested. Ask clients to avoid caching old results.

7. Serve the page that contains the React mounting point.

8. Serve only the compiled dashboard script. The database has no file route.

9. Give unknown paths an explicit error.

10. End routing without starting a server. This lets tests call the handler directly.

## core.test.ts

1. Get Bun’s test registration function and its assertion helper.

2. Load the actual domain functions used by the dashboard.

3. Load the request handler so we can test responses without an open port.

4. Bring in the real HTTP timer for the integration test.

5. Generate a test sample with a fixed timestamp and a default successful status.

6. Group examples of the warning boundary and status priority.

7. One millisecond before the limit must still be ok.

8. Equality catches an accidental change from greater-or-equal to greater-than.

9. A slow error counts as failed first.

10. A failed connection can take less than one millisecond.

11. Wrap the call so Bun can observe the error when it runs the function.

12. End the classification test.

13. Exercise the summary separately from the HTTP code.

14. No observations cannot establish a duration.

15. The failed 800 ms call counts as a failure and stays out of the latency statistic.

16. End the statistics test.

17. Check status codes and JSON output without network timing.

18. Construct a request with a known history provider.

19. Decode JSON and verify the complete list.

20. An unknown path should never show the dashboard.

21. A write is outside this read-only contract.

22. Finish the API test.

23. Start an isolated local server and call it over HTTP.

24. Let the operating system choose an unused port. Always reply with a controlled failure.

25. Ensure cleanup also happens if the assertion fails.

26. The client must keep the returned code instead of changing it to zero.

27. This block always runs after the request.

28. Close the listener and any remaining test connections.

29. End cleanup.

30. Finish the integration test.

## store.ts

1. Use the existing authenticated server connection to MongoDB.

2. Keep every sample consistent with the health classifier.

3. Create one rolling history per monitored target.

4. Use a target digest as the document ID to separate unrelated endpoints.

5. Return a promise so the sampler can wait for persistence.

6. Append and keep the newest 120 entries in one atomic document update. Create the history on its first write.

7. No separate cleanup query is needed.

8. Load the dashboard window on demand.

9. Transfer only the last 30 samples in original insertion order.

10. Return an empty list before the first successful write.

11. End the history provider.

12. Count is useful for checking retention independently of the smaller window.

13. Finish the MongoDB adapter.

## learning.ts

1. Borrow the application database. No database address is exposed to React.

2. Import a versioned course pack at startup.

3. Read the seed produced by the build step.

4. Replace the course edition without changing student data.

5. Finish synchronizing the course content.

6. Get identity from the verified session instead of a user-supplied owner field.

7. Route only the learning endpoints.

8. Avoid caching private progress in a shared browser.

9. Each account has separate records for notes, exams, settings and checklists.

10. Deliver the course pack only to a signed-in reader.

11. Look up the active course edition.

12. Report a missing seed rather than inventing an empty course.

13. Send the original lesson and exam data.

14. End catalogue handling.

15. Restore all progress for the active account.

16. Restrict the database query to this owner before reading any rows.

17. Send saved JSON strings keyed by the course control that owns them.

18. End progress loading.

19. Only allow writes to the state endpoint.

20. Reject cross-origin and non-JSON writes.

21. Malformed JSON is invalid input.

22. Block stale tabs if a different person signed in.

23. Accept short control names and serialized JSON only.

24. Require valid JSON before saving.

25. The key is a field value, never an update operator.

26. Update only this account and key. Independent notes cannot overwrite another chapter.

27. Acknowledge only after MongoDB accepts the write.

28. Finish learning storage.

## server.ts

1. Use one driver for accounts, lessons, state and measurements.

2. Load the course importer.

3. Avoid storing a raw endpoint URL in the history key.

4. Require the account guard before serving history.

5. Bring in the SQLite storage factory.

6. Share the measurement function with the course preview.

7. Use a configured small health endpoint or start with our own demo route. Only set this to a service you control.

8. Read an optional private server URI or default to the local pulsewatch database.

9. Choose history using this target’s digest.

10. Prepare the account indexes before listening. Stop if authentication cannot start.

11. Populate the curriculum before the first request arrives.

12. Limit incoming bodies to 512 KiB and send requests through the guard on the loopback interface.

13. Print the dashboard address once the server is listening.

14. Define a background sampling task that keeps working with the browser closed.

15. Repeat until the terminal process stops.

16. Finish one request before starting another to prevent overlap.

17. Commit the sample and prune history together.

18. Wait two seconds after completion. A slow request increases the interval between samples.

19. Return to the top of the loop.

20. End the sampler definition.

21. If storage fails, show the error and stop so the terminal cannot silently present an inactive collector.

## guide.ts

1. Share the measured status with the retrieval system.

2. Keep a tiny labelled training set. Each pair contains a typical duration and an HTTP code.

3. This example represents a small delay.

4. A long successful request points to a different first investigation.

5. A 503 suggests checking service availability.

6. A 500 suggests checking server logs.

7. A missing response has several possible explanations.

8. End the case library. These are examples, not verified root causes.

9. Use one-nearest-neighbour retrieval to choose a suggested next check.

10. Let the fixed rule decide whether a warning exists.

11. A successful fast request needs no incident suggestion.

12. Require the same HTTP code before comparing durations.

13. Abstain when there is no example for this code.

14. Measure the absolute gap in milliseconds. The type means one element of the case list.

15. Sort a fresh list from closest to farthest and choose the first match. A tie keeps the original order.

16. Cite the source case so someone reviewing the advice can find it.

17. Finish the local recommendation. It uses no external model or key.

## system.test.ts

1. Register tests with Bun and load its assertion functions.

2. Load the same SQLite implementation as the real server.

3. Import the case retriever.

4. Test with a real local MongoDB instance.

5. Check the window and target isolation.

6. Use only the designated test server.

7. Generate a fresh temporary database name.

8. Select the first service.

9. Release temporary resources even on a failed assertion.

10. Insert more measurements than the retention limit.

11. Verify the retained window.

12. Ask for the API window.

13. Confirm the smaller display limit.

14. Check the oldest visible measurement.

15. Verify insertion order.

16. A second target starts with no readings.

17. Remove only this test database.

18. Allow enough time for slower development machines.

19. Test the suggestion and the refusal paths.

20. Supply a fixed timestamp for repeatable examples.

21. A fast 200 response should not trigger an incident.

22. A small delay retrieves the baseline check.

23. A much longer delay selects a different neighbour.

24. An exact status match takes precedence over latency.

25. An unseen response must not inherit an unrelated suggestion.

26. End the retrieval test.

## Panel.tsx

1. React draws the display. State remembers data and an effect starts and stops polling.

2. Use the same rules and boundary as our tests.

3. Retrieve a suggested next check for the newest reading.

4. Accept an asynchronous source of readings. This keeps the display independent of where samples come from.

5. Start with no data and keep the last good list between updates.

6. Remember whether the learner paused the display.

7. Separate a dashboard connection problem from a failed target check.

8. After mounting or changing the source, start a new polling session.

9. Do no work while paused.

10. Track whether this session still owns the display.

11. Keep the next timer handle so cleanup can cancel it.

12. Define one fetch and render cycle.

13. Handle a disconnected dashboard without losing previous observations.

14. Wait for the history provider to return its list.

15. Replace the display and clear an earlier error only if still active.

16. Mark old results as stale when this request fails.

17. Schedule another poll after completion so refreshes cannot pile up.

18. End one refresh cycle.

19. Perform the first read immediately.

20. Cancel future polling and ignore any response that finishes after cleanup.

21. Reset the effect whenever the source or pause state changes.

22. Read the newest point safely. An empty list gives undefined.

23. Compute window counts and the successful-request p95.

24. Give the plot at least 300 ms of height so the warning line is always visible.

25. Convert a duration into vertical pixels. Bigger durations appear higher.

26. Use one shared palette for bars and the status label.

27. Only classify when a reading exists.

28. Open a dark chart panel with enough contrast for the numbers.

29. Put the stream status and control on opposite sides.

30. Explain whether these values are fresh or held.

31. Toggle the display without stopping the separate Bun server.

32. Close the status row.

33. Show duration, classification and HTTP result or a clear empty state.

34. Create a responsive plot with a fixed coordinate system.

35. Draw a horizontal dashed line at the threshold.

36. Place up to 30 bars from left to right. A minimum height keeps a zero-duration failure visible. Hover for the value.

37. End the plot.

38. Print the threshold, successful p95 and failure count beside the graph.

39. Attach advice to the time of the last actual observation.

40. End the panel.

41. End the reusable React component.

## index.html

1. Tell the browser to use modern HTML rules.

2. Set the document language for accessibility tools.

3. Begin page settings.

4. Allow the symbols used in the display.

5. Size the page correctly on a phone.

6. Name the browser tab.

7. Style the local account page without a CSS dependency.

8. Center the account card and add a light border.

9. Group controls and keep labels close to their fields.

10. Give fields and buttons consistent sizing.

11. Highlight the primary action and style the mode switch.

12. Keep the account email and sign-out control together.

13. Distinguish form errors from help text.

14. Finish the account styles.

15. Finish the metadata.

16. Center the dashboard on a light background.

17. Give the page its visible heading.

18. Reserve a container for React.

19. Load the browser bundle produced by the build command.

20. Close the visible page.

21. Finish the document.

## package.json

1. Begin the Bun project configuration.

2. Prevent an accidental package publication.

3. List the two packages bundled for the dashboard.

4. The official driver connects the Bun server to MongoDB. The lockfile selects the exact release.

5. Pin the component library to the version used by BunLab.

6. Match the browser renderer to React.

7. End the runtime dependencies.

8. Keep type-checking tools separate.

9. Install a fixed TypeScript compiler for the check command.

10. Add declarations for the Bun server, test runner and SQLite driver. The lockfile records the installed version.

11. Supply types for hooks and component markup.

12. Supply types for browser rendering.

13. End the development tools.

14. Name the repeatable terminal operations.

15. Check our TypeScript and JSX without creating output files. Skip checking third-party declaration bodies.

16. Combine React and the dashboard into a browser script.

17. Build the UI first and start the server only if that succeeds.

18. End the command list.

19. Finish the package file.

## auth.ts

1. Attach learner storage behind the same session guard.

2. Use the driver’s error type to recognize duplicate email writes.

3. Use built-in routines for unpredictable session IDs and digests.

4. Keep the existing dashboard handler behind the account check.

5. Define what the history provider must return.

6. Store only a digest of each random token. The raw token stays in the browser cookie.

7. Give each login eight hours of access.

8. This local exercise accepts browser writes only from its own page.

9. Build a consistent JSON response with an optional cookie.

10. Keep account responses out of caches.

11. Ask the browser to store or clear the session.

12. Send a short result without database details.

13. End the response helper.

14. Connect account storage to the existing history function.

15. Store a normalized address and a password hash for each account.

16. Store session digests separately so sign-out can revoke them.

17. Let MongoDB reject duplicate accounts even when two requests arrive together.

18. Look up an individual session by its digest.

19. Let MongoDB eventually remove expired records. We also check time on every read.

20. Store at most one current value per account and control.

21. Avoid duplicate course editions.

22. Prepare a fallback hash so missing accounts also run a password check.

23. Keep a simple shared rate limit for this one-computer server.

24. Run this guard before any dashboard data can be returned.

25. Read the path without trusting query parameters for identity.

26. Reject unexpected hostnames on the local listener.

27. The sign-in page, browser script and demo health check are public.

28. Read the opaque session cookie if present.

29. Compute the value that can be matched against stored sessions.

30. Limit cookie access for this loopback HTTP demo. A production HTTPS deployment also needs Secure.

31. Handle database failures without sharing internal errors.

32. Keep account changes on their own paths.

33. Do not allow ordinary links to change an account.

34. Require a same-origin JSON submission.

35. Handle sign-out before checking credentials.

36. Immediately revoke this session on the server.

37. Clear the browser cookie too.

38. Finish sign-out.

39. Start a fresh one-minute request window when the old one ends.

40. Bound the number of costly password operations in this local demo.

41. Treat malformed JSON as invalid input.

42. Normalize addresses and reject non-string values.

43. Preserve password spaces and letter case exactly.

44. Check fields on the server even when the form already checked them.

45. New accounts require a fresh hash.

46. Let Bun generate a salt and store a slow password hash.

47. Save only the normalized email and hash.

48. Existing accounts must prove they know the password.

49. Search by the normalized address.

50. Compare against the stored hash or the dummy for an unknown user.

51. Give the same error for either kind of sign-in failure.

52. Both paths now represent an authenticated account.

53. Generate a new unpredictable token for this login.

54. Store its digest and an absolute expiration time.

55. Return the account name and issue the new session cookie.

56. End account changes.

57. Require a matching record whose expiry is still in the future.

58. Stop anonymous or expired requests before reading any measurements.

59. Restore the account label after a page refresh.

60. Route account-bound learning requests.

61. Allow only compiled public assets and the two exercise packs.

62. Return the chosen file after login.

63. Only authenticated callers reach the monitor data routes.

64. Handle failed writes and unavailable storage.

65. Explain a duplicate registration without exposing the driver message.

66. Fail closed when account storage is offline.

67. End database error handling.

68. Finish the per-request guard.

69. Finish the factory.

## client.tsx

1. React manages the form and remembers the signed-in account.

2. Load the browser renderer.

3. Use the existing monitor once a session is verified.

4. Share the history response format.

5. Load samples only while the panel is mounted.

6. Let the browser attach the same-origin session cookie automatically.

7. Return to the sign-in screen when the session ends.

8. Let the panel report other connection problems.

9. Decode the verified response.

10. End the history loader.

11. Choose the account form or dashboard according to the server.

12. Null means loading, an empty string means signed out and an email means signed in.

13. Start in sign-in mode.

14. Prevent duplicate form submissions while a request is pending.

15. Keep a readable message near the form.

16. Reuse one request function for session lookup and account changes.

17. Disable the controls and remove earlier messages.

18. Handle network and server errors.

19. Submit only email and password for writes. A session lookup uses GET.

20. Read the server’s email or error message.

21. Treat a missing cookie as a normal signed-out visit.

22. Display unsuccessful requests without changing the current account.

23. Clear the account after sign-out or show the verified email.

24. Return the next guest visit to sign-in mode.

25. Keep failures visible so the user can try again.

26. Leave a signed-in account visible if signing out failed.

27. Re-enable the form after every outcome.

28. End account communication.

29. Restore a valid cookie on first load.

30. Hide measurements while checking.

31. Render the monitor only for a signed-in account.

32. Show which account is active and revoke the cookie on request.

33. Report a failed sign-out.

34. Open the course using this same verified session.

35. Mount the live monitor with its protected loader.

36. Explain that every account on this installation sees the same target.

37. End the signed-in page.

38. Use one label consistently in the heading and button.

39. Recreate the form when switching modes so old passwords are cleared.

40. Keep the browser on this page.

41. Collect the named input values.

42. Check confirmation locally without sending a second password.

43. Request registration or login.

44. End the form submit handler.

45. Show which operation is active.

46. Tell the user what access means.

47. Lock all fields while submitting.

48. Ask for an email and allow password managers to identify the account.

49. Mask the password and validate its length.

50. Explain the length requirement before submission.

51. Show a confirmation field only during registration.

52. Make form errors available to screen readers.

53. Submit the selected action.

54. Switch mode without sending data.

55. End the controls.

56. Close the account form.

57. End the React app.

58. Mount the app in the HTML page.

## auth.test.ts

1. Add a database integration test to the regular test suite.

2. Use the real MongoDB driver.

3. Run requests through the same guard as the application.

4. Exercise registration, login, expiry and logout together.

5. Use a local test instance or an explicit test server, independent from the app URI.

6. Connect before creating test data so a startup failure is reported directly.

7. Give this run a unique temporary database.

8. Always clean up the test data and connection.

9. Run real database checks with an empty monitor history.

10. Use the origin accepted by the local server.

11. Create a fresh disposable test password.

12. Prepare a request with optional overrides.

13. The three account changes use POST.

14. Model a JSON request from the dashboard.

15. Send credentials only for writes.

16. Pass the request through the guard.

17. End the request helper.

18. Block anonymous data access.

19. Enforce password length on the server.

20. Reject a foreign origin.

21. Register the sample account.

22. Registration should issue a session.

23. Check browser access restrictions.

24. Confirm the stored address is normalized.

25. Verify the password field uses the expected hash format.

26. Reject a second registration for this email.

27. Reject an incorrect password.

28. Keep the session cookie from registration.

29. A valid session opens the shared history.

30. End this session.

31. Even the old cookie must now fail.

32. Sign in again with the saved account.

33. Verify the original password still works.

34. Read the new session token.

35. Require a new value on each login.

36. Restore the active account after a page refresh.

37. Simulate time passing in the isolated test database only.

38. The guard must reject expired sessions immediately.

39. Clean up even when an assertion fails.

40. Delete only this randomly named test database and close its connection.

41. End cleanup.

42. Give the database test fifteen seconds.