/* English guide texts. Same structure as guide.js (Turkish). General information, not medical advice. */
(function () {
  var STAGES = [
    {
      max: 4, id: 0, title: '0-3 months: Your baby leads the sleep',
      nap: 'Naps are irregular and can add up to 4-5 a day.',
      points: [
        'Sleep training is not recommended at this age. Feeding, holding and rocking to sleep are all normal.',
        'The day-night rhythm settles slowly: keep days bright and noisy, nights dim and quiet.',
        'Awake time is short. Treat yawning, looking away and fussing as sleepy cues.',
        'Every sleep should be on the back, on a firm, empty sleep surface.'
      ],
      steps: [
        '<b>Prepare.</b> Dim room, the same short routine every time (diaper, lullaby).',
        '<b>Put your baby down when you see sleepy cues:</b> yawning, looking away, fussing.',
        '<b>Falling asleep in arms, while feeding or while rocking</b> is fine at this age.',
        '<b>Once in deep sleep,</b> lay your baby on the back on a firm, empty surface.',
        '<b>Frequent waking and frequent feeding</b> are expected at this age. They are not a step back.'
      ],
      night: 'The most likely reason for night waking is hunger. Check feeding, diaper and gas first.',
      heavy: 'Do not expect long stretches of crying at this age. Focus on soothing your baby. If there is fever, poor feeding or anything unusual, see a doctor.',
      trend: 'Growth spurts, gas and feeding patterns', ready: 'No target step is needed at this age. Logging is enough to see the pattern.'
    },
    {
      max: 6, id: 1, title: '4-6 months: Sleep cycles are changing',
      nap: 'Usually 3-4 naps a day. Bedtime can move earlier.',
      points: [
        'Around month 4 sleep cycles mature and night waking can increase. This is a temporary phase.',
        'Practising rolling also happens in sleep, and your baby may want to stay on the tummy.',
        'A good time to build a steady routine: bath, feed, lullaby, bed.',
        'Talk with your doctor before starting sleep training. Not every baby is ready at this age.'
      ],
      steps: [
        '<b>Prepare.</b> Dim room, the same lullaby or white noise every time. Check diaper and hunger.',
        '<b>Put your baby in the crib drowsy but awake.</b> Eyes starting to close is enough.',
        '<b>Start at your target step: {hedef}.</b> Stay 3-5 minutes on each step.',
        '<b>If your baby does not settle, go up one step</b> and do not come back down in the same session.',
        '<b>If you moved to holding or feeding,</b> put your baby back in the crib once calm and finish there.',
        '<b>If it passes 30-40 minutes,</b> finish the sleep with support. This is not a step back.'
      ],
      night: 'Night hunger is still likely at this age. Check feeding and diaper first, then use the lightest step.',
      heavy: 'Crying is heavy. It could be the 4-month change or tiredness. Do not lower your target; go up one step and start naps a little earlier.',
      trend: 'The 4-month sleep change, rolling practice and teething', ready: null
    },
    {
      max: 7.5, id: 2, title: '6-7.5 months: Solids, teething and sitting',
      nap: 'Mostly 3 naps a day. The last one may be a short “bridge” nap.',
      points: [
        'Starting solids and teething can disturb sleep. It can last from a few days to a few weeks.',
        'Your baby starts trying to sit and crawl. Give free floor time during the day.',
        'Night feeding needs change. Ask your doctor about night nursing or formula.',
        'The first signs of separation anxiety may appear.'
      ],
      steps: [
        '<b>Prepare.</b> Dim room, the same lullaby or white noise every time. Check diaper and hunger.',
        '<b>Put your baby in the crib drowsy but awake.</b> Eyes starting to close is enough.',
        '<b>Start at your target step: {hedef}.</b> Stay about 5 minutes on each step. If crying comes and goes you can stay longer.',
        '<b>If your baby does not settle, go up one step</b> and do not come back down in the same session.',
        '<b>If you moved to holding or feeding,</b> put your baby in the crib before they fall asleep once calm and finish there.',
        '<b>If it passes 40 minutes</b> or your baby is very tired, finish the sleep with support. This is not a step back.'
      ],
      night: 'If your baby wakes at night, try the lightest step first (pacifier, voice, touch), then go up one step. If gas or teething pain is the problem, relieve that first.',
      heavy: 'Crying is heavy. Teething, solids or a new skill may be disturbing sleep. Do not lower your target for now; stay on the same step or one above.',
      trend: 'Teething, solids and new skills', ready: null
    },
    {
      max: 9, id: 3, title: '7.5-9 months: Separation anxiety and the 8-month leap',
      nap: '3 naps a day. Between 8-9 months the third nap may shrink and the move to 2 naps can begin.',
      points: [
        'Separation anxiety starts: your baby may cry when they cannot see you. It is a healthy sign of attachment.',
        'Crawling and pulling up continue in sleep too, and lots of rolling is normal.',
        'If the 3rd nap keeps getting shorter and bedtime gets harder, it may be time for 2 naps.',
        'Teething and the 8-month leap can last a few weeks. Holding your target steady for a while is reasonable.'
      ],
      steps: [
        '<b>Prepare.</b> Dim room, the same lullaby or white noise every time. Check diaper and hunger.',
        '<b>Put your baby in the crib drowsy but awake.</b> Eyes starting to close is enough.',
        '<b>Start at your target step: {hedef}.</b> Stay about 5 minutes on each step. If crying comes and goes you can stay longer.',
        '<b>If your baby does not settle, go up one step</b> and do not come back down in the same session.',
        '<b>If you moved to holding or feeding,</b> put your baby in the crib before they fall asleep once calm and finish there.',
        '<b>If it passes 40 minutes</b> or your baby is very tired, finish the sleep with support. This is not a step back.'
      ],
      night: 'If your baby wakes at night, try the lightest step first (pacifier, voice, touch), then go up one step. If gas or teething pain is the problem, relieve that first.',
      heavy: 'Crying is heavy. Until teething or the 8-month leap passes, it is reasonable to stay on the same step or even one above.',
      trend: 'Teething, the 8-month leap and separation anxiety', ready: null
    },
    {
      max: 12, id: 4, title: '9-11 months: Two naps, strong separation anxiety',
      nap: 'Most babies settle into 2 naps: morning and afternoon. Bedtime between 7:00-8:00 pm works well.',
      points: [
        'Separation anxiety can be strong in these months. A short, calm, always-the-same goodnight helps.',
        'Your baby may not know how to get down after standing in the crib. Practise sitting down during the day.',
        'Fixed sleep times and a fixed routine help most at this stage.',
        'If your baby wakes at night wanting to play, stay short and boring: no light, little talking.'
      ],
      steps: [
        '<b>Prepare.</b> Dim room, the same short routine: bath, feed, book or lullaby.',
        '<b>Put your baby in the crib drowsy but awake</b> and say a short, calm goodnight.',
        '<b>Start at your target step: {hedef}.</b> Stay about 5 minutes on each step.',
        '<b>If standing up,</b> lay them down calmly, touch briefly and leave. Do not talk for long.',
        '<b>If your baby does not settle, go up one step</b> and do not come back down in the same session.',
        '<b>If it passes 40 minutes,</b> finish the sleep with support. This is not a step back.'
      ],
      night: 'If your baby is standing in the crib, lay them down and touch briefly without long interaction. Hunger and teething are also possible causes.',
      heavy: 'Crying is heavy. Separation anxiety and standing up make sleep harder in these months. Do not lower your target, stay with the routine.',
      trend: 'Separation anxiety, standing up and teething', ready: null
    },
    {
      max: 15, id: 5, title: '12-15 months: Walking and getting ready for one nap',
      nap: 'Mostly 2 naps. Between 12-18 months most children move to one nap.',
      points: [
        'Learning to walk can affect sleep, and your baby may want to stand up and practise at night too.',
        'If the morning nap is resisted or the midday nap gets very short, the move to one nap may be near.',
        'If 2 naps still work well, do not rush.',
        'Ask your doctor about night feeding and pacifier or bottle habits.'
      ],
      steps: [
        '<b>Prepare.</b> Dim room, the same routine every time: bath, feed, book, lullaby.',
        '<b>Put your baby in bed drowsy but awake</b> and say a short goodnight.',
        '<b>Start at your target step: {hedef}.</b> Stay about 5 minutes on each step.',
        '<b>If your baby does not settle, go up one step</b> and do not come back down in the same session.',
        '<b>If they want to play,</b> stay short and boring: no light, little talking.',
        '<b>If it passes 40 minutes,</b> finish the sleep with support. This is not a step back.'
      ],
      night: 'If your baby wakes wanting to play, stay short and boring: no light, little talking. Think about molar teething pain too.',
      heavy: 'Crying is heavy. The walking leap, molars and the nap transition can land in the same period. Hold your target steady for a while.',
      trend: 'The walking leap, molars and the nap transition', ready: null
    },
    {
      max: 999, id: 6, title: '15 months and beyond: One nap and limits',
      nap: 'Usually one midday nap of 1.5-2.5 hours.',
      points: [
        'Bedtime “one more” requests and limit testing begin. A fixed, short routine and consistency work.',
        'Imagination and fears can increase night waking. Give calm reassurance.',
        'If the nap runs too long, bedtime moves later. Try to end the nap around 3:00-3:30 pm.',
        'If your child starts climbing out of bed, review room safety again.'
      ],
      steps: [
        '<b>Prepare.</b> Dim room, the same routine every time: bath, brushing teeth, book, lullaby.',
        '<b>Put your child in bed drowsy but awake</b> and say a short, calm goodnight.',
        '<b>Start at your target step: {hedef}.</b> Stay about 5 minutes on each step.',
        '<b>If they get out of bed,</b> walk them back quietly, say little, and do it the same way every time.',
        '<b>If they are afraid,</b> give brief reassurance and leave the room.',
        '<b>If it passes 40 minutes,</b> finish the sleep with support. This is not a step back.'
      ],
      night: 'If your child wakes, stay calm and brief. It may be a bad dream or a fear; give short reassurance and take them back to bed.',
      heavy: 'Crying is heavy. It could be limit testing, fears or a developmental leap. Stay consistent and hold your target steady for a while.',
      trend: 'Limit testing, fears and teething', ready: null
    }
  ];

  var MOT = {
    genel: [
      'Working on sleep is tiring. Noticing that and carrying on is what a good parent does.',
      'Not every night will be the same. Good nights and bad nights are both part of the process.',
      'Your baby is learning this with you. There is no need to rush.',
      'Even a small step today counts as progress.',
      'You do not have to be perfect. A good-enough parent is enough.',
      'Your tiredness is real. If you can, ask for help with a short rest today.',
      'Just keeping a log shows you are trying to understand your baby’s rhythm.',
      'Your baby feels safe with your voice, your smell and your touch. That is already the biggest support.',
      'Sleep is a skill. Skills grow with repetition and time.',
      'Do not compare. Every baby learns at their own pace.',
      'Be kind to yourself today too. You are tired as well.',
      'A hard day is not a step back. Tomorrow is a new try.',
      'Take turns with your partner. You do not have to carry this alone.',
      'Night hours feel long, but morning always comes.',
      'Drink some water and eat something. To look after your baby, you need looking after too.',
      'Sleep patterns settle over weeks. Tonight is not the whole story.'
    ],
    zor: [
      'Caring for a baby who cries a lot is wearing. What you feel is normal. Take a deep breath.',
      'You had a hard day. It is not your failure or your baby’s.',
      'There are days with heavy crying. Being there is already the most important thing.',
      'If today was very hard, dropping the target to soothe your baby is not a step back. You can try again tomorrow.',
      'Take a breath. If your baby is safe, a short break is your right.',
      'If the crying wore you down, do not carry it alone. Ask your partner or someone close for support.'
    ],
    iyi: [
      'Based on your logs, recent sleeps are getting easier. Your effort is paying off!',
      'There is progress. It may look small, but these steps add up.',
      'Your baby is learning and so are you. You are doing great.',
      'Your patience is working. Do not forget to celebrate this good run.',
      'Recent sleeps went well. That is the result of your consistency.'
    ],
    gece: [
      'Night wakefulness is hard, but you are not alone. Morning will come.',
      'Being on night duty means a lot. Your baby will fall asleep again.',
      'At these hours patience is your biggest strength. You are doing very well.',
      'Brief wakings are a temporary phase. This will pass too.'
    ]
  };

  var FADE = [
    { t: 'Continuous patting', d: 'A gentle pat about once a second, in breathing rhythm. Without breaks.', cyc: null },
    { t: 'Pat with short pauses', d: 'Pat 10 s, pause 3 s (keep your hand resting on your baby), repeat.', cyc: [10, 3] },
    { t: 'Equal pat and pause', d: 'Pat 5 s, pause 5 s.', cyc: [5, 5] },
    { t: 'Little pat, long pause', d: 'Pat 3 s, pause 10 s.', cyc: [3, 10] },
    { t: 'Hand only', d: 'No patting. Your hand rests still on the back or chest.', cyc: null },
    { t: 'Hand nearby', d: 'Your hand is in the crib, close but not touching. If crying starts, go back one stage.', cyc: null }
  ];
  var FADE_CARRY = [
    { t: 'Rocking on your legs', d: 'As you do now: legs stretched out, baby lying on your legs, rhythmic rocking.', cyc: null, w: 'ROCK' },
    { t: 'Slower, smaller rocking', d: 'Same position, rock a little slower and smaller each time.', cyc: null, w: 'SLOWER' },
    { t: 'Still on your legs', d: 'No rocking. Baby lies on your legs, with only gentle patting or shushing.', cyc: null, w: 'STILL' },
    { t: 'Slide to the side', d: 'As the eyes close, slide your baby onto the bed or crib right next to you. One hand on top, with your other hand or leg still touching.', cyc: null, w: 'BESIDE' },
    { t: 'Touch in bed', d: 'No leg contact, only your hand on top. After this, move on to the “Reduce touch” stages.', cyc: null, w: 'HAND' }
  ];
  var METHODS = [
    { t: 'Gradual withdrawal (reducing touch)',
      s: ['Your baby is in the crib and you are next to them. You touch and pat without picking up.',
          'You reduce the patting stage by stage (the 6 stages above), then take your hand away.',
          'If crying increases, go back one stage for that session and continue once calm.',
          'Move up a stage when crying was low in the last 3 sleeps. Stay on the same stage during leaps and teething days.'],
      e: 'There is only one controlled study of the “chair method / camping out” approach that reduces your presence (9-18 months, 48 children): time to fall asleep and night waking went down, and no one dropped out. The authors do not yet give a formal recommendation because the evidence is limited. Reducing the number of pats is this app’s adaptation and has no study of its own.' },
    { t: 'Pick up, put down',
      s: ['Put your baby in the crib drowsy but awake.',
          'If crying starts, pick up and hold until calm.',
          'As soon as your baby is calm, put down again before they fall asleep. Repeat if needed.',
          'If it passes 30-40 minutes, finish with support.'],
      e: 'I did not find this evaluated separately in the reviews I used. For some babies picking up and putting down increases arousal. If your baby cries more because of it, holding in the crib and touch may suit better.' },
    { t: 'Shifting bedtime',
      s: ['Move bedtime to the time your baby naturally falls asleep (so you do not struggle long in the crib while awake).',
          'As time to fall asleep gets shorter, move bedtime earlier by 15 minutes every 2-3 days.'],
      e: 'In one small study (6-16 months, 15 children) it reduced time to fall asleep and night waking. Evidence is limited. You can adjust the bedtime in your log according to this method.' }
  ];
  var SOURCES = [
    { t: 'AASM practice parameters (Mindell et al., 2006)', u: 'https://aasm.org/wp-content/uploads/2017/07/PP_NightWakingsChildren.pdf' },
    { t: 'Behavioral sleep interventions, systematic review (Sleep Medicine Reviews, 2024)', u: 'https://sommeilenfant.org/images/documents/Lecuelle2024.pdf' },
    { t: 'Sleep and settling interventions, rapid review (Sax Institute)', u: 'https://www.saxinstitute.org.au/wp-content/uploads/Sleep-and-Settling-Interventions-Evidence-Check.pdf' }
  ];
  var NAPCOUNT = { 4: '3-4', 5: '3', 6: '2-3', 7: '2-3', 8: '2 (sometimes 3)', 9: '2', 10: '2', 11: '2', 12: '2 (sometimes 1)', 13: '2', 14: '2 (sometimes 1)', 15: '1', 16: '1', 17: '1', 18: '1' };
  var WIN_SOURCES = [
    { t: 'Sleep Lady: wake windows by age', u: 'https://sleeplady.com/baby-sleep/wake-windows-by-age/' },
    { t: 'Newton Baby: wake windows by month', u: 'https://newtonbaby.com/blogs/parenting-kids/wake-windows-by-age' },
    { t: 'Cradlewise: first-year sleep schedule', u: 'https://cradlewise.com/blog/baby-sleep-schedule-first-year' },
    { t: 'Little Ones: baby sleep schedule', u: 'https://www.littleones.co/blogs/our-blog/baby-sleep-schedule' }
  ];

  window.UykuGuideEN = { STAGES: STAGES, MOT: MOT, FADE: FADE, FADE_CARRY: FADE_CARRY, METHODS: METHODS, SOURCES: SOURCES, NAPCOUNT: NAPCOUNT, WIN_SOURCES: WIN_SOURCES };
})();
