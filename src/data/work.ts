import projects from './projects.json'

export const categories = { all: 'All', android: 'Android', ios: 'iOS' }
export type Project = (typeof projects)[number]
export type RelatedProject = NonNullable<Project['related']>[number]
export const work = projects
export const featured = projects.slice(0, 4)
export const pathFor = (p: Project) => `/work/${p.slug}/`
export const stories: Record<string, { title: string; period: string; sections: string[][] }> = {
  alfagift: {
    title: 'Building in-app calls for Alfagift',
    period: '2025 – present',
    sections: [
      [
        'One MQTT library for both platforms',
        'My prototype worked over HTTP. Our servers required SSL, and the MQTT connection failed when I switched environments. I wrote a Kotlin Multiplatform wrapper around HiveMQ on Android and CocoaMQTT on iOS.',
        'A second problem appeared once the connection worked. Starting a new client could disconnect the first one. I fixed that by sharing a single MQTT client across the app.',
      ],
      [
        'Sign-in and registration',
        'I rebuilt both flows in Jetpack Compose. Customers enter a phone number or member card number, then the app takes them to sign-in or registration.',
        'I tied the submit button to the request state so a second tap couldn’t start another lookup while the first was still running.',
      ],
      [
        'Different recipes, one order',
        'I worked on drink customization and order history. Three cups of coffee can share a cart item even when each one has a different recipe.',
        'A cup with both less ice and less sugar still counts as one. In this demo, each combination has its own quantity so the order summary always adds up to three cups.',
      ],
    ],
  },
  'livin-merchant': {
    title: 'Building a stronger foundation for Livin’ Merchant',
    period: '2024 – 2025',
    sections: [
      [
        'A placement inside Bank Mandiri',
        'Through Diksha Teknologi, I joined the Android team working on Livin’ Merchant, a key platform supporting merchants across the Mandiri ecosystem. I contributed as an individual engineer and as a sublead, balancing feature delivery with the less visible work required to keep a financial product stable, maintainable and ready to scale.',
      ],
      [
        'Leading EcoHub from idea to delivery',
        'I led a team of three developers to deliver the EcoHub feature in under two months. I reported progress and feature status to the Android Team Lead, coordinated decisions across disciplines and worked closely with Product and QA when the ideal implementation was not immediately possible. Finding a practical workaround was part of delivering the right outcome without losing sight of quality.',
      ],
      [
        'Modernizing the engineering workflow',
        'I established Android coding standards, design patterns, architecture conventions and dependency-injection setup to make the codebase easier to extend. I also researched how Kotlin and Java SDKs could work inside Xamarin, documented SDK usage, versioning and changelogs on Confluence, and collaborated with DevOps on CI/CD improvements. These decisions helped the team move faster without making every new feature a one-off implementation.',
      ],
      [
        'Performance, security and team ownership',
        'I used profiling to investigate memory leaks and reduce unnecessary memory usage, and automated asset compression during builds to reduce the application size by 20%. I performed reverse-engineering tests and Burp Suite checks to identify security weaknesses, supported routine code reviews and pull-request merges through Bitbucket and Azure DevOps, and mentored junior developers through reviews and knowledge sharing. The role taught me to treat reliability as a product feature, not just a technical afterthought.',
      ],
    ],
  },
  moladin: {
    title: 'Building and releasing Moladin’s Android apps',
    period: '2022 – 2024',
    sections: [
      [
        'Across the Moladin product family',
        'At Moladin, I worked across the Moladin Agent App, Internal App and MOFI, delivering features that supported agents, internal operations and financing workflows. My work covered Android development, web and CRM support, release coordination and the engineering practices needed to keep several products moving together.',
      ],
      [
        'Features that met people in the field',
        'In the Moladin Agent App, I led development for Refinancing, Car Wishlist and Dealer Onboarding using Kotlin and XML. I integrated MoEngage for push notifications and used Retrofit for reliable API communication. When a feature met a product or technical constraint, I worked with QA and Product to investigate the limitation, find a workable path and make sure the final behavior was still clear for users.',
      ],
      [
        'Building internal tools and workflows',
        'In the Internal App, I built the authentication module from scratch and independently delivered an onboarding flow used across product tribes. I also supported CRM development with React and micro frontend architecture. For MOFI, I designed and implemented Loan Deviation and Provision Reduction flows with Outsystems, while collaborating with backend engineers on scalable NestJS and TypeScript APIs.',
      ],
      [
        'The release manager’s view',
        'I took on the Release Manager role across multiple cycles, overseeing the path from build and testing to Google Play deployment. That meant checking more than the code I had written: I had to understand dependencies between teams, review risks, coordinate fixes and decide whether a version was ready to ship. Regular code reviews, structured merge processes and proactive bug fixing helped keep delivery predictable as the product surface grew.',
      ],
    ],
  },
  lekasehat: {
    title: 'One care journey, three connected products',
    period: '2021 – 2022',
    sections: [
      [
        'Across three Android apps',
        'At Lekasehat, I worked on three core telemedicine products: Lekasehat User, Lekasehat Doctor and Lekasehat Pharmacy. Together, they supported the full care journey—a patient starts a consultation, a doctor reviews the case and a pharmacy prepares the prescription. Each app had a different audience and workflow, but all three had to feel like parts of one reliable healthcare ecosystem.',
      ],
      [
        'The patient experience',
        'In the Lekasehat User App, I strengthened application security with multiple Android protection layers to reduce the risk of third-party attacks and reverse engineering. I implemented real-time pharmacy search with WebSocket and improved responsiveness through efficient pagination. I also joined early feature ideation and R&D with Product Owners and Designers, then handled Play Store release management to support timely and compliant deployments.',
      ],
      [
        'Tools for doctors and pharmacies',
        'For the Doctor App, I developed and optimized doctor-facing features with Kotlin and MVVM, protected sensitive doctor data and integrated Firebase Crashlytics to monitor and resolve critical issues. I also researched referral-program capabilities and led the release process. In the Pharmacy App, I built real-time prescription bidding with WebSocket, voucher transactions for campaigns and CameraX-based prescription scanning to improve recognition accuracy and make the pharmacy workflow more convenient.',
      ],
      [
        'Working across a sensitive domain',
        'Healthcare features require more than a successful happy path. I worked closely with cross-functional teams to improve stability, investigate edge cases and make releases safer for patients, doctors and pharmacy teams. Moving between the three products gave me a broader understanding of how an Android feature affects the next person in the care journey—and why security, observability and release discipline matter just as much as the UI itself.',
      ],
    ],
  },
}
export const isCase = (p: Project) => (stories[p.slug]?.sections.length ?? 0) > 2
