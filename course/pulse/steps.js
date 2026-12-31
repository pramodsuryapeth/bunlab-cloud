export default [
  {
    "title": "Decide what counts as healthy",
    "files": [
      "rules.ts"
    ],
    "story": "Imagine a factory dashboard that needs to show a motor reading within 200 ms. A 40 ms reply containing an error still leaves the operator without a reading. Start by writing down which responses count as success. Here we require a 2xx status and call a successful duration of 200 ms or more slow.",
    "detail": "Trace three checks on paper. A 20 ms success, a 250 ms success and a 900 ms error produce one failure. The successful times are 20 and 250. For p95, multiply two by 0.95 and round up to position two. That gives 250 ms. P95 describes a point in the sorted list. It does not tell you how often the service failed, so we display both.",
    "task": "Add a success percentage to summarize. Include slow successes. Return null when there are no samples. Round only the displayed value.",
    "checks": [
      "Two successes and one error display 67%.",
      "An empty list shows a dash and three failures show 0%."
    ],
    "hint": "Use 100 times good.length divided by rows.length only when the list has entries.",
    "q": [
      "A response takes 500 ms and returns HTTP 503. What is its state?",
      "Slow",
      "Down",
      "OK",
      1,
      "The failed status is checked before duration."
    ],
    "exam": [
      [
        "Successes take 10, 100 and 40 ms. A failure takes 800 ms. What is the successful p95?",
        "800 ms",
        "100 ms",
        "40 ms",
        1,
        "Sort 10, 40, 100. The nearest rank is 3."
      ],
      [
        "Why keep a missing p95 separate from zero?",
        "A successful check can round to zero",
        "Zero is a server error",
        "An empty window is always fast",
        0,
        "Null communicates missing evidence. Zero can be measured."
      ]
    ]
  },
  {
    "title": "Measure an actual request",
    "files": [
      "package.json",
      "probe.ts"
    ],
    "story": "A user says the screen feels slow. Counting only time until headers arrive misses a slow body. Our probe starts a stopwatch, asks for a small response and waits until its bytes arrive. That is the round trip seen by this client. It includes network and application delays.",
    "detail": "Two clocks solve different problems. The wall clock tells you when the event happened. The elapsed clock tells you how long it took. A rejected request yields status zero in this project. A received 503 is useful evidence and retains its code. Bun can run TypeScript directly. The separate check command catches type errors before you start the server.",
    "task": "Add an integration test for a deadline. Copy the loopback test and use an async handler that awaits Bun.sleep(250) before responding. Pass 30 as the second argument to probe.",
    "checks": [
      "The short deadline produces status zero.",
      "With a 1500 ms deadline the same handler returns HTTP 200."
    ],
    "hint": "Return a plain new Response with a short body. Keep the finally block. Avoid asserting exactly 30 ms because scheduling varies.",
    "q": [
      "Which clock measures elapsed time in the probe?",
      "performance.now()",
      "The MongoDB row ID",
      "The server port",
      0,
      "Subtract two readings from the same monotonic clock."
    ],
    "exam": [
      [
        "Why await the body before recording the end time?",
        "To guarantee HTTP 200",
        "To retry errors",
        "To include transfer time",
        2,
        "Headers can arrive before the complete response."
      ],
      [
        "A connection is refused. Which observation can we justify?",
        "No complete HTTP response was recorded",
        "The service sent HTTP 500",
        "The database failed",
        0,
        "The zero marker covers several possible causes."
      ]
    ]
  },
  {
    "title": "Give the monitor an HTTP API",
    "files": [
      "api.ts",
      "server.ts",
      "auth.ts"
    ],
    "story": "A background collector should keep checking the service even when you close the dashboard. Start the listener first. The sampler measures one endpoint and saves a reading. The dashboard asks for the latest history in a separate request. Opening a second tab does not double the collector’s work.",
    "detail": "Follow a GET /history request. Bun creates a Request object. The account guard verifies the session first. The route reads its path, calls the recent function and converts the returned rows to JSON. Passing a function makes it possible to swap the database for sample data during testing. If a check takes 400 ms, the next check begins about 2.4 seconds after the previous start. Waiting after each check prevents overlap.",
    "task": "Add GET /latest to api.ts. Return the newest record as JSON. Return a 204 response with a null body when no sample exists. Add two handler tests. Keep the route behind the existing account guard.",
    "checks": [
      "An empty provider returns 204 with no body.",
      "For timestamps 1 and 2 the endpoint returns only the second record."
    ],
    "hint": "Read recent() once. Use .at(-1) and check for undefined before building the response.",
    "q": [
      "What happens when the local dashboard tab closes?",
      "MongoDB clears",
      "All checks stop",
      "The running Bun collector continues",
      2,
      "The server process owns the loop."
    ],
    "exam": [
      [
        "A check takes 800 ms and the loop sleeps 2 seconds. Approximate start-to-start time?",
        "1.2 seconds",
        "2 seconds",
        "2.8 seconds",
        2,
        "This loop waits for both operations sequentially."
      ],
      [
        "What should POST /history return?",
        "404",
        "405",
        "200",
        1,
        "The request method is rejected before the path is read."
      ]
    ]
  },
  {
    "title": "Catch a regression with Bun tests",
    "files": [
      "core.test.ts",
      "auth.test.ts"
    ],
    "story": "A teammate changes the warning comparison from greater-than-or-equal to greater-than. A normal 220 ms demo still looks right. The single 200 ms example reveals the mistake. This is why boundary tests belong next to common inputs.",
    "detail": "Run the core tests first. Read the failing test name, then compare expected with received. A unit test checks one rule. A handler test creates a Request without a socket. A loopback integration test opens a real port and checks that fetch preserves 503. Each level helps narrow down the source of a failure.",
    "task": "Make the comparison change temporarily in a practice copy. Run bun test ./core.test.ts and write down the first failing input. Restore the rule, then add tests for status 299 and 300 at 20 ms.",
    "checks": [
      "The temporary change fails at exactly 200 ms.",
      "The restored suite passes with 299 classified ok and 300 down."
    ],
    "hint": "Use row(20,299) and row(20,300) inside the existing classification test. Keep the original equality assertion.",
    "q": [
      "Which example detects changing >= 200 to > 200?",
      "199 ms",
      "200 ms",
      "201 ms",
      1,
      "Only equality changes the result for a successful request."
    ],
    "exam": [
      [
        "Why does the integration test use port zero?",
        "To disable networking",
        "To request an available port",
        "To force a refused connection",
        1,
        "The operating system selects the port."
      ],
      [
        "Why close the test server in finally?",
        "To retry a failed test",
        "To restore deleted rows",
        "To release it even after an assertion fails",
        2,
        "Cleanup must also run on the failure path."
      ]
    ]
  },
  {
    "title": "Keep history and update React",
    "files": [
      "store.ts",
      "index.html",
      "client.tsx",
      "Panel.tsx"
    ],
    "story": "A support engineer opens the dashboard after a warning. MongoDB keeps 120 recent samples on disk. A single update appends and slices the array. The API sends only the newest 30. Filtering and limiting on the server keeps the response small. A negative slice returns the last entries in their original order.",
    "detail": "React calls the supplied loader, saves the list in state and draws one bar per reading. If polling fails, the last list stays visible with a disconnected label. Cleanup cancels the next timer and ignores late responses from an old session. Pausing a local dashboard freezes its view while the independent server keeps saving.",
    "task": "Change database retention from 120 to 60 while keeping the visible window at 30. Adjust the retention test and restart the server. Pause the local dashboard for ten seconds, then resume.",
    "checks": [
      "After 125 inserts the database has 60 rows and the chart window still begins at 96.",
      "The local dashboard catches up after resume. Reloading the page keeps saved history."
    ],
    "hint": "Change $slice from -120 to -60 and update the count assertion. Keep the projection at -30. Try this against the downloaded server because the course preview only keeps browser samples.",
    "q": [
      "What prevents a late response updating an abandoned session?",
      "The active flag",
      "The bar colour",
      "The database filename",
      0,
      "Cleanup marks the old session inactive."
    ],
    "exam": [
      [
        "After 125 inserts, which IDs are displayed with a 30-row window?",
        "96–125",
        "1–30",
        "6–125",
        0,
        "Select the newest 30 and reverse for display."
      ],
      [
        "Why append and slice in one document update?",
        "To increase the chart height",
        "To commit both changes together",
        "To send two HTTP requests",
        1,
        "A single MongoDB document update applies both changes atomically."
      ]
    ]
  },
  {
    "title": "Suggest a check using local AI",
    "files": [
      "guide.ts",
      "system.test.ts"
    ],
    "story": "Suppose a successful request takes 850 ms. First require the same HTTP code. The 260 ms example is 590 ms away and the 900 ms example is only 50 ms away. The nearest example is L2, so the dashboard suggests checking a request trace. This is one-nearest-neighbour retrieval, a simple way to make a prediction from labelled examples.",
    "detail": "The examples are hand-written and tiny. An HTTP 503 may have several causes. A matching case gives a starting point for investigation and its ID makes the suggestion auditable. An unseen code returns a manual-review message. Evaluate this separately from classification using labelled incidents you kept out of the example list.",
    "task": "Add case E3 for HTTP 429 suggesting a check of rate limits and retry timing. Add a test that expects E3 for a 60 ms response. Retain the unknown-code test. Finally demonstrate a fast, slow and failed check and explain each result in your notebook.",
    "checks": [
      "A 429 retrieves E3 while a 418 still requests manual review.",
      "The new case leaves classification unchanged and all tests pass."
    ],
    "hint": "Add one object to cases. Match status exactly. Use ask(60,429) in the advice test and check for the case ID.",
    "q": [
      "An unseen 418 response arrives. What should the assistant do?",
      "Choose the fastest example",
      "Invent a cause",
      "Ask for manual inspection",
      2,
      "There is no example with this HTTP status."
    ],
    "exam": [
      [
        "A successful 850 ms reading arrives. Which case wins?",
        "L2 at 900 ms",
        "L1 at 260 ms",
        "N1 at 1500 ms",
        0,
        "Among equal statuses, 50 ms is the smallest distance."
      ],
      [
        "What does a case ID prove?",
        "The incident has been fixed",
        "The exact cause of the outage",
        "Which example supplied the advice",
        2,
        "The ID supports traceability. A cause still needs evidence."
      ]
    ]
  }
]