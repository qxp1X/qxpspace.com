export type Step = {
  label: string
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

export const guides: Guide[] = [
  {
    id: 'journey',
    name: 'Journey',
    title: 'From a request to a working change',
    description: 'Follow a festival planner’s request through the brief, the browser test and the answer they get back.',
    scenarios: [
      {
        name: 'Add a filter',
        steps: [
          {
            label: 'Request',
            title: '“Can I see just the free shows?”',
            body: 'The festival planner wants a faster way to find free shows. The dispatcher takes the request in the main conversation and gives a worker a specific job.',
            output: 'Add a free shows filter to the festival schedule.',
          },
          {
            label: 'Brief',
            title: 'What should the list show?',
            body: 'The brief names the files the worker can edit and gives a way to check the result. In a sample schedule of six shows, two are free. Clearing the filter should bring all six back.',
            output: 'Six shows → two free shows → six shows again.',
          },
          {
            label: 'Build',
            title: 'Make the switch change the list',
            body: 'The worker checks how the schedule reads ticket prices, connects the filter to those prices and adds a test. A show with an unknown price stays out of the free list.',
            output: 'The two shows with a price of zero appear.',
          },
          {
            label: 'Verify',
            title: 'Read the results in a real browser',
            body: 'The worker switches the filter on and off and checks the actual show titles against the sample schedule. An independent reviewer checks the change and the tests.',
            output: 'Free shows match the schedule. Clearing restores all six.',
          },
          {
            label: 'Handoff',
            title: 'Tell the planner what they can try',
            body: 'The dispatcher reports what passed and where the planner can try it. The team has tested a preview. Putting it on the public site takes separate approval.',
            output: '“Try Free shows in the preview. The public site is unchanged.”',
          },
        ],
      },
      {
        name: 'Fix a reset',
        steps: [
          {
            label: 'Request',
            title: '“Why did Saturday disappear?”',
            body: 'The planner selects Saturday and then turns on Free shows. Suddenly Friday acts appear too. The dispatcher passes those exact steps to a worker.',
            output: 'Choose Saturday, then Free shows. Friday appears.',
          },
          {
            label: 'Brief',
            title: 'Pin down the expected result',
            body: 'The brief asks the worker to reproduce the bug and keep both choices active. Clearing the price filter should still leave Saturday selected.',
            output: 'Expected one free Saturday show. Got two across both days.',
          },
          {
            label: 'Build',
            title: 'Catch the reset in a test',
            body: 'The worker finds that choosing a price replaces the entire filter selection. A test reproduces the failure. The fix changes only the price and keeps the selected day.',
            output: 'The same test fails before the fix and passes after it.',
          },
          {
            label: 'Verify',
            title: 'Try the controls in both orders',
            body: 'The worker repeats the original steps in a browser and then chooses the price first. A separate reviewer checks the fix and the test for the original failure.',
            output: 'Either order shows the same free Saturday performance.',
          },
          {
            label: 'Handoff',
            title: 'Answer the original question',
            body: 'The dispatcher explains what went wrong in terms the planner can check. The report says which version the worker tested and leaves the public release as a separate decision.',
            output: '“The price filter used to clear the day. Saturday now sticks in preview.”',
          },
        ],
      },
    ],
  },
  {
    id: 'teamwork',
    name: 'Teamwork',
    title: 'How Claude and Codex work together',
    description: 'Switch who builds the festival timetable and see who gets an independent look at the result.',
    scenarios: [
      {
        name: 'Claude builds',
        steps: [
          {
            label: 'Dispatch',
            title: 'One conversation, separate assignments',
            body: 'The dispatcher in T3 keeps the main conversation open while a worker handles the timetable. The brief spells out which files belong to the worker and how to test the design.',
            output: 'Goal · Read two overlapping shows on a phone.',
          },
          {
            label: 'Claude',
            title: 'Claude builds the mobile layout',
            body: 'Claude Opus takes the design task at high effort. It stacks simultaneous shows on narrow screens and checks that both stage names remain readable in a browser.',
            output: 'Two shows at 8 pm, each with a visible stage name.',
          },
          {
            label: 'Freeze',
            title: 'Give both reviewers the same version',
            body: 'The worker returns the change and test results. The dispatcher assigns fresh reviewers the brief, the starting version and the same finished version. Edits pause during review.',
            output: 'One fixed version and one set of test results.',
          },
          {
            label: 'Peer review',
            title: 'Codex and Claude check in parallel',
            body: 'Codex runs Astra to check how the design works on a phone. A separate Claude Opus reviewer checks the change and its tests. Both use high effort and reach their own conclusions.',
            output: 'Astra checks readability. Opus checks both shows still appear.',
          },
          {
            label: 'Report',
            title: 'Bring the findings back together',
            body: 'The dispatcher collects both reviews. If a serious issue appears, the worker gets one combined list to fix. Here both reviewers can read the two entries.',
            output: 'Both checks complete. The timetable is ready to preview.',
          },
        ],
      },
      {
        name: 'Codex builds',
        steps: [
          {
            label: 'Dispatch',
            title: 'Ask for Codex on a specific job',
            body: 'This time the planner asks for Codex to redesign the timetable. The dispatcher still sets the scope and the test. The worker needs to keep the stage visible beside every show.',
            output: 'Goal · Keep stage names visible beside long titles.',
          },
          {
            label: 'Codex',
            title: 'Astra builds the new timetable',
            body: 'Codex runs Astra at high effort for the design task. The worker lets a long title wrap and tests the narrowest layout with a two-line stage name.',
            output: 'The full stage name fits below the title.',
          },
          {
            label: 'Freeze',
            title: 'Hand off the code and the evidence',
            body: 'The worker returns the change and browser results to the dispatcher. Both reviewers see the original brief and the same code. Neither gets the author’s verdict.',
            output: 'Test case · A long show title and a two-line stage name.',
          },
          {
            label: 'Peer review',
            title: 'Separate the author from the reviewers',
            body: 'A Claude Opus reviewer checks the tests. A fresh Astra reviewer checks the mobile layout. The author stays out of both reviews, even when a reviewer uses the same model.',
            output: 'Two independent reviews at high effort.',
          },
          {
            label: 'Report',
            title: 'Report the result in one place',
            body: 'The dispatcher compares the reviews with the original goal. In this example the long title wraps, the stage stays visible and the planner gets one answer in the main conversation.',
            output: '“The full stage name is readable in the mobile preview.”',
          },
        ],
      },
    ],
  },
  {
    id: 'models',
    name: 'Models',
    title: 'Which model gets the job?',
    description: 'Compare three assignments. Each brief names a model and an effort level. The review plan changes with the risk.',
    scenarios: [
      {
        name: 'Correct a typo',
        steps: [
          {
            label: 'Task',
            title: 'A single spelling correction',
            body: 'The planner spots a misspelled word in the programme. The task is to correct that word and leave the rest of the copy alone.',
            output: '“Satudray” → “Saturday”',
          },
          {
            label: 'Risk',
            title: 'Check the scope first',
            body: 'Only the spelling changes. The schedule, prices and display rules stay the same. The team treats this as a trivial edit.',
            output: 'One word. No change to how the schedule works.',
          },
          {
            label: 'Model',
            title: 'Assign Claude Opus',
            body: 'Opus is the usual worker in this setup. The dispatcher gives it the exact replacement and the location of the typo.',
            output: 'Worker · Claude Opus',
          },
          {
            label: 'Effort',
            title: 'Set effort to low',
            body: 'The dispatcher specifies low effort for this correction. The setting belongs to the worker’s assignment, so the worker can use a different level from the dispatcher.',
            output: 'Opus · low',
          },
          {
            label: 'Review',
            title: 'Check the changed word',
            body: 'The worker checks the result and confirms that only the requested word changed. A spelling fix this narrow needs no separate reviewer under this policy.',
            output: 'One word corrected. No independent review required.',
          },
        ],
      },
      {
        name: 'Add a sort option',
        steps: [
          {
            label: 'Task',
            title: 'Put the earliest show first',
            body: 'The planner wants the existing sort menu to offer start time. If two shows start together, the menu should keep their original order.',
            output: 'Sort by start time, earliest first.',
          },
          {
            label: 'Risk',
            title: 'Check what is already decided',
            body: 'The order, tie rule and menu pattern are clear. The worker can add the option without redesigning the screen. This counts as a well-defined feature.',
            output: 'One new option using the existing menu.',
          },
          {
            label: 'Model',
            title: 'Give Codex the feature',
            body: 'The planner asks for Codex on this task. The dispatcher assigns Astra and includes a small example with two shows that start together.',
            output: 'Worker · Codex running Astra',
          },
          {
            label: 'Effort',
            title: 'Set effort to medium',
            body: 'Astra uses medium effort for a clearly specified feature. The worker implements the sort and tests both the time order and the tie rule.',
            output: 'Astra · medium',
          },
          {
            label: 'Review',
            title: 'Bring in one independent reviewer',
            body: 'A Claude Opus reviewer uses high effort to check the change and its tests. In the sample schedule, the two evening shows should stay in their original order.',
            output: 'One review · Opus high',
          },
        ],
      },
      {
        name: 'Change permissions',
        steps: [
          {
            label: 'Task',
            title: 'Who can edit a stage schedule?',
            body: 'The planner wants each stage editor to change only the shows on their own stage. The worker must check the rule where the server accepts changes.',
            output: 'Stage A editors may edit Stage A only.',
          },
          {
            label: 'Risk',
            title: 'One control can affect other people',
            body: 'The change determines who can edit another stage’s schedule. Even a small change to permissions calls for the team’s stricter review process.',
            output: 'Category · Access permissions',
          },
          {
            label: 'Model',
            title: 'Assign the implementation to Opus',
            body: 'The dispatcher assigns Claude Opus to implement the rule and test both outcomes. The brief asks for evidence that an allowed edit works and an unrelated stage stays unchanged.',
            output: 'Worker · Claude Opus',
          },
          {
            label: 'Effort',
            title: 'Set effort to high',
            body: 'The worker uses high effort for permission changes. The reviewers get their own effort settings, including extra high, written as xhigh in the brief.',
            output: 'Opus · high for implementation',
          },
          {
            label: 'Review',
            title: 'Three reviewers check one version',
            body: 'Claude Fable, a separate Claude Opus reviewer and Astra in Codex inspect the same version independently. Together they cover correctness, tests and security.',
            output: 'Fable high · Opus xhigh · Astra xhigh',
          },
        ],
      },
    ],
  },
  {
    id: 'reviews',
    name: 'Reviews',
    title: 'What sends a change back?',
    description: 'Compare two reviews of a free ticket picker. Which findings need a fix before the work can move on?',
    scenarios: [
      {
        name: 'Blocked selection',
        steps: [
          {
            label: 'Freeze',
            title: 'Pause edits on the ticket picker',
            body: 'The worker has redesigned the way visitors choose a free ticket. The dispatcher gives two fresh reviewers the same version, the starting point, the brief and the test results.',
            output: 'Round 1 · One design, two reviewers.',
          },
          {
            label: 'Inspect',
            title: 'Try choosing a ticket without a mouse',
            body: 'Astra tries the keyboard path while Opus checks the code and tests. Astra finds that pressing Tab skips the ticket selector. A keyboard user cannot choose a ticket.',
            output: 'Tab jumps from the show title straight to Continue.',
          },
          {
            label: 'Triage',
            title: 'Decide what must change now',
            body: 'The missing keyboard action blocks a visitor from finishing. The dispatcher sends it back for repair and saves a suggestion about extra spacing for later.',
            output: 'One blocking issue. One suggestion saved.',
          },
          {
            label: 'Repair',
            title: 'Make one repair and repeat the test',
            body: 'The worker restores keyboard access to the selector and adds a test for the original failure. The affected checks run again before the change goes back for review.',
            output: 'Tab reaches the selector. Enter chooses the ticket.',
          },
          {
            label: 'Recheck',
            title: 'Ask the reviewer who found it',
            body: 'For this small design fix, Astra checks just the repair at high effort. It passes in round two. If a blocker survives three rounds, the dispatcher decides or asks the owner. There is no fourth round.',
            output: 'Round 2 · Keyboard selection works. Review complete.',
          },
        ],
      },
      {
        name: 'Spacing suggestion',
        steps: [
          {
            label: 'Freeze',
            title: 'Hold the same design still',
            body: 'The ticket picker is ready for its first review. The dispatcher shares the same version and test results with both reviewers. Each starts without the other’s opinion.',
            output: 'Round 1 · Both reviewers inspect the same ticket picker.',
          },
          {
            label: 'Inspect',
            title: 'Compare the two findings',
            body: 'Opus confirms the selection tests cover both ticket types. Astra can select either ticket with the keyboard and suggests a little more space between the options.',
            output: 'Both choices work. One reviewer suggests more space.',
          },
          {
            label: 'Triage',
            title: 'Does the issue get in anyone’s way?',
            body: 'In this example both labels are legible, focus is visible and the controls are easy to reach. The extra space would be a preference, so the dispatcher records a minor suggestion.',
            output: 'No blockers. One suggestion for later.',
          },
          {
            label: 'Log note',
            title: 'Keep the idea with its context',
            body: 'The dispatcher saves the suggestion with the screen and the situation where the reviewer noticed it. The worker leaves the reviewed version intact.',
            output: 'Saved · Consider more space on the narrow ticket picker.',
          },
          {
            label: 'Finish',
            title: 'Close the review in one round',
            body: 'Both reviewers have finished and neither found a blocking issue. With no repair to check, the dispatcher can report the result after the first round.',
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
            title: 'Prepare a notice for the owner',
            body: 'A worker drafts an update about a new opening time. Publishing it would put words in front of visitors, so the dispatcher asks the owner to approve that action.',
            output: 'Draft · “Gates open at noon on Saturday.”',
          },
          {
            label: 'Scope',
            title: 'Name the exact action',
            body: 'The approval card identifies the draft, its destination and the latest time to start. The owner can see which text would appear and where.',
            output: 'Publish draft 3 once on the festival news page by 5 pm today.',
          },
          {
            label: 'Decision',
            title: 'Confirm and record the decision',
            body: 'The owner confirms the card on a phone with a fingerprint or PIN. The dispatcher verifies the response and records the exact approval and its evidence before anyone acts.',
            output: '4:42 pm · Approval verified for draft 3.',
          },
          {
            label: 'Action',
            title: 'Carry out only the approved step',
            body: 'The dispatcher passes the approved wording to the worker. In this example the worker publishes draft 3 once. Sending the same notice by email would need separate permission.',
            output: '4:44 pm · Draft 3 appears on the news page.',
          },
          {
            label: 'Record',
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
            title: 'Ask someone to read the draft',
            body: 'The owner is asked to look at the new opening time in a preview. The task has a Done button so the owner can signal they finished reading.',
            output: 'Task · Read the Saturday opening notice.',
          },
          {
            label: 'Scope',
            title: 'Check what the button means',
            body: 'This task asks the owner to read a draft. Publishing the notice is a separate action that needs explicit approval for that specific text and destination.',
            output: 'Requested action · Read the preview.',
          },
          {
            label: 'Decision', pending: true,
            title: 'The owner taps Done',
            body: 'The dispatcher records that the owner finished reading. The confirmation closes the wait for that task. It gives the worker no permission to publish.',
            output: 'Read complete. Publication still needs approval.',
          },
          {
            label: 'Hold', pending: true,
            title: 'Keep the draft private',
            body: 'The dispatcher asks for a decision on the exact publication request. The worker stops at the draft and leaves the public page alone.',
            output: 'Draft 3 stays in preview.',
          },
          {
            label: 'Record',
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
            title: 'Plan a time-sensitive update',
            body: 'The festival wants to announce Saturday’s opening time before the evening programme goes out. The dispatcher prepares a publication request for the owner.',
            output: 'Draft 3 · Saturday opening time.',
          },
          {
            label: 'Scope',
            title: 'Give the request a deadline',
            body: 'The approval card sets the latest time the worker could start publishing. If that time passes, the dispatcher needs a new decision.',
            output: 'Latest start · 5 pm today.',
          },
          {
            label: 'Decision', pending: true,
            title: 'The deadline passes',
            body: 'At 5:01 pm the dispatcher still has no verified approval. An expired request gives the worker no authority to publish, even if the draft has stayed the same.',
            output: '5:01 pm · The approval window has closed.',
          },
          {
            label: 'Hold', pending: true,
            title: 'Stop before publication',
            body: 'The worker leaves the notice in preview. If the team still wants to publish it, the dispatcher needs to ask again with an updated time.',
            output: 'The news page stays unchanged.',
          },
          {
            label: 'Record',
            title: 'Leave an accurate status',
            body: 'The dispatcher records the expired request and the unfinished action. A later worker can see why the draft is still waiting.',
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
            title: 'Start with the index',
            body: 'A new session opens with a question about late shows. The worker looks up the schedule in the shared index and follows the pointer to the relevant project notes.',
            output: 'Search · Which day owns a show that starts after midnight?',
          },
          {
            label: 'Context',
            title: 'Find the decision and the reason',
            body: 'The project note records the planner’s choice and why it matters. In this festival, a 1 am Sunday encore belongs with the Saturday set so visitors see the whole performance together.',
            output: 'Decision · Keep the encore with the evening set.',
          },
          {
            label: 'Queue', pending: true,
            title: 'See what is still open',
            body: 'The queue keeps one short entry per open task. It names the current state, the next step, who needs to act and where to find the work.',
            output: 'Schedule preview ready · Worker to check the 1 am encore.',
          },
          {
            label: 'Evidence', pending: true,
            title: 'Follow the link to the test results',
            body: 'The project record holds detailed checks and the version they cover. The last browser test stopped at midnight, so the worker marks the encore as unverified.',
            output: 'Evening set checked. The 1 am entry still needs a test.',
          },
          {
            label: 'Resume',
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
            title: 'Find two independent jobs',
            body: 'The dispatcher assigns one worker to the festival map and another to the schedule. Each has a separate goal and can start without waiting for the other.',
            output: 'Map · Label entrances. Schedule · Show stage names.',
          },
          {
            label: 'Isolate',
            title: 'Give each worker a separate copy',
            body: 'Each worker gets a Git worktree, a separate working copy of the project. The brief names the files they own so an edit to the map stays clear of the schedule.',
            output: 'Two working copies. Separate files.',
          },
          {
            label: 'Capacity',
            title: 'Check what the machine can handle',
            body: 'The local scheduler checks available slots, memory, system load and disk space before starting heavy work. Here a map build and a small browser test fit together.',
            output: 'Capacity available for both jobs.',
          },
          {
            label: 'Run',
            title: 'Let both jobs run',
            body: 'The map builds in one working copy while the browser checks stage names in the other. Each worker returns the command result and evidence for their own task.',
            output: 'Map build passed. Stage names visible on mobile.',
          },
          {
            label: 'Combine',
            title: 'Check the two changes together',
            body: 'The dispatcher groups related changes for review. A worker checks the combined preview so a visitor can match the stage on the schedule to the entrance on the map.',
            output: 'The preview links the stage and its entrance correctly.',
          },
        ],
      },
      {
        name: 'Low memory',
        steps: [
          {
            label: 'Split',
            title: 'Keep the same two assignments',
            body: 'The map and schedule workers can still edit separate files. The part that needs extra care is when both workers want to run heavy checks.',
            output: 'Two edits ready for testing.',
          },
          {
            label: 'Isolate',
            title: 'Keep each test with its own code',
            body: 'The workers use separate working copies. Each test can read the correct version, but both jobs draw on the same machine’s memory.',
            output: 'Two working copies on one machine.',
          },
          {
            label: 'Capacity', pending: true,
            title: 'A running build leaves too little room',
            body: 'The map build has already started. This time the scheduler cannot fit the browser test alongside it and still keep memory in reserve. The browser test waits.',
            output: 'Map build running. Browser test queued.',
          },
          {
            label: 'Wait', pending: true,
            title: 'A queued test has no verdict',
            body: 'The scheduler leaves the build running. The browser job reaches its waiting limit before the build finishes. The worker records that the test never ran and leaves the result open.',
            output: 'Wait limit reached · Browser check still due.',
          },
          {
            label: 'Retry',
            title: 'Run the missing check when it fits',
            body: 'Once capacity is available, the worker runs the browser check and reads the result. Only then can the dispatcher count both jobs as tested and send the changes for review.',
            output: 'Build passed. Browser check passed on retry.',
          },
        ],
      },
    ],
  },
]
