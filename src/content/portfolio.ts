export const profile = {
  name: 'Abraham May',
  currentJob: {
    company: 'GS&F',
    title: 'Interactive Developer',
    location: 'Nashville, TN',
  },
  footer: {
    heading: 'Thanks for stopping by.',
    work: 'I hope it left you with a bit of curiosity and inspiration.',
    about: 'Of all the tabs you’ve got open,\nI’m glad you spent a little time in this one.',
  },
  introduction: 'I’m Abraham. My two favorite words are “What if?”',
  about: [
    'I’m a developer in Nashville. I build websites with React and TypeScript and iPhone apps with SwiftUI.',
    'Most of my apps start in one very long list in Notes. Some ideas come to me in the shower. Others wake me up in the middle of the night. I could add a new “what if” every day of the year.',
    'My brother always says the hardest part of going to the gym is putting on your shoes. For me, the hardest part of coding is opening my laptop. A good “what if” gets me to open it and start building.',
    'What if you could flip over a photo on your phone and scribble a note on the back?',
    'That one became Pixme.',
  ],
  linkedin: 'https://www.linkedin.com/in/abrahammay/',
  github: 'https://github.com/TTbone1o1',
  resumeUrl: '/Abraham_Resume.pdf',
  email: 'abrahammay1015@gmail.com',
  phone: '615-604-9977',
}

export interface Project {
  id: string
  name: string
  summary: string
  platform: 'Web' | 'iOS'
  category: string
  headline: string
  description: string
  technologies: string[]
  previewAlt: string
  hasMemo?: boolean
  url?: string
}

export const projects: Project[] = [
  {
    id: 'pixme',
    name: 'Pixme',
    summary: 'Instant photos with a flip side.',
    platform: 'iOS',
    category: 'In development',
    headline: 'Instant photos with a flip side.',
    description:
      'Press the shutter and watch a print develop on the board. Turn it over to leave a note or sketch on the back.',
    technologies: ['SwiftUI'],
    previewAlt:
      'Two October photos sit on the board. A new mirror selfie develops and flips over for the note “Me with twin :)” before dropping onto the board.',
  },

  {
    id: 'bubblr',
    name: 'Bubblr',
    summary: 'Voice notes that move as you speak.',
    platform: 'iOS',
    category: 'In development',
    headline: 'See your voice as you speak.',
    description:
      'The blob moves as you talk. Say “Good morning” and it turns into a sun. Send the note and watch the sun scatter into sparks.',
    technologies: ['SwiftUI'],
    hasMemo: true,
    previewAlt:
      'A black blob moves with my voice, turns into a sun, then breaks into golden particles that stream into the Dynamic Island as the note is shared.',
  },
  {
    id: 'portio',
    name: 'Portio',
    summary: 'A calorie tracker that starts with a photo.',
    platform: 'iOS',
    category: 'Calorie tracker',
    headline: 'Track calories with a photo.',
    description:
      'Take a photo of your meal. Portio logs it and estimates calories, protein and fat.',
    technologies: ['SwiftUI'],
    previewAlt:
      'A photo of spicy ramen shrinks while Portio scans it. Sample nutrition estimates appear, then the meal joins the daily log.',
  },
  {
    id: 'timecapped',
    name: 'TimeCapped',
    summary: 'One photo a day, with a note.',
    platform: 'iOS',
    category: 'Photo journal',
    headline: 'One photo. Forty words.',
    description:
      'I wanted a journal I could keep up with. Each day gets one photo and up to 40 words. Looking back, I can find a day by the picture I took.',
    technologies: ['SwiftUI'],
    previewAlt:
      'A city photo opens to reveal a journal entry. Choosing an earlier day on the calendar brings up a bowl of ramen.',
  },
  {
    id: 'crosi',
    name: 'Crosi',
    summary: 'One video. Three platforms.',
    platform: 'Web',
    category: 'Live website',
    headline: 'Post once. Reach three.',
    description:
      'I built a single editor for YouTube, Instagram and TikTok. Write one caption, tailor it to each platform and track each upload.',
    technologies: ['Next.js', 'React', 'TypeScript'],
    previewAlt:
      'Crosi shows its three platform connections. A shared caption is typed, then customized for YouTube.',
    url: 'https://crosi.co',
  },
]

export function projectIconPath(project: Project) {
  return `/projects/${project.id}-icon.webp`
}

export function formatCount(value: number) {
  return String(value).padStart(2, '0')
}
