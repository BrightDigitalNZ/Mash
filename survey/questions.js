// The survey's questions, from the founders' "Crux validation survey" document.
// One definition, used by the page (app.js) and by the server check (api/submit.js),
// so the two cannot drift. Changing wording here changes what is written to the sheet;
// the Summary tab's formulas match on the option text, so update those too.

(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CRUX_QUESTIONS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var EMAIL = {
    id: 'q10_email',
    kind: 'email',
    label: 'My email is',
    placeholder: 'e.g. you@example.com',
    error: 'Add an email address so we can reach you.',
  };

  return [
    {
      id: 'q1',
      type: 'choice',
      title: 'Which describes you right now?',
      options: [
        { label: 'Single and open to meeting someone' },
        { label: 'Single and not looking' },
        { label: 'In a relationship' },
      ],
    },
    {
      id: 'q2',
      type: 'choice',
      title: 'In the past 12 months, have you tried to set up two people you know?',
      options: [
        { label: 'Yes, more than once' },
        { label: 'Yes, once' },
        { label: 'No, but I have thought about it' },
        { label: 'No' },
      ],
    },
    {
      id: 'q3',
      type: 'choice',
      title: 'How many single friends could you name right now that you would happily introduce on Nudge?',
      options: [{ label: 'None' }, { label: '1 or 2' }, { label: '3 to 5' }, { label: '6 or more' }],
    },
    {
      id: 'q4',
      type: 'scale',
      title: 'If a close friend asked you today to introduce them on Nudge, how likely are you to write a line about them?',
      low: 'Would not',
      high: 'Would do it today',
    },
    {
      id: 'q5',
      type: 'scale',
      title: 'If you were single, how comfortable would you be asking two friends to introduce you?',
      low: 'Would not ask',
      high: 'No problem',
    },
    {
      id: 'q6',
      type: 'scale',
      title: 'If a friend introduced you on Nudge and sent you an invite, how likely are you to join?',
      note: 'Answer as if you were single if you are not.',
      low: 'Would ignore it',
      high: 'Would join that day',
    },
    {
      id: 'q7',
      type: 'choice',
      // Until 1 December 2026 this asked about A$99 once. The founders changed the offer.
      title: 'Nudge would cost $49 once to meet your match, guaranteed. No monthly fee and no time limit. Which is closest to your view?',
      options: [
        { label: 'I would pay that' },
        {
          label: 'I would pay, but less',
          follow: {
            id: 'q7_max',
            kind: 'amount',
            label: 'The most I would pay is',
            prefix: '$',
            placeholder: 'e.g. 30',
            error: 'Add the most you would pay, in dollars.',
          },
        },
        { label: 'I would pay more than that if it worked' },
        { label: 'I would not pay for it' },
      ],
    },
    {
      id: 'q8',
      type: 'text',
      title: 'Which part of the prototype was confusing, slow or off-putting?',
      placeholder: 'Anything that made you pause',
    },
    {
      id: 'q9',
      type: 'text',
      title: 'What is the main reason you would not use Nudge?',
      placeholder: 'Be blunt',
    },
    {
      // Added 30 November 2026, asking about Crux. From 2 December 2026 it asks about Nudge, and
      // the answer is stored as "Name (Nudge): ..." so the two sets of answers stay apart.
      id: 'q12',
      type: 'choice',
      title: 'What do you think of the name Nudge for a dating app?',
      options: [{ label: 'Love it' }, { label: 'Like it' }, { label: 'Not sure' }, { label: "Don't like it" }],
    },
    {
      // Added 1 December 2026. Optional. Stored in the comments column after the name
      // answer, as "Instead: ...".
      id: 'q13',
      type: 'text',
      title: "If it wasn't called Nudge, what would you call it?",
      placeholder: 'Optional. Any name that comes to mind',
    },
    {
      id: 'q10',
      type: 'choice',
      title: 'Would you like to be a founding member when Nudge launches?',
      note: 'We will only use your email to contact you about Nudge. Ask us to delete it at any time.',
      options: [
        { label: 'Yes', follow: EMAIL },
        { label: 'Yes, as a matchmaker only', follow: EMAIL },
        { label: 'No thanks' },
      ],
    },
    {
      id: 'q11',
      type: 'text',
      title: 'Any other comments or questions?',
      placeholder: 'Optional',
    },
  ];
});
