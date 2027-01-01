export type Step = {
  label: string
  caption: string
  pending?: boolean
  title: string
  body: string
  output: string
}

export type Scenario = {
  name: string
  steps: Step[]
}

export type Guide = {
  id: string
  name: string
  title: string
  description: string
  scenarios: Scenario[]
}

export const modelRoles = 'Astra in Codex handles most implementation, testing and independent reviews. Opus can build or review. Fable helps with planning and independent reviews.'

export const guides: Guide[] = [
  {
    id: 'journey',
    name: 'Journey',
    title: 'Which shows are free?',
    description: 'Follow a festival filter from the first request to staging. Try it on six shows below.',
    scenarios: [
      {
        name: 'Add a filter',
        steps: [
          {
            label: 'Brief',
            caption: 'Find free shows',
            title: '“Can I see just the free shows?”',
            body: 'I ask Mr Robot directly in T3 Code, or have Grok Bot pass along the request. I include six sample shows so the worker can tell when the filter works.',
            output: 'Add a free shows filter to the festival schedule.',
          },
          {
            label: 'T3',
            caption: 'Expect two matches',
            title: 'What should the list show?',
            body: 'Mr Robot, my dispatcher in T3 Code, links a worker to the filter task. The brief limits edits to the schedule and its tests. I can start another request while the worker runs.',
            output: 'Six shows → two free shows → six shows again.',
          },
          {
            label: 'Implementation',
            caption: 'Filter by price',
            title: 'Make the switch change the list',
            body: 'The worker opens a separate Git worktree, connects the switch to the ticket price and tests for exactly zero. A missing price stays out of the free list.',
            output: 'The two shows with a price of zero appear.',
          },
          {
            label: 'Independent review',
            caption: 'Restore all six shows',
            title: 'Read the results in a real browser',
            body: 'A different agent starts with fresh context, reviews the change and runs Playwright on mobile and desktop. The reviewer checks both titles, then clears the filter.',
            output: 'Blue tent and Side B. Clear the filter to restore all six.',
          },
          {
            label: 'Handoff',
            caption: 'Preview the filter',
            title: 'Try the filter in the preview',
            body: 'I check the reviewed revision on staging. The handoff includes the test results and a rollback plan. Production waits for a separate decision on that revision.',
            output: '“Try Free shows in the preview. The public site is unchanged.”',
          },
        ],
      },
      {
        name: 'Fix a reset',
        steps: [
          {
            label: 'Brief',
            caption: 'Saturday disappears',
            title: '“Why did Saturday disappear?”',
            body: 'You tell Grok Bot that Friday acts appear when you filter Saturday’s shows by price. It puts the exact steps in a brief and sends it to T3.',
            output: 'Choose Saturday, then Free shows. Friday appears.',
          },
          {
            label: 'T3',
            caption: 'Expect one Saturday show',
            title: 'Pin down the expected result',
            body: 'The dispatcher in T3 asks a worker to reproduce the bug and keep both choices active. Clearing the price filter should still leave Saturday selected.',
            output: 'Expected one free Saturday show. Got two across both days.',
          },
          {
            label: 'Implementation',
            caption: 'Fix the reset',
            title: 'Catch the reset in a test',
            body: 'The worker finds that choosing a price replaces the entire filter selection. A test reproduces the failure. The fix changes only the price and keeps the selected day.',
            output: 'The same test fails before the fix and passes after it.',
          },
          {
            label: 'Independent review',
            caption: 'Test both orders',
            title: 'Try the controls in both orders',
            body: 'A different agent checks the fix and the regression test. The reviewer tries Saturday first in a browser, then repeats the test with price first.',
            output: 'Either order shows the same free Saturday performance.',
          },
          {
            label: 'Handoff',
            caption: 'Saturday stays selected',
            title: 'Answer the original question',
            body: 'Grok Bot follows the fix through review and explains what went wrong. It tells you which preview the worker tested. You still decide whether to publish.',
            output: '“The price filter used to clear the day. Saturday now sticks in preview.”',
          },
        ],
      },
    ],
  },
  {
    id: 'teamwork',
    name: 'Teamwork',
    title: 'Who builds and who reviews?',
    description: 'Roles depend on the task. A different agent always reviews the work with fresh context, even when both agents use the same model.',
    scenarios: [
      {
        name: 'Overlapping shows',
        steps: [
          {
            label: 'Dispatch',
            caption: 'Show overlapping sets',
            title: 'One conversation, separate assignments',
            body: 'Grok Bot sends the timetable brief to T3. The dispatcher gives the worker a phone layout to fix, a list of files to edit and two shows that start at the same time.',
            output: 'Goal · Read two overlapping shows on a phone.',
          },
          {
            label: 'Implementation',
            caption: 'Label both stages',
            title: 'Stack the shows on a phone',
            body: 'The worker stacks the two shows on narrow screens and checks that both stage names remain readable in a browser.',
            output: 'Two shows at 8 pm, each with a visible stage name.',
          },
          {
            label: 'Freeze',
            caption: 'Freeze the layout',
            title: 'Give both reviewers the same version',
            body: 'The worker returns the change and test results. The dispatcher assigns fresh reviewers the brief, the starting version and the same finished version. Edits pause during review.',
            output: 'One fixed version and one set of test results.',
          },
          {
            label: 'Independent review',
            caption: 'Review in parallel',
            title: 'Check the layout and the code',
            body: 'One agent reads the timetable on a phone. Another checks the code and tests for dropped shows. They work in parallel and report their findings separately.',
            output: 'Both shows appear. Both stage names are readable.',
          },
          {
            label: 'Report',
            caption: 'Preview both shows',
            title: 'Bring the findings back together',
            body: 'The dispatcher collects both reviews and sends any serious issues back in one list. Here both entries are readable, so Grok Bot lets you know the preview is ready.',
            output: 'Both checks complete. The timetable is ready to preview.',
          },
        ],
      },
      {
        name: 'Long titles',
        steps: [
          {
            label: 'Dispatch',
            caption: 'Keep stage names visible',
            title: 'Set a test for a long title',
            body: 'Grok Bot passes a long show title and a two-line stage name to T3. The dispatcher asks the worker to fit both on a narrow phone screen.',
            output: 'Goal · Keep stage names visible beside long titles.',
          },
          {
            label: 'Implementation',
            caption: 'Fit long stage names',
            title: 'Let the show title wrap',
            body: 'The worker lets the title wrap instead of squeezing the stage name out of view. A browser test checks the narrowest layout.',
            output: 'The full stage name fits below the title.',
          },
          {
            label: 'Freeze',
            caption: 'Share the test case',
            title: 'Hand off the code and the evidence',
            body: 'The worker returns the change and browser results to the dispatcher. Both reviewers see the original brief and the same code. Neither gets the author’s verdict.',
            output: 'Test case · A long show title and a two-line stage name.',
          },
          {
            label: 'Independent review',
            caption: 'Get two independent reviews',
            title: 'Check the same screen independently',
            body: 'One reviewer tries a longer title. The other checks that the test catches a missing stage name. Both start with fresh context and neither wrote the change.',
            output: 'The stage stays visible. The test catches a missing name.',
          },
          {
            label: 'Report',
            caption: 'Stage names fit',
            title: 'Report the result in one place',
            body: 'The dispatcher compares both reviews with the original goal. Grok Bot reports the result to you. The long title wraps and the stage stays visible.',
            output: '“The full stage name is readable in the mobile preview.”',
          },
        ],
      },
    ],
  },
  {
    id: 'models',
    name: 'Models',
    title: 'How do I assign the work?',
    description: modelRoles,
    scenarios: [
      {
        name: 'Correct a typo',
        steps: [
          {
            label: 'Task',
            caption: 'Correct a typo',
            title: 'A single spelling correction',
            body: 'You point out a typo in the programme. Grok Bot asks the dispatcher in T3 to have just that word corrected.',
            output: '“Satudray” → “Saturday”',
          },
          {
            label: 'Risk',
            caption: 'One word changes',
            title: 'Check the scope first',
            body: 'Only the spelling changes. The schedule, prices and display rules stay the same. The team treats this as a trivial edit.',
            output: 'One word. No change to how the schedule works.',
          },
          {
            label: 'Model',
            caption: 'Assign the edit',
            title: 'Give one agent the exact word',
            body: 'For this small edit I can use Opus. The dispatcher includes the location of the typo and the correct spelling in the brief.',
            output: 'Change “Satudray” to “Saturday”.',
          },
          {
            label: 'Effort',
            caption: 'Use low effort',
            title: 'Set effort to low',
            body: 'The dispatcher sets low effort for this one-word correction. Each agent has its own effort setting.',
            output: 'Implementation · low effort',
          },
          {
            label: 'Independent review',
            caption: 'Verify the spelling',
            title: 'Check the changed word',
            body: 'A different agent starts with fresh context and checks the diff. Did the edit change only the requested word?',
            output: 'One word corrected and independently checked.',
          },
        ],
      },
      {
        name: 'Add a sort option',
        steps: [
          {
            label: 'Task',
            caption: 'Sort by start time',
            title: 'Put the earliest show first',
            body: 'Grok Bot asks T3 to add start time to the sort menu. Your brief specifies that shows starting together should keep their original order.',
            output: 'Sort by start time, earliest first.',
          },
          {
            label: 'Risk',
            caption: 'Reuse the menu',
            title: 'Check what is already decided',
            body: 'The order, tie rule and menu pattern are clear. The worker can add the option without redesigning the screen. This counts as a well-defined feature.',
            output: 'One new option using the existing menu.',
          },
          {
            label: 'Model',
            caption: 'Assign the sort option',
            title: 'Include a tie in the example',
            body: 'I use Astra in Codex for most changes like this. The dispatcher includes two shows that start together so the worker can test the tie rule.',
            output: 'Two evening shows start at 8 pm.',
          },
          {
            label: 'Effort',
            caption: 'Use medium effort',
            title: 'Set effort to medium',
            body: 'The worker implements the sort at medium effort and tests both the time order and the tie rule.',
            output: 'Implementation · medium effort',
          },
          {
            label: 'Independent review',
            caption: 'Check the tie rule',
            title: 'Keep both shows in order',
            body: 'A different agent checks that the two evening shows stay in order. Even with the same model, the reviewer starts with fresh context.',
            output: 'One independent review · high effort',
          },
        ],
      },
      {
        name: 'Change permissions',
        steps: [
          {
            label: 'Task',
            caption: 'Limit edits by stage',
            title: 'Who can edit a stage schedule?',
            body: 'Grok Bot passes your rule to T3. Editors may change only the shows on their own stage. The worker must check that rule where the server accepts changes.',
            output: 'Stage A editors may edit Stage A only.',
          },
          {
            label: 'Risk',
            caption: 'Check access rights',
            title: 'One control can affect other people',
            body: 'The change determines who can edit another stage’s schedule. Even a small change to permissions calls for the team’s stricter review process.',
            output: 'Category · Access permissions',
          },
          {
            label: 'Model',
            caption: 'Plan both access checks',
            title: 'Plan an allowed edit and a refusal',
            body: 'Fable can help plan the checks. The dispatcher asks the worker to prove that an editor can change Stage A while Stage B stays untouched.',
            output: 'Test one allowed edit and one denied edit.',
          },
          {
            label: 'Effort',
            caption: 'Use high effort',
            title: 'Set effort to high',
            body: 'The worker implements and tests the permission rule at high effort. The dispatcher sets review effort separately, up to extra high for sensitive checks.',
            output: 'Implementation · high effort',
          },
          {
            label: 'Independent review',
            caption: 'Three reviewers check access',
            title: 'Three reviewers check one version',
            body: 'Three agents independently review the same version. They check the rule, the tests and the server’s response to a forbidden edit. None wrote the change.',
            output: 'Three reviews · one high, two extra high',
          },
        ],
      },
    ],
  },
  {
    id: 'reviews',
    name: 'Reviews',
    title: 'What sends a change back?',
    description: 'Reviewers start with fresh context and check the same revision independently. I group blockers into one fix and stop after at most three rounds.',
    scenarios: [
      {
        name: 'Blocked selection',
        steps: [
          {
            label: 'Freeze',
            caption: 'Freeze the ticket picker',
            title: 'Pause edits on the ticket picker',
            body: 'The worker has redesigned the way visitors choose a free ticket. The dispatcher gives two fresh reviewers the same version, the starting point, the brief and the test results.',
            output: 'Round 1 · One design, two reviewers.',
          },
          {
            label: 'Independent review',
            caption: 'Tab skips tickets',
            title: 'Try choosing a ticket without a mouse',
            body: 'One reviewer checks the code and tests. The other tries the keyboard and finds that Tab skips the ticket selector. A keyboard user cannot choose a ticket.',
            output: 'Tab jumps from the show title straight to Continue.',
          },
          {
            label: 'Triage',
            caption: 'Prioritize keyboard access',
            title: 'Decide what must change now',
            body: 'The missing keyboard action blocks a visitor from finishing. The dispatcher sends it back for repair and saves a suggestion about extra spacing for later.',
            output: 'One blocking issue. One suggestion saved.',
          },
          {
            label: 'Repair',
            caption: 'Restore keyboard selection',
            title: 'Make one repair and repeat the test',
            body: 'The worker restores keyboard access to the selector and adds a test for the original failure. The affected checks run again before the change goes back for review.',
            output: 'Tab reaches the selector. Enter chooses the ticket.',
          },
          {
            label: 'Recheck',
            caption: 'Retest with Tab',
            title: 'Ask the reviewer who found it',
            body: 'The reviewer who found the problem checks just the fix. Grok Bot reports that it passed in round two. A blocker still open after three rounds holds up the release.',
            output: 'Round 2 · Keyboard selection works. Review complete.',
          },
        ],
      },
      {
        name: 'Spacing suggestion',
        steps: [
          {
            label: 'Freeze',
            caption: 'Freeze the layout',
            title: 'Hold the same design still',
            body: 'The ticket picker is ready for its first review. The dispatcher shares the same version and test results with both reviewers. Each starts without the other’s opinion.',
            output: 'Round 1 · Both reviewers inspect the same ticket picker.',
          },
          {
            label: 'Independent review',
            caption: 'Suggest more space',
            title: 'Compare the two findings',
            body: 'One reviewer confirms the tests cover both ticket types. The other can select either ticket with the keyboard and suggests a little more space between the options.',
            output: 'Both choices work. One reviewer suggests more space.',
          },
          {
            label: 'Triage',
            caption: 'Both choices work',
            title: 'Does the issue get in anyone’s way?',
            body: 'In this example both labels are legible, focus is visible and the controls are easy to reach. The extra space would be a preference, so the dispatcher records a minor suggestion.',
            output: 'No blockers. One suggestion for later.',
          },
          {
            label: 'Log note',
            caption: 'Save the spacing suggestion',
            title: 'Keep the idea with its context',
            body: 'The dispatcher saves the suggestion with the screen and the situation where the reviewer noticed it. The worker leaves the reviewed version intact.',
            output: 'Saved · Consider more space on the narrow ticket picker.',
          },
          {
            label: 'Finish',
            caption: 'One round is enough',
            title: 'Close the review in one round',
            body: 'Neither reviewer found a blocking issue. The dispatcher closes the review after one round. Grok Bot lets you know the spacing suggestion is on file.',
            output: 'Round 1 · Review complete. No second round needed.',
          },
        ],
      },
    ],
  },
  {
    id: 'approvals',
    name: 'Approvals',
    title: 'Who can say “publish”?',
    description: 'A festival notice is ready. Compare what happens when the owner approves it, marks a task done or misses the deadline.',
    scenarios: [
      {
        name: 'Approved',
        steps: [
          {
            label: 'Proposal',
            caption: 'Draft opening times',
            title: 'Prepare a notice for the owner',
            body: 'A worker drafts a notice about the opening time. Grok Bot brings you the dispatcher’s request for approval. Only you, as the owner, can authorise publication.',
            output: 'Draft · “Gates open at noon on Saturday.”',
          },
          {
            label: 'Scope',
            caption: 'Request one publication',
            title: 'Name the exact action',
            body: 'The approval card identifies the draft, its destination and the latest time to start. The owner can see which text would appear and where.',
            output: 'Publish draft 3 once on the festival news page by 5 pm today.',
          },
          {
            label: 'Decision',
            caption: 'Owner approves draft 3',
            title: 'Confirm and record the decision',
            body: 'The owner confirms the card on a phone with a fingerprint or PIN. The dispatcher verifies the response and records the exact approval and its evidence before anyone acts.',
            output: '4:42 pm · Approval verified for draft 3.',
          },
          {
            label: 'Action',
            caption: 'Publish draft 3',
            title: 'Carry out only the approved step',
            body: 'The dispatcher passes the approved wording to the worker. In this example the worker publishes draft 3 once. Sending the same notice by email would need separate permission.',
            output: '4:44 pm · Draft 3 appears on the news page.',
          },
          {
            label: 'Record',
            caption: 'Verify opening times',
            title: 'Check what visitors can read',
            body: 'The worker opens the page and compares the published text with the approved notice. The dispatcher reports the verified result. A revised notice would need a new decision.',
            output: 'Verified · The page says “Gates open at noon on Saturday.”',
          },
        ],
      },
      {
        name: 'Marked done',
        steps: [
          {
            label: 'Proposal',
            caption: 'Request a read',
            title: 'Ask someone to read the draft',
            body: 'Grok Bot asks you to read the new opening time in a preview. You can tap Done to say you finished reading.',
            output: 'Task · Read the Saturday opening notice.',
          },
          {
            label: 'Scope',
            caption: 'Reading only',
            title: 'Check what the button means',
            body: 'This task asks the owner to read a draft. Publishing the notice is a separate action that needs explicit approval for that specific text and destination.',
            output: 'Requested action · Read the preview.',
          },
          {
            label: 'Decision', pending: true,
            caption: 'Owner marks it read',
            title: 'The owner taps Done',
            body: 'The dispatcher records that the owner finished reading. The confirmation closes the wait for that task. It gives the worker no permission to publish.',
            output: 'Read complete. Publication still needs approval.',
          },
          {
            label: 'Hold', pending: true,
            caption: 'Keep the draft private',
            title: 'Keep the draft private',
            body: 'The dispatcher asks for a decision on the exact publication request. The worker stops at the draft and leaves the public page alone.',
            output: 'Draft 3 stays in preview.',
          },
          {
            label: 'Record',
            caption: 'Await publishing approval',
            title: 'Keep the next step visible',
            body: 'The open work entry records what is ready and whose decision is missing. The owner can pick up the request without repeating the reading task.',
            output: 'Waiting for the owner to approve publication.',
          },
        ],
      },
      {
        name: 'Expired',
        steps: [
          {
            label: 'Proposal',
            caption: 'Draft opening times',
            title: 'Plan a time-sensitive update',
            body: 'You tell Grok Bot when the evening programme goes out. It passes the deadline to T3 so the dispatcher can prepare a publication request for you to approve.',
            output: 'Draft 3 · Saturday opening time.',
          },
          {
            label: 'Scope',
            caption: 'Set a 5 pm deadline',
            title: 'Give the request a deadline',
            body: 'The approval card sets the latest time the worker could start publishing. If that time passes, the dispatcher needs a new decision.',
            output: 'Latest start · 5 pm today.',
          },
          {
            label: 'Decision', pending: true,
            caption: 'Approval window closes',
            title: 'The deadline passes',
            body: 'At 5:01 pm the dispatcher still has no verified approval. An expired request gives the worker no authority to publish, even if the draft has stayed the same.',
            output: '5:01 pm · The approval window has closed.',
          },
          {
            label: 'Hold', pending: true,
            caption: 'Keep the page unchanged',
            title: 'Stop before publication',
            body: 'The worker leaves the notice in preview. If the team still wants to publish it, the dispatcher needs to ask again with an updated time.',
            output: 'The news page stays unchanged.',
          },
          {
            label: 'Record',
            caption: 'Request fresh approval',
            title: 'Leave an accurate status',
            body: 'The dispatcher records the expired request. Grok Bot tells you the draft is still private and asks whether you want a new request.',
            output: 'Request expired. Publication needs a new decision.',
          },
        ],
      },
    ],
  },
  {
    id: 'memory',
    name: 'Memory',
    title: 'How does the next session catch up?',
    description: 'A worker returns to a half-finished schedule. Follow the notes that keep a decision, an open task and a test apart.',
    scenarios: [
      {
        name: 'Resume work',
        steps: [
          {
            label: 'Lookup',
            caption: 'Find the midnight rule',
            title: 'Start with the index',
            body: 'Grok Bot passes your question about late shows to T3. In a new session, the worker looks up the schedule in the shared index and follows the link to the project notes.',
            output: 'Search · Which day owns a show that starts after midnight?',
          },
          {
            label: 'Context',
            caption: 'Group the encore with Saturday',
            title: 'Find the decision and the reason',
            body: 'The project note records your choice and why it matters. A 1 am Sunday encore belongs with the Saturday set so visitors see the whole performance together.',
            output: 'Decision · Keep the encore with the evening set.',
          },
          {
            label: 'Queue', pending: true,
            caption: 'Check pending work',
            title: 'See what is still open',
            body: 'The queue keeps one short entry per open task. It names the current state, the next step, who needs to act and where to find the work.',
            output: 'Schedule preview ready · Worker to check the 1 am encore.',
          },
          {
            label: 'Evidence', pending: true,
            caption: 'Find the missing test',
            title: 'Follow the link to the test results',
            body: 'The project record holds detailed checks and the version they cover. The last browser test stopped at midnight, so the worker marks the encore as unverified.',
            output: 'Evening set checked. The 1 am entry still needs a test.',
          },
          {
            label: 'Resume',
            caption: 'Verify Saturday’s encore',
            title: 'Pick up at the missing check',
            body: 'The worker opens the preview and confirms that the encore appears under the evening set. The assigned note keeper records the result against the tested version and updates the queue.',
            output: 'Verified in preview · The 1 am encore appears under Saturday.',
          },
        ],
      },
    ],
  },
  {
    id: 'parallel',
    name: 'Parallel work',
    title: 'What can run at the same time?',
    description: 'Two workers can edit independently. See how the scheduler handles a build and browser tests when memory gets tight.',
    scenarios: [
      {
        name: 'Room for both',
        steps: [
          {
            label: 'Split',
            caption: 'Split map and schedule',
            title: 'Find two independent jobs',
            body: 'Grok Bot sends your brief to T3 and tracks both tasks. The dispatcher assigns one worker to the festival map and another to the schedule. Each can start independently.',
            output: 'Map · Label entrances. Schedule · Show stage names.',
          },
          {
            label: 'Isolate',
            caption: 'Separate working copies',
            title: 'Give each worker a separate copy',
            body: 'Each worker gets a Git worktree, a separate working copy of the project. The brief names the files they own so an edit to the map stays clear of the schedule.',
            output: 'Two working copies. Separate files.',
          },
          {
            label: 'Capacity',
            caption: 'Check available capacity',
            title: 'Check what the machine can handle',
            body: 'The local scheduler checks available slots, memory, system load and disk space before starting heavy work. Here a map build and a small browser test fit together.',
            output: 'Capacity available for both jobs.',
          },
          {
            label: 'Run',
            caption: 'Run both jobs',
            title: 'Let both jobs run',
            body: 'The map builds in one working copy while the browser checks stage names in the other. Each worker returns the command result and evidence for their own task.',
            output: 'Map build passed. Stage names visible on mobile.',
          },
          {
            label: 'Combine',
            caption: 'Match stages to entrances',
            title: 'Check the two changes together',
            body: 'The combined check depends on both jobs. Mr Robot waits for both results, then asks a worker to match stages to entrances on staging.',
            output: 'The preview links the stage and its entrance correctly.',
          },
        ],
      },
      {
        name: 'Low memory',
        steps: [
          {
            label: 'Split',
            caption: 'Test both changes',
            title: 'Keep the same two assignments',
            body: 'Grok Bot sends the same two requests to T3. The dispatcher assigns separate files to the map and schedule workers. Both workers need time on the same machine for tests.',
            output: 'Two edits ready for testing.',
          },
          {
            label: 'Isolate',
            caption: 'Keep tests separate',
            title: 'Keep each test with its own code',
            body: 'The workers use separate working copies. Each test can read the correct version, but both jobs draw on the same machine’s memory.',
            output: 'Two working copies on one machine.',
          },
          {
            label: 'Capacity', pending: true,
            caption: 'Queue the browser test',
            title: 'A running build leaves too little room',
            body: 'The map build has already started. This time the scheduler cannot fit the browser test alongside it and still keep memory in reserve. The browser test waits.',
            output: 'Map build running. Browser test queued.',
          },
          {
            label: 'Wait', pending: true,
            caption: 'Test still pending',
            title: 'A queued test has no verdict',
            body: 'The browser job reaches its waiting limit while the build is still running. The worker records that the test never ran. Grok Bot lets you know the check is still due.',
            output: 'Wait limit reached · Browser check still due.',
          },
          {
            label: 'Retry',
            caption: 'Retry passes',
            title: 'Run the missing check when it fits',
            body: 'Once capacity is available, the worker runs the browser check and reads the result. Only then can the dispatcher count both jobs as tested and send the changes for review.',
            output: 'Build passed. Browser check passed on retry.',
          },
        ],
      },
    ],
  },
]
