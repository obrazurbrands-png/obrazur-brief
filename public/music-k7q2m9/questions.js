// Бриф для George: музыкальная SaaS-платформа. Здесь все тексты и вопросы.
// type: text | area | one (один вариант) | many (несколько, max — предел) | scales | works | files
window.BRIEF = {
  id: 'music-k7q2m9',
  subject: 'Brand brief: music platform (George)',
  client: 'George', // имя в письме; контакты клиента уже известны, в брифе их не спрашиваем
  email: 'obrazur@icloud.com',
  formKey: 'f0f584be-ad33-4626-be54-87da456d1fbc', // публичный ключ Web3Forms, тот же, что у формы на сайте
  title: 'Brand brief',
  intro:
    'Hi George. Your answers here will shape the logo and the identity. Short and honest works best, and you can skip anything you are not sure about.',
  note: 'Text answers are saved in this browser as you type, so you can stop and come back on the same device.',
  sections: [
    {
      title: 'What I know so far',
      hint: 'From your emails, so you don’t have to repeat it.',
      facts: [
        ['Product', 'A SaaS platform where labels and independent artists manage their music production'],
        ['Core idea', 'Music and harmony'],
        ['Colours', 'No preferences'],
        ['Start', 'As soon as possible'],
      ],
      items: [{ id: 'changes', type: 'area', label: 'Has anything changed, or is something missing?' }],
    },
    {
      title: 'The new name',
      hint: 'The logo starts here, so please check the spelling twice.',
      items: [
        { id: 'name', type: 'text', label: 'Final brand name', help: 'Exactly as it should appear, with capitals and spaces.', required: 'Please enter the final brand name.' },
        { id: 'domain', type: 'text', label: 'Domain' },
        { id: 'name_story', type: 'area', label: 'What does the name mean, and how is it pronounced?' },
        { id: 'pillar', type: 'one', label: 'Is music and harmony still the core idea with the new name?', options: ['Yes, both', 'More about music', 'More about harmony', 'It has changed'] },
        { id: 'legal', type: 'one', label: 'Has the new name been checked for trademarks?', options: ['Yes, it is clear', 'In progress', 'Not yet'] },
      ],
    },
    {
      title: 'The platform',
      items: [
        { id: 'pitch', type: 'area', label: 'How would you explain the platform to an artist in two sentences?', required: 'Please describe the platform in a sentence or two.' },
        { id: 'features', type: 'many', label: 'What can people do in the first version?', options: ['Plan releases', 'Manage projects and tasks', 'Share files and demos', 'Work with collaborators', 'Track rights and royalties', 'Handle contracts', 'Distribute music', 'See analytics'] },
        { id: 'better', type: 'area', label: 'What do labels and artists use today, and why is your platform better?' },
        { id: 'stage', type: 'one', label: 'Where is the product now?', options: ['Idea', 'In development', 'Beta', 'Live'] },
      ],
    },
    {
      title: 'The people',
      items: [
        { id: 'audience', type: 'one', label: 'Who matters most at launch?', options: ['Labels', 'Independent artists', 'Both equally'] },
        { id: 'customer', type: 'area', label: 'Describe one typical customer', help: 'Their role, the size of their team, the music they make, what frustrates them.' },
        { id: 'market', type: 'text', label: 'Which countries come first?' },
        { id: 'feeling', type: 'area', label: 'What should they feel when they see the brand for the first time?' },
      ],
    },
    {
      title: 'The competition',
      items: [
        { id: 'rivals', type: 'area', label: 'Your main competitors', help: 'Links, with a word on what they do well or badly.' },
        { id: 'admire', type: 'area', label: 'Brands you admire, in music or anywhere else, and why' },
      ],
    },
    {
      title: 'Character',
      hint: 'Go with your first instinct.',
      items: [
        {
          id: 'scales', type: 'scales', label: 'Where does the brand sit between these?',
          pairs: [['Calm', 'Energetic'], ['Minimal', 'Expressive'], ['Serious', 'Playful'], ['Premium', 'Accessible'], ['Technical', 'Human'], ['Timeless', 'Of the moment']],
        },
        { id: 'traits', type: 'many', max: 4, label: 'Pick up to four words that fit the brand', options: ['Confident', 'Warm', 'Precise', 'Bold', 'Rhythmic', 'Elegant', 'Raw', 'Trustworthy', 'Curious', 'Rebellious', 'Quiet', 'Futuristic'] },
        {
          id: 'works', type: 'works', max: 3, label: 'Which of my projects are closest in mood?', help: 'Pick up to three. Look at the feeling and ignore the industry.',
          options: [
            ['moverunion', 'Moverunion', 'Strict, systematic'],
            ['safers', 'Safers', 'Electric, in motion'],
            ['feiner', 'Feiner', 'Colourful, loud'],
            ['newdestin', 'Newdestin', 'Fluid, sculptural'],
            ['radiance', 'Radiance', 'Warm, tactile'],
            ['covalent', 'Covalent', 'Calm, scientific'],
          ],
        },
        { id: 'works_why', type: 'area', label: 'What do you like about them?' },
        { id: 'sound', type: 'area', label: 'If the brand were an artist, an album or a song, which one would it be and why?' },
        { id: 'never', type: 'area', label: 'What should the brand never look like?' },
      ],
    },
    {
      title: 'Logo and design',
      items: [
        { id: 'logo_type', type: 'one', label: 'What kind of logo do you imagine?', options: ['Symbol and name', 'Name only', 'Initial or monogram', 'I trust your judgement'] },
        { id: 'music_signs', type: 'one', label: 'How musical should it look?', help: 'Notes, waves, keys, strings and so on.', options: ['Clearly musical', 'A subtle hint', 'No music symbols', 'I trust your judgement'] },
        { id: 'colour_avoid', type: 'text', label: 'Any colours to avoid?' },
        { id: 'interface', type: 'one', label: 'Will the product interface be light or dark?', options: ['Light', 'Dark', 'Both', 'Not decided'] },
        { id: 'places', type: 'many', label: 'Where will people see the brand first?', options: ['Web app', 'Mobile app', 'Website', 'Social media', 'Investor deck', 'Events', 'Merch'] },
        { id: 'fonts', type: 'one', label: 'Are you open to buying a commercial font licence?', help: 'Licences are not included in the design fee.', options: ['Yes', 'Free fonts only', 'Let’s discuss'] },
      ],
    },
    {
      title: 'Files and references',
      hint: 'Product screens, pitch deck, moodboard, old logo drafts, anything that helps.',
      items: [
        { id: 'files', type: 'files', label: 'Files', help: 'Up to 25 MB each. For anything bigger, paste a link below.' },
        { id: 'links', type: 'area', label: 'Links', help: 'Figma, Pinterest, Google Drive, playlists.' },
      ],
    },
    {
      title: 'Working together',
      items: [
        { id: 'approver', type: 'text', label: 'Who gives the final approval?', help: 'Name and role. If several people decide, list them all.', required: 'Please name the person who gives the final approval.' },
        { id: 'deadline', type: 'text', label: 'Is there a fixed launch date or event?' },
        { id: 'else', type: 'area', label: 'Anything else I should know?' },
      ],
    },
    {
      // Условия — с сайта студии (Services: Brand identity и Working format). Цену сюда не пишем: репозиторий публичный
      title: 'Terms of work',
      hint: 'Please read these before you send the brief.',
      facts: [
        ['What you get', 'Logo system, colours, typography, graphics and patterns, key mockups, brand guidelines of 80+ pages, the master Figma file and exports in SVG, PNG and PDF.'],
        ['Concepts', 'Two logo concepts, then one brand concept built on the logo you approve.'],
        ['Revisions', 'Up to two rounds on the logo and one on the brand concept. One round is one complete list of feedback, sent in a single message.'],
        ['Approvals', 'We approve each stage in writing before moving on. Changes to an approved stage count as extra work.'],
        ['Extra work', 'A new direction, extra revision rounds and added tasks are quoted separately. I start them only after you agree.'],
        ['Timeline', 'Four weeks. Work starts after New Year, once I have the deposit and the completed brief.'],
        ['Payment', '50% deposit before work starts and 50% before I hand over the final files. The price and scope are set out in the invoice, and there is no separate contract.'],
        ['Rights', 'Full rights to the approved identity pass to you after the final payment.'],
        ['Fonts', 'If the project needs commercial fonts, you buy the licences yourself. They are not included in the price.'],
        ['Communication', 'In writing, by email or messenger, with one contact person on your side.'],
      ],
      items: [
        { id: 'terms', type: 'one', label: 'Do these terms work for you?', options: ['Yes, I agree', 'I have questions'], required: 'Please choose one of the answers.' },
        { id: 'terms_note', type: 'area', label: 'Questions about the terms' },
      ],
    },
  ],
  done: {
    title: 'Thank you',
    text: 'Your brief has been sent. There is nothing else you need to do for now.',
    steps: [
      ['Now', 'I read your brief and study your market and competitors.'],
      ['Questions', 'If anything is unclear, I write to you by email.'],
      ['Invoice', 'I send you the invoice with the scope and price. The 50% deposit confirms the project.'],
      ['After New Year', 'We start with the logo. I present two concepts and explain the thinking behind each.'],
      ['Then', 'Once you approve the logo, I build the brand concept, followed by the guidelines and final files.'],
    ],
  },
};
