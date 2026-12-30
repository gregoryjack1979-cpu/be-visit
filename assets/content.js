/* Bathroom Excellence appointment pages: all wording and settings.
   Copy comes from Jack's kit (reminder-content.json, 28 Dec 2026).
   "{rep}" is replaced with the salesperson's first name from the booking.
   No customer data and no keys belong in this file. */
window.BE_CONFIG = {
  apiBase: 'https://portal.dreamsetter.net/api/be/appt/',
  officePhone: '(636) 795-4643',
  officePhoneHref: 'tel:+16367954643',
  reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Bathroom+Excellence&query_place_id=ChIJr8heXMSoGiIRy63mAmhJmFY',
  privacyUrl: 'https://gregoryjack1979-cpu.github.io/Bathroom-Excellence-Form-/privacy.html',
  // Jack's welcome video is used for every booking for now (Marvin's choice).
  videoPresenter: 'Jack',
  // Jack/Marvin (30 Dec): customers see "your manager", never the salesperson's name.
  // false = old behaviour with the rep's first name.
  managerWording: true,
  fallbackVideoUrl: 'https://vid.cdn-website.com/1a4563b4/videos/67d4f687-c4b1-45bc-bc52-1255e00e13dc_bull-park-video-v.mp4',
  fallbackVideoPoster: 'https://irp.cdn-website.com/1a4563b4/dms3rep/multi/67d4f687-c4b1-45bc-bc52-1255e00e13dc_bull-park-video.v2.0000000.jpg',
  videoPageUrl: 'https://www.bathroomexcellence.com/ballpark-video',
  repTitles: { Jack: 'Sales Manager' },
  // Real photos only (never AI images of real people). Empty = round initial.
  // Add e.g. Jack: '../assets/rep-jack.jpg' once his photo is in assets/.
  repPhotos: {},
  // 3-hours page rep card (Jack, 30 Dec). Shown only when the portal sends rep_phone.
  repCardBanner: 'See you in 3 hours! 👋',
  // Sample pages at /a/#preview/<service>/<stage>[/<status>] for team review.
  // Set to false before customers get links.
  allowPreview: false
};

