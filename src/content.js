// Edit this file to change what the site shows. See ADDING_CONTENT.md.
// Photo files go in public/photos/ and are referenced as '/photos/<file name>'.

export const site = {
  title: 'Our Travels',
  subtitle: 'ADD SUBTITLE HERE',
  intro: 'ADD INTRO TEXT HERE',
}

export const trips = [
  {
    id: 'trip-1',
    title: 'ADD TRIP TITLE HERE',
    date: 'ADD DATE HERE',
    text: ['ADD TEXT HERE', 'ADD MORE TEXT HERE'],
    photos: [
      // { src: '/photos/example.jpg', caption: 'ADD CAPTION HERE' },
    ],
  },
  {
    id: 'trip-2',
    title: 'ADD TRIP TITLE HERE',
    date: 'ADD DATE HERE',
    text: ['ADD TEXT HERE'],
    photos: [],
  },
]

export const finale = {
  title: 'Next Up: ADD ROAD TRIP NAME HERE',
  date: 'ADD DEPARTURE DATE HERE',
  text: 'ADD TEXT HERE',
  stops: [
    { place: 'ADD STOP 1 HERE', note: 'ADD NOTE HERE' },
    { place: 'ADD STOP 2 HERE', note: 'ADD NOTE HERE' },
    { place: 'ADD STOP 3 HERE', note: 'ADD NOTE HERE' },
  ],
}
