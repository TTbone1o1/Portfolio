export const profile = {
  name: 'Abraham May',
  role: 'Front-end developer',
  platforms: 'Web & iOS',
  skills: ['React', 'TypeScript', 'SwiftUI'],
  about: [
    'I’m Abraham, a front-end developer building apps for the web and iOS.',
    'I like starting with a small frustration. I kept writing the same caption for three different platforms, so I built Crosi. I wanted to keep a journal without filling a page every day, so I made TimeCapped.',
  ],
  linkedin: 'https://www.linkedin.com/in/abrahammay/',
  github: 'https://github.com/TTbone1o1',
  resumeUrl: '',
  email: '',
  phone: '',
}

export const profilePages = ['About', 'Résumé', 'Contact'] as const
export type ProfilePage = (typeof profilePages)[number]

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
      'A dog eyes a muffin in the viewfinder. The print develops, flips over for a “Nice try! :)” note and turns back.',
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
    id: 'portio',
    name: 'Portio',
    summary: 'A food journal that starts with a photo.',
    platform: 'iOS',
    category: 'Food journal',
    headline: 'A food journal that starts with a photo.',
    description:
      'Take a photo of your meal. Portio logs it and estimates calories, protein and fat.',
    technologies: ['SwiftUI'],
    previewAlt:
      'A photo of spicy ramen shrinks while Portio scans it. Sample nutrition estimates appear, then the meal joins the daily log.',
  },
  {
    id: 'bubblr',
    name: 'Bubblr',
    summary: 'Voice notes that move as you speak.',
    platform: 'iOS',
    category: 'In development',
    headline: 'See your voice as you speak.',
    description:
      'I built a little character that moves as you talk. Say “I love you” and it turns into a heart you can replay, save or share.',
    technologies: ['SwiftUI'],
    previewAlt:
      'A pink heart pulses during playback, bursts into tiny hearts and settles into the list of saved recordings.',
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