window.BE_CONTENT = {
  services: {
    shower: {
      label: 'Shower or tub conversion',
      price: 5900,
      managerLine: 'Don’t overspend. Keep your appointment with {rep} before making your final decision.',
      image: '../assets/shower-concept.jpg',
      imageAlt: 'Tub and shower before-and-after design concept: an older bathtub becomes a modern walk-in shower.',
      conceptNote: ''
    },
    full: {
      label: 'Full bathroom remodel',
      price: 11900,
      // PENDING JACK (#2, competitor-price claim): one-line swap.
      managerLine: 'As manager, I’m able to offer full remodels for usually the price our competition offers for just the shower remodel.',
      image: '../assets/full-concept.jpg',
      imageAlt: 'Full bathroom remodel concept: dated oak and beige finishes become a navy vanity, pale-gray flooring, fresh paint and a barn-style sliding glass shower door with vertical side handles.',
      conceptNote: ''
    },
    custom: {
      label: 'Custom bathroom project',
      price: 17900,
      // PENDING JACK (#1, says custom costs less than a full remodel): one-line swap.
      managerLine: 'As manager, I offer custom projects that, generally speaking, cost less than a small, tiny whole-bathroom full remodel.',
      scope: 'Reimagine the bathroom you have—or create a brand-new bathroom where there wasn’t one before.',
      image: '../assets/custom-concept.jpg',
      imageAlt: 'Custom remodel concept: a partition wall is removed to expand a dated bathroom, adding a freestanding tub, forest-green vanity, new flooring and a barn-style sliding glass shower door. The dashed line marks the former wall.',
      conceptNote: 'Concept: a wall removed to make room for a freestanding tub. The dashed line marks the former wall. '
    }
  },
  // Shown above the greeting until the customer confirms (Jack, 30 Dec).
  bookedCallout: ['You’re booked now.', 'Please confirm below\u00a0👇'],
  bookedCalloutSub: 'Don’t let anyone else take your spot.',
  // Blank or unknown service from the portal shows the full remodel page (Marvin's choice).
  defaultService: 'full',
  stages: {
  "day-1": {
    "eyebrow": "A LITTLE HELLO FROM JACK",
    "fact": "The Gateway Arch is 630 feet tall—and 630 feet wide at its base. Now that’s a commitment to proportions.",
    "source": "https://www.nps.gov/jeff/faqs.htm",
    "sourceLabel": "National Park Service",
    "headline": {
      "shower": "Your bathroom called. It wants an upgrade.",
      "full": "Let’s give the whole room a fresh start.",
      "custom": "Big ideas. Your bathroom."
    },
    "body": {
      "shower": "Your shower doesn’t need another pep talk. It needs a plan. We’re looking forward to hearing what you’d like to change.",
      "full": "Even the mirror is ready for a change. We’ll help you think through the room, one good idea at a time.",
      "custom": "Your inspiration folder has entered the chat. Save your favorites and bring them to your visit with {rep}."
    }
  },
  "day-2": {
    "eyebrow": "A FRESH IDEA FOR YOUR DAY",
    "fact": "A faucet dripping once per second can waste more than 3,000 gallons in a year. That little drip has a surprisingly big résumé.",
    "source": "https://www.epa.gov/watersense/fix-leak-week",
    "sourceLabel": "EPA WaterSense",
    "headline": {
      "shower": "Give your shampoo bottles a proper home.",
      "full": "A fresh start, from floor to ceiling.",
      "custom": "Your wish list is welcome here."
    },
    "body": {
      "shower": "A shelf here, a better layout there. Sometimes the little things make the shower feel much more like yours.",
      "full": "Bring the things you love—and the things you’re tired of looking at. Both belong in the conversation.",
      "custom": "A favorite finish? More storage? Something you spotted and can’t stop thinking about? {rep} wants to hear it."
    }
  },
  "day-3": {
    "eyebrow": "LET’S TALK ABOUT YOUR EVERYDAY",
    "fact": "WaterSense showerheads use no more than 2 gallons per minute, compared with 2.5 for a standard showerhead. Small fixture, big conversation.",
    "source": "https://www.epa.gov/watersense/showerheads",
    "sourceLabel": "EPA WaterSense",
    "headline": {
      "shower": "Shower thoughts deserve a good shower.",
      "full": "Your bathroom can have a fresh chapter.",
      "custom": "Make room for your kind of beautiful."
    },
    "body": {
      "shower": "Better storage, an easier entry, or simply a look you love—tell {rep} what would make your everyday routine better.",
      "full": "The old vanity has had a good run. Let’s talk through what you’d love to see in its next chapter.",
      "custom": "You don’t have to know every material or finish. Bring your ideas; we’ll help you ask the right questions."
    }
  },
  "day-4": {
    "eyebrow": "A LITTLE LOCAL FUN",
    "fact": "There’s no restroom at the top of the Gateway Arch. Even a 630-foot landmark could use a bathroom conversation.",
    "source": "https://www.nps.gov/jeff/faqs.htm",
    "sourceLabel": "National Park Service",
    "headline": {
      "shower": "Your morning routine deserves better scenery.",
      "full": "Let’s retire the ‘we’ll do it someday.’",
      "custom": "Dream a little. Bring the pictures."
    },
    "body": {
      "shower": "There’s only so long you can pretend that old shower is ‘vintage.’ Let’s talk about a change that suits your home.",
      "full": "Someday has an appointment now. {rep} will help you talk through your priorities for the whole room.",
      "custom": "You can bring a mood board, a screenshot or just a very enthusiastic description. We’re ready for all three."
    }
  },
  "day-5": {
    "eyebrow": "YOUR IDEAS ARE THE STARTING POINT",
    "fact": /* PENDING JACK (#5, EPA figure may be ~8 gal/day): one-line swap. */ "EPA estimates that turning off the tap while brushing can save as much as 3,000 gallons a year. Your toothbrush doesn’t need a running soundtrack.",
    "source": "https://www.epa.gov/watersense/bathroom-faucets",
    "sourceLabel": "EPA WaterSense",
    "headline": {
      "shower": "Your bathroom deserves its own before-and-after moment.",
      "full": "One room. Plenty of possibilities.",
      "custom": "Let’s turn ‘what if’ into a conversation."
    },
    "body": {
      "shower": "Bring your ideas, your questions, and the one thing you’d love to change. {rep} will help you picture what comes next.",
      "full": "A remodel starts with your priorities. More storage, a new look, a better layout—tell us what matters most.",
      "custom": "Your custom project should begin with your ideas. Let’s discuss the possibilities, the details and your budget together."
    }
  },
  "24-hours": {
    "eyebrow": "ALMOST HERE",
    "fact": "At 2.5 gallons per minute, an eight-minute shower uses 20 gallons. The math is easy; choosing a favorite finish might take longer.",
    "source": "https://www.epa.gov/watersense/showerheads",
    "sourceLabel": "Based on EPA’s standard showerhead flow rate",
    "headline": {
      "shower": "Almost here. Let’s talk shower possibilities.",
      "full": "Almost here. Let’s talk about the whole room.",
      "custom": "Almost here. Your ideas have an appointment."
    },
    "body": {
      "shower": "We’re looking forward to seeing you at the time below. Have your questions ready and keep a little space for new ideas.",
      "full": "No need to make it showroom-perfect. We’re coming to talk about the bathroom you have and the one you’d like.",
      "custom": "Gather your favorite inspiration photos and your must-haves. {rep} is looking forward to talking through them with you."
    }
  },
  "3-hours": {
    "eyebrow": "SEE YOU SOON",
    "fact": "Three hours is 180 minutes. That’s plenty of time to remember the one bathroom question you didn’t want to forget. Write it down!",
    "source": "",
    "sourceLabel": "",
    "headline": {
      "shower": "We’ll see you soon. Bring your shower thoughts.",
      "full": "We’ll see you soon. Let’s plan your fresh start.",
      "custom": "We’ll see you soon. Big ideas welcome."
    },
    "body": {
      "shower": "Your visit with {rep} is coming up. No need to roll out a red carpet—a clear path to the bathroom will do nicely.",
      "full": "Your questions, your ideas, your bathroom. We’re looking forward to putting it all together with you.",
      "custom": "One last check of the time and address below, and you’re ready. We’re looking forward to hearing what you have in mind."
    }
  }
}
};
