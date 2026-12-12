// Memory Wall: the photo gallery in the Secret Room, unlocked after Anna reads Soban's letter.
//
// HOW TO ADD PHOTOS
// 1. Put the image files in  public/images/anna-memories/
// 2. List them below, in the order they should hang on the wall (left to right).
//    - file:    the file name exactly as it is in the folder (jpg, jpeg, png or webp)
//    - caption: the short sentence shown under the photo when Anna opens it
//    - label:   optional 1–3 handwritten words written on the polaroid on the wall
//    - frame:   optional 'polaroid' | 'wood' | 'gold' (otherwise picked automatically)
// 3. Save. The first 10 hang on the back wall; extra photos continue onto the side walls (up to 26).
//
// Photos keep their original proportions. A file that is missing or fails to load
// shows as an empty frame and is simply skipped (it never blocks the final message).

export const MEMORY_FOLDER = '/images/anna-memories/'

export const MEMORIES = [
  { file: 'memory-01.jpg', label: 'sunny days', caption: 'Squinting into the sun together, and somehow still one of my favourite pictures of us.' },
  { file: 'memory-02.jpg', label: 'mid-laugh', caption: 'Caught you mid-sentence and mid-laugh, which is exactly my favourite version of you.' },
  { file: 'memory-03.jpg', label: 'blurry but cute', caption: 'Blurry, a little crooked and completely perfect, just like most of our best moments.' },
  { file: 'memory-04.jpg', label: 'trail boss', caption: 'Hands on hips, ready to take on the trail, and honestly the whole world too.' },
  { file: 'memory-05.jpg', label: 'mirror moment', caption: 'Shopping is always better when you are laughing like that beside me.' },
  { file: 'memory-06.jpg', label: 'up to something', caption: 'That look over your glasses that says you are definitely up to something.' },
  { file: 'memory-07.jpg', label: 'pretty view', caption: 'Surrounded by trees and rocks, and you were still the prettiest view there.' },
  { file: 'memory-08.jpg', label: 'good food', caption: 'That soft little smile across the table makes every outing worth it.' },
  { file: 'memory-09.jpg', label: 'quick stop', caption: 'Even the most ordinary errand turns into a memory when you are around.' },
  { file: 'memory-10.jpg', label: 'approved', caption: 'Two thumbs up, one ridiculous filter, and absolutely zero regrets.' },
  { file: 'memory-11.jpg', label: 'main character', caption: 'You in florals, giving the mirror that "I know I look good" glance.' },
  { file: 'memory-12.jpg', label: 'dressed up', caption: 'All dressed up under the bunting, looking like we owned the whole day.' },
  { file: 'memory-13.jpg', label: 'photobomb', caption: 'Your proud thumbs up and my sneaky cameo: a perfectly balanced friendship.' },
  { file: 'memory-14.jpg', label: "can't stop", caption: 'Laughing so hard we completely forgot the camera was even there.' },
  { file: 'memory-15.jpg', label: 'night out', caption: 'Late nights always feel a little brighter with your smile in the picture.' },
  { file: 'memory-16.jpg', label: 'album cover', caption: 'Leaning on a red vintage car like we are shooting our own album cover.' },
]

export const MEMORY_TEXT = {
  exploreButton: 'Explore Your Memories ❤️',
  wallTitle: 'Our Memories',
  bannerTitle: 'The Memory Wall',
  bannerSubtitle: 'Walk up to a photo to look closer',
  interactLabel: 'View Memory',
  counter: (seen, total) => `${seen} / ${total} memories`,
  closeButton: 'Back to the wall',
  finalMessage:
    'Some moments deserve to stay forever. And this little world is just a reminder of how many beautiful memories are still waiting to be made. ❤️',
  finalClose: 'Keep looking around',
}
