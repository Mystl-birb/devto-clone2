-- 23: tags. "Tag" holds what dev.to shows about a tag; "TagFollow" = one row per user per followed tag.
CREATE TABLE "Tag" (
  "name" TEXT NOT NULL,
  "prettyName" TEXT,
  "summary" TEXT,
  "color" TEXT,
  "badgeUrl" TEXT,
  "rulesHtml" TEXT,
  CONSTRAINT "Tag_pkey" PRIMARY KEY ("name")
);

CREATE TABLE "TagFollow" (
  "id" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "userId" TEXT NOT NULL,
  "tagName" TEXT NOT NULL,
  CONSTRAINT "TagFollow_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "TagFollow_userId_tagName_key" ON "TagFollow"("userId", "tagName");

ALTER TABLE "TagFollow" ADD CONSTRAINT "TagFollow_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- The details, copied from dev.to's public pages and API on 2026-12-21
INSERT INTO "Tag" ("name", "prettyName", "summary", "color", "badgeUrl", "rulesHtml") VALUES
  ('100daysofcode', NULL, 'The 100 Days of Code is a coding challenge created by Alexander Kallaway to encourage people to learn new coding skills.', '#004d4d', NULL, NULL),
  ('100daysofsolana', NULL, NULL, '#610af6', NULL, NULL),
  ('3d', NULL, '3D film technology', NULL, NULL, NULL),
  ('3ddesign', NULL, 'Discussions on 3D modeling, rendering, and software', NULL, NULL, NULL),
  ('418challenge', NULL, 'This is the official tag for submissions and announcements related to the DEV April Fools Challenge.', '#9055ee', NULL, NULL),
  ('4k', NULL, '4K UHD releases and remasters', NULL, NULL, NULL),
  ('a11y', NULL, 'the practice of making your website usable by as many people as possible', '#083b15', NULL, NULL),
  ('abotwrotethis', NULL, 'The tag for disclosing AI assistance or content generation using tools such as GPT-3, ChatGPT, etc. Basically, for sharing that a bot wrote this.', '#000000', NULL, '<p><a href="https://dev.to/devteam/guidelines-for-ai-assisted-articles-on-dev-17n6">Guidelines for AI-assisted Articles on DEV</a></p>'),
  ('accessibility', NULL, 'Accessibility compliance and audits', NULL, NULL, NULL),
  ('accessibilitymedia', NULL, 'Media accessibility and descriptive audio', NULL, NULL, NULL),
  ('acting', NULL, 'Acting performances and craft', NULL, NULL, NULL),
  ('action', NULL, 'Action genre discussion', NULL, NULL, NULL),
  ('actionshackathon', NULL, 'This tag is for submissions and content related to the GitHub Actions x DEV Hackathon.', '#4078c0', NULL, NULL),
  ('activitypub', NULL, 'The place on DEV to discuss the ActivityPub protocol.', '#F1016C', NULL, NULL),
  ('adventofai', NULL, NULL, '#292354', NULL, NULL),
  ('adventofcode', NULL, 'Posts about the Advent of Code challenges 🎄🎅🏻', '#22500A', NULL, NULL),
  ('adventure', NULL, 'Adventure genre discussion', NULL, NULL, NULL),
  ('agencies', NULL, 'Talent and literary agencies', NULL, NULL, NULL),
  ('agentaichallenge', NULL, 'This is the official tag for submissions and announcements related to the Agent.ai Challenge.', '#ff5c35', NULL, NULL),
  ('agenticpostgreschallenge', NULL, 'Build something experimental that showcases Agentic Postgres in a creative way.', '#f6ff81', NULL, NULL),
  ('agents', NULL, NULL, '#0be2f5', NULL, NULL),
  ('agentskills', NULL, NULL, '#990303', NULL, NULL),
  ('agile', NULL, 'Agile! A iterative and time boxed approach to software development where you build software incrementally from the start instead of trying to deliver all at once.', '#ffcc00', NULL, NULL),
  ('ai', 'Artificial Intelligence', 'Artificial intelligence leverages computers and machines to mimic the problem-solving and decision-making capabilities found in humans and in nature.', '#17fd1a', NULL, '<p>Posts about artificial intelligence.</p>'),
  ('aie', NULL, 'Posts related to the AI Engineer Conferences.', '#000000', NULL, NULL),
  ('aiindesign', NULL, 'Discussing the impact and use of artificial intelligence in the design process', NULL, NULL, NULL),
  ('algoliachallenge', NULL, 'This is the official tag for submissions and announcements related to Algolia Challenges.', '#003dff', NULL, NULL),
  ('algorithms', NULL, 'Heap, Binary Tree, Data Structure it doesn''t matter. This tag should be used for anything Algorithm & Data Structure focused.', '#008000', NULL, '<p>No Promotional Posts.<br>
 No Spamming</p>'),
  ('alibabachallenge', NULL, 'This is the official tag for submissions and announcements related to the Alibaba Challenge', '#FF6a00', NULL, NULL),
  ('alternative', NULL, 'outside-the-box tunes', NULL, NULL, NULL),
  ('ama', NULL, 'Ask and you shall receive (answers)!', '#1395B8', NULL, NULL),
  ('amazonprime', NULL, 'Prime Video content', NULL, NULL, NULL),
  ('ambient', NULL, 'calm atmospheric layers', NULL, NULL, NULL),
  ('amps', NULL, 'powering your guitar roar', NULL, NULL, NULL),
  ('analysis', NULL, 'Scene and theme analyses', NULL, NULL, NULL),
  ('analytics', NULL, 'Analytics and metrics reporting', NULL, NULL, NULL),
  ('android', NULL, 'Brought to you by the good folks at Google...', '#56a036', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F85%2Fandroid-badge.png', NULL),
  ('angular', NULL, 'The framework for building scalable web apps with confidence', '#A9022A', NULL, NULL),
  ('animation', NULL, 'Animated feature films', NULL, NULL, NULL),
  ('anime', NULL, 'Japanese animation', NULL, NULL, NULL),
  ('announcement', NULL, 'Official announcements and release notes', NULL, NULL, NULL),
  ('anonymous', NULL, 'Sloan asks questions for members that need advice from the community.', '#00A9AF', NULL, NULL),
  ('antigravity', NULL, 'An agentic development platform.', '#181e82', NULL, NULL),
  ('api', 'API', 'Application Programming Interface', '#9725ea', NULL, NULL),
  ('apigateway', NULL, 'Using and managing API gateways like Kong or Ambassador for routing and policies.', NULL, NULL, NULL),
  ('apparel', NULL, 'On-course style, brand discussions, and performance wear', NULL, NULL, NULL),
  ('appletvplus', NULL, 'Apple TV+ discussion', NULL, NULL, NULL),
  ('appwritehack', NULL, 'This tag is to be used by participants of the Appwrite Hackathon on DEV on their submission posts. Good luck and enjoy this fun community contest — brought to you by our friends at Appwrite!', '#F22E65', NULL, NULL),
  ('architecture', 'Architecture', 'The fundamental structures of a software system.', '#ebdf37', NULL, NULL),
  ('archlinux', NULL, 'A lightweight and flexible Linux distribution that tries to Keep It Simple.', '#0099bd', NULL, NULL),
  ('arvr', NULL, 'Augmented and Virtual Reality in the context of Web3 and the metaverse.', NULL, NULL, NULL),
  ('asciiart', NULL, 'Text art explorations', NULL, NULL, NULL),
  ('assembly', NULL, 'Assembly is a low-level programming language that uses mnemonics to represent machine instructions.', '#28344a', NULL, NULL),
  ('assemblyaichallenge', NULL, 'This is the official tag for submissions and announcements related to the AssemblyAI Challenge.', '#2545D3', NULL, NULL),
  ('astro', NULL, 'This is about Astro, the framework where you build faster websites with less client-side JavaScript.', '#fb400b', NULL, NULL),
  ('atlashackathon', NULL, 'This tag is to be used by participants of the MongoDB Atlas Hackathon on DEV on their submission posts. Good luck and enjoy this fun community contest — brought to you by our friends at MongoDB!', '#011d2b', NULL, NULL),
  ('atlashackathon22', NULL, 'This tag is for submissions and content related to the MongoDB Atlas Hackathon 2022 on DEV.', '#01684b', NULL, NULL),
  ('atprotocol', NULL, 'Social networking technology created by Bluesky', '#2f75ff', NULL, NULL),
  ('audioengineering', NULL, 'tech capture & mix', NULL, NULL, NULL),
  ('auth0challenge', NULL, NULL, '#5e05ff', NULL, NULL),
  ('authentication', NULL, 'User authentication mechanisms', NULL, NULL, NULL),
  ('automation', NULL, 'Automating development, deployment, and operational tasks.', NULL, NULL, NULL),
  ('aws', 'Amazon Web Services', 'Amazon Web Services (AWS) is a collection of web services for computing, storage, machine learning, security, and more There are over 200+ AWS services as of 2023.', '#212b3a', NULL, '<p>Articles which primary focus is AWS are permitted to used the <strong>#aws</strong> tag.</p>'),
  ('awschallenge', NULL, 'This is the official tag for submissions and announcements related to AWS Challenges!', '#7551c2', NULL, NULL),
  ('azure', NULL, 'The dev.to tag for Microsoft Azure, the Cloud Computing Platform.', '#007fff', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F86%2FMicrosoft_Azure.svg.png', NULL),
  ('azureapril', NULL, NULL, '#007FFF', NULL, NULL),
  ('babel', NULL, NULL, '#232422', NULL, NULL),
  ('backend', NULL, 'Desenvolvimento do lado do servidor, APIs, bancos de dados e logica de negocios.', NULL, NULL, NULL),
  ('backgroundjobs', NULL, 'Background job processing topics', NULL, NULL, NULL),
  ('basecs', NULL, NULL, '#FF6183', NULL, NULL),
  ('bash', NULL, 'Bourne Again Shell', '#943d3b', NULL, NULL),
  ('basic', NULL, 'Beginners'' All-purpose Symbolic Instruction Code (BASIC) - a family of general purpose programming languages', '#14c853', NULL, NULL),
  ('battleroyale', NULL, 'Last-one-standing chaos and mayhem', NULL, NULL, NULL),
  ('beginners', 'Beginners', '"A journey of a thousand miles begins with a single step." -Chinese Proverb', '#008335', NULL, '<p><a href="https://dev.to/codemouse92/updated-beginner-tag-guidelines-1m2e">UPDATED AUGUST 2, 2019</a></p>

<p>This tag is dedicated to beginners to programming, development, networking, or to a particular language. Everything should be geared towards that!</p>
<h2>
  <a href="#for-questions">
  </a>
  For Questions...
</h2>

<p>Consider using this tag along with #help, if... </p>

<ul>
<li><p>You are new to a language, or to programming in general,</p></li>
<li><p>You want an explanation with <strong>NO</strong> prerequisite knowledge required.</p></li>
<li><p>You want insight from more experienced developers.</p></li>
</ul>

<p>Please do <em>not</em> use this tag if you are merely new to a tool, library, or framework.</p>

<p>See also, <a href="https://dev.to/t/explainlikeimfive">#explainlikeimfive</a></p>
<h2>
  <a href="#for-articles">
  </a>
  For Articles...
</h2>

<ul>
<li><p>Posts should be <strong>specifically geared towards true beginners</strong> (experience level 0-2 out of 10).</p></li>
<li><p>Posts should require <strong>NO</strong> prerequisite knowledge, except perhaps general (language-agnostic) essentials of programming.</p></li>
<li><p>Posts should <em>NOT</em> merely be for beginners to a tool, library, or framework. </p></li>
</ul>

<p>If your article does not meet these qualifications, please select a different tag.</p>
<h2>
  <a href="#promotional-rules">
  </a>
  Promotional Rules
</h2>

<ul>
<li><p>Posts <strong>should NOT</strong> primarily promote an external work. This is what <a href="https://dev.to/listings">Listings</a> is for.</p></li>
<li><p>Otherwise accepable posts <strong>MAY</strong> include a brief (1-2 sentence) plug for another resource at the bottom.</p></li>
<li><p>Resource lists <strong>ARE</strong> acceptable if they follow these rules:</p>

<ul>
<li>Include at least 3 distinct authors/creators.</li>
<li>Clearly indicate which resources are FREE, which require PII, and which cost money.</li>
<li>Do not use personal affiliate links to monetize.</li>
<li>Indicate at the top that the article contains promotional links.</li>
</ul></li>
</ul>'),
  ('behindthescenes', NULL, 'Behind-the-scenes content', NULL, NULL, NULL),
  ('bestofdev', NULL, 'Here are the top 5 best DEV posts on...', '#ffefc9', NULL, NULL),
  ('betting', NULL, 'Responsible discussion of golf betting, odds, and picks', NULL, NULL, NULL),
  ('biography', NULL, 'Biographical and based-on-true-story works', NULL, NULL, NULL),
  ('bitcoin', NULL, 'Discussions specifically about Bitcoin protocol, economics, and culture.', NULL, NULL, NULL),
  ('blacklivesmatter', NULL, NULL, '#191919', NULL, NULL),
  ('blizzard', NULL, 'World of Warcraft, Overwatch, and more', NULL, NULL, NULL),
  ('blockchain', NULL, 'A decentralized, distributed, and oftentimes public, digital ledger consisting of records called blocks that are used to record transactions across many computers so that any involved block cannot be altered retroactively, without the alteration of all subsequent blocks.', '#113a62', NULL, NULL),
  ('boardgames', NULL, 'Tabletop strategy classics and friendly feuds', NULL, NULL, NULL),
  ('bolt', NULL, 'Create stunning apps & websites by chatting with AI.', '#080a30', NULL, NULL),
  ('books', NULL, 'Discussing books, articles, and other reading materials.', '#5c2531', NULL, NULL),
  ('boxoffice', NULL, 'Box office results and analysis', NULL, NULL, NULL),
  ('brainstorming', NULL, 'Techniques and discussions on generating creative ideas', NULL, NULL, NULL),
  ('branding', NULL, 'The strategy and design of cohesive brand identities', NULL, NULL, NULL),
  ('braziliandevs', NULL, 'Tag dedicada a comunidade brasileira, com foco em conteúdo em Português do Brasil.', '#cdcd00', NULL, NULL),
  ('brew', NULL, 'macOS package manager', NULL, NULL, NULL),
  ('brightdatachallenge', NULL, 'This is the official tag for submissions and announcements related to the Bright Data Web Scraping Challenge.', '#3D7FFC', NULL, NULL),
  ('browsergames', NULL, 'Press play in a tab—no install needed', NULL, NULL, NULL),
  ('bug', NULL, 'Bug reports and reproducible issues', NULL, NULL, NULL),
  ('bugsmash', NULL, 'This is the official tag for submissions and announcements related to DEV''s Summer Bug Smash, powered by Sentry.', '#ed6349', NULL, NULL),
  ('buildmultiagents', NULL, 'Official announcements and submissions related to DEV Education Track: Build Multi-Agent Systems with ADK', '#f82020', NULL, NULL),
  ('c', NULL, 'Official tag for the C programming language.', '#B3BCC5', NULL, NULL),
  ('cables', NULL, 'signal lifelines', NULL, NULL, NULL),
  ('caching', NULL, 'HTTP caching strategies', NULL, NULL, NULL),
  ('cardgames', NULL, 'Digital decks and mind-bending duels', NULL, NULL, NULL),
  ('career', 'Career', 'This tag is for anything relating to careers! Job offers, workplace conflict, interviews, resumes, promotions, etc.', '#2A2566', NULL, '<p>All articles and discussions should relate to careers in some way. </p>

<p>Pretty much everything on dev.to is about our careers in some way. Ideally, though, keep the tag related to getting, leaving, or maintaining a career or job.</p>'),
  ('careeradvice', NULL, 'Guidance on career paths, promotions, and professional growth', NULL, NULL, NULL),
  ('casestudies', NULL, 'Sharing in-depth project walkthroughs and design stories', NULL, NULL, NULL),
  ('casting', NULL, 'Casting decisions and processes', NULL, NULL, NULL),
  ('cd', NULL, 'Continuous delivery pipelines', NULL, NULL, NULL),
  ('celebrities', NULL, 'Celebrity news and culture', NULL, NULL, NULL),
  ('celebrityinterviews', NULL, 'Interviews with actors and creators', NULL, NULL, NULL),
  ('challenge', NULL, NULL, '#bf1942', NULL, NULL),
  ('changelog', NULL, 'This tag is reserved for reporting deployed changes to dev.to that could affect the user experience or are otherwise important.', '#f9f1db', NULL, NULL),
  ('chatgpt', NULL, 'GPT models are capable of natural language processing tasks such as text generation, summarization, and analysis. ChatGPT interacts in a conversational way. The dialogue format makes it possible for ChatGPT to answer follow-up questions, admit its mistakes, challenge incorrect premises, and reject inappropriate requests.', '#767676', NULL, '<p>We welcome all posts around the topic of ChatGPT - technical articles, personal stories, discussions, and more!</p>'),
  ('choosetochallenge', NULL, NULL, '#6b70f5', NULL, NULL),
  ('chores', NULL, 'Strategies for getting kids involved in household responsibilities.', NULL, NULL, NULL),
  ('ci', NULL, 'Continuous integration setups', NULL, NULL, NULL),
  ('cicd', NULL, 'CI/CD pipelines and automation', NULL, NULL, NULL),
  ('cinema', NULL, 'Moviegoing experiences and theaters', NULL, NULL, NULL),
  ('cinematography', NULL, 'Camera work and visual composition', NULL, NULL, NULL),
  ('claude', NULL, 'Anthropic AI assistant', '#c20000', NULL, NULL),
  ('cleancode', NULL, 'Principios e praticas para escrever codigo limpo e sustentavel.', NULL, NULL, NULL),
  ('cli', NULL, 'CLI is a text-based user interface used to interact with a computer''s operating system or software by typing commands into a terminal.', '#000000', NULL, NULL),
  ('clojure', NULL, NULL, '#21407a', NULL, NULL),
  ('cloud', NULL, 'There is no cloud, only other peoples computers.', '#FF9900', NULL, '<p>Be nice.<br>
Be respectful.<br>
Assume best intentions.<br>
Be kind, rewind.</p>'),
  ('cloudflarechallenge', NULL, 'This is the official tag for submissions and announcements related to the Cloudflare AI Challenge.', '#F4801F', NULL, NULL),
  ('cloudgaming', NULL, 'Streaming games without the hardware hassle', NULL, NULL, NULL),
  ('cloudnative', NULL, 'Building and running applications to take advantage of the cloud computing delivery model.', NULL, NULL, NULL),
  ('cloudnextchallenge', NULL, 'This is the official tag for submissions and announcements related to the Google Cloud NEXT ''26 Writing Challenge.', '#000000', NULL, NULL),
  ('cms', NULL, 'Working with Content Management Systems like WordPress, Shopify, etc.', NULL, NULL, NULL),
  ('cnc2018', NULL, 'Part of CodeNewbie''s 2018 Challenge to blog more!', '#000000', NULL, NULL),
  ('code', NULL, 'For sharing and discussing code snippets.', NULL, NULL, NULL),
  ('codenewbie', NULL, 'The most supportive community of programmers and people learning to code.', '#C598FF', NULL, NULL),
  ('codenewbiestory', NULL, 'Stories from your coding journey for the CodeNewbie Podcast 🎙️ Tag your post and we might read it on the show.', '#9114FF', NULL, NULL),
  ('codepen', NULL, 'A social development environment for front-end designers and developers.', '#ad20a3', NULL, NULL),
  ('codequality', NULL, NULL, '#e5fffd', NULL, NULL),
  ('coding', NULL, 'while (!(succeed = try()))', '#af27f2', NULL, NULL),
  ('collectibles', NULL, 'Action figures and memorabilia', NULL, NULL, NULL),
  ('colortheory', NULL, 'Discussions on palettes, psychology, and application of color in design', NULL, NULL, NULL),
  ('comedy', NULL, 'Comedy genre discussion', NULL, NULL, NULL),
  ('community', NULL, NULL, '#f79600', NULL, NULL),
  ('composition', NULL, 'building music architecture', NULL, NULL, NULL),
  ('computerscience', NULL, 'This tag is for sharing and asking questions about anything related to computer science, including data structures, algorithms, research, and white papers! 🤓', '#d98cd9', NULL, '<p>Please ensure that any post that is tagged with #computerscience is related to computer science in some way. Promotional posts will be untagged, as will posts unrelated to CS.</p>

<p>Please also be sure that your content adheres to the <a href="https://dev.to/code-of-conduct">DEV Code of Conduct</a> and that your comments are constructive and kind.</p>'),
  ('concerts', NULL, 'live show excitement', NULL, NULL, NULL),
  ('containers', NULL, 'Security for container technologies like Docker and orchestration platforms like Kubernetes.', NULL, NULL, NULL),
  ('contributorswanted', NULL, 'For open source maintainers to get together with willing contributors.', '#064300', NULL, NULL),
  ('coop', NULL, 'Team up and share the glory (or blame)', NULL, NULL, NULL),
  ('coparenting', NULL, 'Advice for raising children together while separated or divorced.', NULL, NULL, NULL),
  ('copilot', NULL, 'AI pair programmer', '#000000', NULL, NULL),
  ('copywriting', NULL, 'The craft of writing effective UI text and microcopy', NULL, NULL, NULL),
  ('cosplay', NULL, 'Cosplay inspired by film/TV', NULL, NULL, NULL),
  ('couchbase', NULL, 'Couchbase is an open-source, distributed (shared-nothing architecture) multi-model NoSQL document-oriented database software package optimized for interactive applications.', '#f10000', NULL, NULL),
  ('country', NULL, 'heartfelt twang tales', NULL, NULL, NULL),
  ('coursereviews', NULL, 'Member reviews, photos, and thoughts on courses they''ve played', NULL, NULL, NULL),
  ('cozechallenge', NULL, 'This is the official tag for submissions and announcements related to the Coze AI Bot Challenge.', '#D4FF00', NULL, NULL),
  ('cpp', NULL, 'Official tag for the C++ programming language.', '#014784', NULL, NULL),
  ('crime', NULL, 'Crime genre focus', NULL, NULL, NULL),
  ('critique', NULL, 'Post your work for constructive feedback from the community (use with care!)', NULL, NULL, NULL),
  ('crossover', NULL, 'Crossover discussions between universes', NULL, NULL, NULL),
  ('crowdfunding', NULL, 'Crowdfunding film and TV projects', NULL, NULL, NULL),
  ('crunchyroll', NULL, 'Crunchyroll anime library', NULL, NULL, NULL),
  ('crypto', NULL, 'General discussions about cryptocurrency and blockchain technology.', NULL, NULL, NULL),
  ('crystal', NULL, 'This tag is for anything related to the Crystal programming language, its ecosystem, and related tooling. Development, usage, apps, shards, tips, and requests for help.', '#000000', NULL, NULL),
  ('cschallenge', NULL, 'This is the official tag for submissions and announcements related to the Computer Science Challenge.', '#29df51', NULL, NULL),
  ('csharp', NULL, 'Official tag for the C# programming language.', '#07CD00', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F33%2Fcsharp-badge.png', '<p>Articles and discussions should be directly related to the C# programming language. (Not to be confused with C <a href="https://dev.to/t/c">(#c)</a>, C++ <a href="https://dev.to/t/c">(#cpp)</a>, or Objective C <a href="https://dev.to/t/objectivec">(#objectivec)</a>)</p>

<p><strong>Questions are encouraged!</strong> (See the <a href="https://dev.to/t/help">#help</a> tag)</p>

<p>Be careful when criticizing C# as a language or platform; most such complaints are old news. Criticisms <strong>are</strong> permitted, but please keep such discussions polite and objective.</p>'),
  ('css', NULL, 'Cascading Style Sheets (CSS) is a simple language for adding style (e.g., fonts, colors, spacing) to HTML documents. It describes how HTML elements should be displayed.', '#2965F1', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F18%2F57795357-be29b880-7713-11e9-9748-b08c782b58d7.png', NULL),
  ('cursorai', NULL, 'Editor AI companion', NULL, NULL, NULL),
  ('cybersecurity', NULL, 'Articles related to cybersecurity and much more', '#e3ff00', NULL, NULL),
  ('darklang', NULL, NULL, '#15052d', NULL, NULL),
  ('darkmode', NULL, 'Light-on-dark theme', NULL, NULL, NULL),
  ('dart', NULL, 'On the Dart language and ecosystem.', '#41C4FF', NULL, NULL),
  ('database', 'Database', 'Posts on building, using, and learning about databases.', '#ED1556', NULL, '<p>Articles should be related to database development, performance, scalability, optimisation or data analysis, or using sql to query data. </p>'),
  ('datascience', NULL, 'Data Science allows us to extract meaning from and interpret data.', '#009999', NULL, '<p>Articles and discussions should be directly related to the data science.</p>

<p>Questions are encouraged! (See the #help tag)</p>'),
  ('dataviz', NULL, 'The art and science of data visualization and information design', NULL, NULL, NULL),
  ('debugging', NULL, 'Troubleshooting code issues', '#000000', NULL, NULL),
  ('deeplearning', NULL, 'This tag is for discussing, sharing articles, and asking questions primarily on deep learning - a subfield of machine learning.', '#000000', NULL, NULL),
  ('deepseek', NULL, 'DeepSeek is a Chinese artificial intelligence company that has developed an open-source AI model, DeepSeek-R1, which rivals leading models like OpenAI''s o1 in performance, yet was created in under two months at a cost of less than $6 million, significantly lower than its competitors.', '#0837c4', NULL, NULL),
  ('deno', NULL, 'This tag is for Deno, a simple, modern and secure runtime for JavaScript and TypeScript that uses V8 and is built in Rust.', '#000000', NULL, NULL),
  ('deployment', NULL, 'Deploying Forem to production', NULL, NULL, NULL),
  ('design', NULL, 'More than just making things look nice...', '#06ff6a', NULL, NULL),
  ('designers', NULL, 'Celebrating the work and influence of famous designers, past and present', NULL, NULL, NULL),
  ('designprocess', NULL, 'Discussing workflows and methodologies, from brief to final delivery', NULL, NULL, NULL),
  ('designsystems', NULL, 'Creating, maintaining, and using design systems and component libraries', NULL, NULL, NULL),
  ('designthinking', NULL, 'Applying design thinking principles to solve complex problems', NULL, NULL, NULL),
  ('designtrends', NULL, 'Discussing current and emerging visual trends in the industry', NULL, NULL, NULL),
  ('devchallenge', NULL, 'This is the official tag for submissions and announcements related to DEV Challenges.', '#84CEF9', NULL, NULL),
  ('devcyclechallenge', NULL, 'This is the official tag for submissions and announcements related to the DevCycle Feature Flag Challenge.', '#1d49f4', NULL, NULL),
  ('devdiscuss', NULL, 'Home of our weekly chats on emerging topics in tech and software development. Join in!', '#FFBFFF', NULL, NULL),
  ('deved', NULL, 'Official announcements and submissions related to DEV Education Tracks.', '#b0df29', NULL, NULL),
  ('development', NULL, 'Tracking and discussing physical and cognitive milestones.', NULL, NULL, NULL),
  ('devex', NULL, 'Improving the developer experience through better tools, platforms, and processes.', NULL, NULL, NULL),
  ('devgrad2020', NULL, 'Congrats on graduating! 🎓', '#ffffff', NULL, NULL),
  ('devimpact2023', NULL, 'A 2023 roundup! Share your positive impact and meaningful contributions within the DEV community this year.', '#ede554', NULL, NULL),
  ('devjournal', NULL, 'Dear Diary...', '#820000', NULL, NULL),
  ('devlive', NULL, NULL, '#353535', NULL, NULL),
  ('devmeme', NULL, 'This tag is for official DEV Community Caption Contest posts', '#f4ef6c', NULL, NULL),
  ('devops', NULL, 'Content centering around the shifting left of responsibility, deconstruction of responsibility silos, and the automation of repetitive work tasks.', '#06B500', NULL, '<p>Be nice.<br>
Be respectful.<br>
Assume best intentions.<br>
Be kind, rewind.</p>'),
  ('devplusplus', NULL, 'This is the official tag related to announcements about DEV++.', '#FFFF00', NULL, NULL),
  ('devpride', NULL, 'A celebration of software developers in the LGBTQIA+ community. This tag is dedicated to stories from LGBTQIA+ folks who code and their allies.', '#967bb6', NULL, NULL),
  ('devrel', NULL, 'aka "DevRel": an umbrella of roles and activities, including Developer Advocacy and Evangelism, Developer Experience ("DevX") and Enablement, Technical Writing, Developer Marketing, and Community Management. Share your experiences, and add discussions and questions about this area of technical careers!', '#b25353', NULL, NULL),
  ('devresolutions2024', NULL, 'Tag your posts with #DEVResolutions2024 to share your goals, track your progress, and inspire the DEV community with your achievements for the coming year.', '#FC4747', NULL, NULL),
  ('devto', NULL, 'Discuss all things Dev.to!', '#5e47fa', NULL, NULL),
  ('digital', NULL, 'bits & streaming bytes', NULL, NULL, NULL),
  ('discord', NULL, 'Posts around Discord like bots, servers, tools.', '#5865f2', NULL, NULL),
  ('discuss', 'Discussion Threads', 'Discussion threads targeting the whole community!', '#71EA8B', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F235%2FDiscussion_BAdges-02.png', '<p>These posts should include a question, prompt, or topic that initiates a discussion in the comments section.</p>'),
  ('disneyplus', NULL, 'Disney+ originals and catalog', NULL, NULL, NULL),
  ('distributedsystems', NULL, 'Topics related to systems where components are on different networked computers.', '#006666', NULL, NULL),
  ('distribution', NULL, 'getting music out there', NULL, NULL, NULL),
  ('diversity', NULL, 'Diversity in casting and storytelling', NULL, NULL, NULL),
  ('diy', NULL, 'homemade music hustle', NULL, NULL, NULL),
  ('django', NULL, 'Django is a high-level Python Web framework that encourages rapid development and clean, pragmatic design. Built by experienced developers, it takes care of much of the hassle of Web development, so you can focus on writing your app without needing to reinvent the wheel. It’s free and open source.', '#103e2e', NULL, NULL),
  ('djangocms', NULL, 'The easy-to-use and developer-friendly enterprise CMS powered by Django.', '#a1c42c', NULL, NULL),
  ('docker', NULL, 'Stories about Docker as a technology (containers, CLI, Engine) or company (Docker Hub, Docker Swarm).', '#1D63ED', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F87%2Fdocker-badge.png', '<p>All docker-related stories are allowed, eg: security, docker-compose, images, commands or platform-specific issues. </p>'),
  ('documentary', NULL, 'Feature-length documentaries', NULL, NULL, NULL),
  ('documentation', NULL, 'Improving and writing documentation', NULL, NULL, NULL),
  ('dohackathon', NULL, 'This tag is for submissions and content related to the DigitalOcean App Platform Hackathon on DEV. Details on contest rules, key dates, and more in this post.', '#008bcf', NULL, NULL),
  ('dotnet', NULL, '.NET is an open source developer platform, created by Microsoft, for building many types of applications. With .NET, you can use multiple languages, editors, and libraries to build for web, mobile, desktop, gaming, and IoT. Find more at https://dot.net', '#512ad5', NULL, NULL),
  ('drama', NULL, 'Drama genre discussion', NULL, NULL, NULL),
  ('drills', NULL, 'Sharing and reviewing effective practice drills', NULL, NULL, NULL),
  ('drivers', NULL, 'All about the big stick: technology, reviews, and techniques', NULL, NULL, NULL),
  ('ecommercedesign', NULL, 'Designing for online stores and digital retail experiences', NULL, NULL, NULL),
  ('editing', NULL, 'Film and television editing techniques', NULL, NULL, NULL),
  ('education', NULL, 'Discussions on academic programs, online courses, and learning paths in security.', NULL, NULL, NULL),
  ('elasticsearch', NULL, 'Search and analyze data in real time with Elasticsearch.', '#00BFB3', NULL, NULL),
  ('electronic', NULL, 'synths & circuit vibes', NULL, NULL, NULL),
  ('elixir', NULL, 'This is where we talk about all thing related to the Elixir language, including it''s surrounding OTP ecosystem.', '#4A245D', NULL, NULL),
  ('elm', NULL, NULL, '#31788c', NULL, NULL),
  ('embeds', NULL, 'Extending Forem core functionality', NULL, NULL, NULL),
  ('ember', NULL, 'Official tag for the Ember JavaScript framework.', '#E04E39', NULL, NULL),
  ('epicgames', NULL, 'Epic Store exclusives and free game giveaways', NULL, NULL, NULL),
  ('equipment', NULL, 'General discussion about all types of golf gear', NULL, NULL, NULL),
  ('ergonomics', NULL, 'Comfortable workspace setup', NULL, NULL, NULL),
  ('esports', NULL, 'Pro tournaments and high-stakes showdowns', NULL, NULL, NULL),
  ('ethereum', NULL, 'Discussions specific to the Ethereum protocol and its ecosystem.', NULL, NULL, NULL),
  ('ethics', NULL, 'Discussions on ethical considerations and responsibilities in design', NULL, NULL, NULL),
  ('etiquette', NULL, 'Discussions on proper golf etiquette and pace of play', NULL, NULL, NULL),
  ('eventdriven', NULL, 'Use this tag for all bogs related to event-driven development, microservices, managing eventual consistency or modern architecture designs. You can also use this tag to write about technologies and products in the event-driven domain like Kafka, Solace PubSub+, Rabbit MQ, Tibco...etc or messaging protocols like MQTT, AMQP...etc', '#2a3139', NULL, NULL),
  ('eventsinyourcity', NULL, 'Weekly threads about tech events going on in your city!', '#9886FF', NULL, NULL),
  ('experimental', NULL, 'rule-breaking sound labs', NULL, NULL, NULL),
  ('explainlikeimfive', NULL, 'Got a question to ask and want a simple response? Use this tag!', '#20fa74', NULL, NULL),
  ('extremeprogramming', NULL, 'XP development methodology', NULL, NULL, NULL),
  ('fantasy', NULL, 'Fantasy genre discussion', NULL, NULL, NULL),
  ('fastapi', NULL, 'The official tag for the FastAPI framework.', '#009385', NULL, NULL),
  ('fauna', NULL, 'Fauna is a flexible, developer-friendly, transactional database delivered as a secure and scalable cloud API with native GraphQL.', '#4001a6', NULL, NULL),
  ('featurerequest', NULL, 'Ideas and requests for new features', NULL, NULL, NULL),
  ('fediverse', NULL, 'The place on DEV to discuss all things related to the fediverse.', '#6364FF', NULL, NULL),
  ('festivals', NULL, 'mega music gatherings', NULL, NULL, NULL),
  ('fightinggames', NULL, 'Combo masters and button-mashing brawls', NULL, NULL, NULL),
  ('figma', NULL, 'Tips, tricks, plugins, and discussions for the popular design tool', NULL, NULL, NULL),
  ('filmhistory', NULL, 'Historical perspectives on film and television', NULL, NULL, NULL),
  ('filmindustry', NULL, 'General film industry commentary', NULL, NULL, NULL),
  ('firebase', NULL, 'Firebase helps you build and run successful apps. It offers products and solutions you can rely on through your app''s journey.', '#039be5', NULL, NULL),
  ('firstyearincode', NULL, 'Announcements, bonus content and extras for the book "Your First Year in Code". Contributions that meet the submission guidelines are welcome!', '#3E87BA', NULL, NULL),
  ('flask', NULL, NULL, '#afb5bd', NULL, NULL),
  ('flowstate', NULL, 'Deep focus zone', NULL, NULL, NULL),
  ('flutter', NULL, 'An open source framework by Google for building beautiful, natively compiled, multi-platform applications from a single codebase.', '#56C5F6', NULL, NULL),
  ('flyio', NULL, 'Running Forem on Fly.io', NULL, NULL, NULL),
  ('forem', NULL, 'For empowering community', '#242670', NULL, NULL),
  ('foremfest', NULL, 'This tag is for submissions and content related Forem Fest — the first Forem-themed community contest on DEV.', '#000000', NULL, NULL),
  ('formats', NULL, 'Scramble, best ball, skins, and other ways to play the game', NULL, NULL, NULL),
  ('formatting', NULL, 'Automatic code styling', NULL, NULL, NULL),
  ('fps', NULL, 'Fast bullets and first-person firefights', NULL, NULL, NULL),
  ('framer', NULL, 'Discussions on the interactive design and prototyping tool', NULL, NULL, NULL),
  ('freelance', NULL, 'Discussoes sobre a vida de freelancer, clientes e projetos.', NULL, NULL, NULL),
  ('freelancing', NULL, 'The business of design: clients, contracts, and pricing', NULL, NULL, NULL),
  ('french', NULL, NULL, '#000091', NULL, NULL),
  ('frontend', NULL, '"If you''re already a front-end developer, well, pretend you''re also wearing a pirate hat." - Ethan Marcotte', '#ff33e0', NULL, NULL),
  ('frontendchallenge', NULL, 'This is the official tag for submissions and announcements related to community Frontend Challenges.', '#FF70FF', NULL, NULL),
  ('fsharp', NULL, 'This tag is for posts related to the F# language, including its libraries.', '#028fcc', NULL, NULL),
  ('fullstack', NULL, 'Discussoes para desenvolvedores que atuam tanto no frontend quanto no backend.', NULL, NULL, NULL),
  ('functional', NULL, NULL, '#FFF1F8', NULL, NULL),
  ('funding', NULL, 'Financing and budgeting', NULL, NULL, NULL),
  ('fusion', NULL, 'genre-blurring experiments', NULL, NULL, NULL),
  ('futurechallenge', NULL, 'This is the official tag for submissions and announcements related to Future Challenges.', '#4141fe', NULL, NULL),
  ('gameaccessories', NULL, 'Gear up with controllers, headsets, and more', NULL, NULL, NULL),
  ('gamechallenge', NULL, 'This is the official tag for submissions and announcements related to DEV game challenges.', '#FAB123', NULL, NULL),
  ('gamedeals', NULL, 'Sales, bundles, and discounts galore', NULL, NULL, NULL),
  ('gamedev', NULL, '👾 👾 👾', '#3384d9', NULL, '<p>Write! Just keep it clean and civil!</p>'),
  ('gamepass', NULL, 'Subscription gaming for the ultimate library', NULL, NULL, NULL),
  ('gaminghardware', NULL, 'The latest in gaming tech and peripherals', NULL, NULL, NULL),
  ('gatsby', NULL, 'Gatsby is a free and open source JavaScript framework that helps developers build blazing fast websites and apps.', '#663399', NULL, NULL),
  ('gcp', NULL, 'Discussions specific to Google Cloud Platform, its services, and best practices.', NULL, NULL, NULL),
  ('gdscript', NULL, 'A powerful, beginner-friendly, scripting language that empowers Godot Engine! Designed for ease of use and rapid prototyping, with syntax similar to Python.', '#143c9b', NULL, NULL),
  ('gear', NULL, 'toys for tone obsessives', '#ff0e2e', NULL, NULL),
  ('gearreviews', NULL, 'In-depth member and professional reviews of golf equipment', NULL, NULL, NULL),
  ('gemini', NULL, NULL, '#004a9d', NULL, NULL),
  ('geminireflections', NULL, 'This is the official tag for submissions and announcements related to the Built with Google Gemini: Writing Challenge.', '#4285F4', NULL, NULL),
  ('gemma', NULL, 'Gemma is a collection of lightweight, state-of-the-art open models built from the same technology that powers our Gemini models.', '#327BF9', NULL, NULL),
  ('gemmachallenge', NULL, 'This is the official tag for submissions and announcements related to Gemma Challenges.', '#5c93e9', NULL, NULL),
  ('gftwhackathon', NULL, 'Welcome to the Grant For The Web x DEV Hackathon! Running through June 9, this contest will be an opportunity to earn community bragging rights, build impactful web monetization projects, and win sweet prizes.', '#d0c2fb', NULL, NULL),
  ('git', NULL, 'Software for tracking changes in any set of files, usually used for coordinating work among programmers collaboratively developing source code during software development.', '#F54D27', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F22%2Fgit-sticker.png', NULL),
  ('github', NULL, '"Where the world builds software"', '#000000', NULL, NULL),
  ('githubactions', NULL, 'GitHub Actions helps you automate, customize, and execute your software development workflows right in your repository. You can discover, create, and share actions to perform any job you''d like, including CI/CD, and combine actions in a completely customized workflow.', '#000000', NULL, NULL),
  ('githubchallenge', NULL, 'This is the official tag for submissions and announcements related to GitHub Copilot Challenges.', '#8250df', NULL, NULL),
  ('githubcopilot', NULL, 'GitHub Copilot is "Your AI pair programmer". It uses the OpenAI Codex to suggest code and entire functions in real-time, right from your editor. GitHub Copilot provides suggestions for numerous languages and a wide variety of frameworks, but works especially well for Python, JavaScript, TypeScript, Ruby, Go, C# and C++.', '#0d1117', NULL, NULL),
  ('githubhack23', NULL, 'This is the official tag for submissions and content related to the GitHub + DEV Hackathon 2023. Details on contest rules, key dates, and more below.', '#000000', NULL, NULL),
  ('githunt', NULL, 'Interesting open source repos you''ve discovered and want to share with the community.', '#0C0C0C', NULL, NULL),
  ('gitlab', NULL, 'Anything related to GitLab, the all-in-one CICD plateform 🦊🚀', '#e24329', NULL, NULL),
  ('giveaways', NULL, 'Giveaways and contests', NULL, NULL, NULL),
  ('go', NULL, 'A statically typed, compiled programming language designed at Google', '#29BEB0', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F34%2Fgopher-badge.png', '<p>Write! Just keep it clean and civil!</p>'),
  ('godot', NULL, 'Godot Engine: Open-source game engine. Versatile, powerful, and beginner friendly.', '#2a459d', NULL, NULL),
  ('godotengine', NULL, 'Godot Engine: Open-source game engine. Versatile, powerful, and beginner friendly.', '#312d70', NULL, NULL),
  ('golf', NULL, 'General discussion about the sport of golf', NULL, NULL, NULL),
  ('golfyoutube', NULL, 'Sharing and discussing the best golf YouTube channels', NULL, NULL, NULL),
  ('goodjob', NULL, 'GoodJob adapter configuration', NULL, NULL, NULL),
  ('googleaichallenge', NULL, 'This is the official tag for submissions and announcements related to Google AI Studio Challenges.', '#4285f4', NULL, NULL),
  ('googlecloud', NULL, 'Google Cloud is a suite of Cloud Computing Services for computing, storage, networking, big data and analytics, and AI/ML.', '#003cb3', NULL, NULL),
  ('googleiochallenge', NULL, 'This is the official tag for submissions and announcements related to Google I/O Challenges.', '#1a73e8', NULL, NULL),
  ('gossip', NULL, 'Industry gossip and rumors', NULL, NULL, NULL),
  ('gpt3', NULL, 'Generative Pre-trained Transformer 3 (GPT-3; stylized GPT·3) is an autoregressive language model that uses deep learning to produce human-like text. Given an initial text as prompt, it will produce text that continues the prompt.', '#005454', NULL, NULL),
  ('grails', NULL, 'Grails web framework - https://grails.org', '#ffb27d', NULL, NULL),
  ('graphicdesign', NULL, 'Discussions on logos, branding, print, and visual communication', NULL, NULL, NULL),
  ('graphql', NULL, 'GraphQL is a query language and execution engine for client‐server applications', '#171e26', NULL, NULL),
  ('gratitude', NULL, NULL, '#b51800', NULL, NULL),
  ('grok', NULL, 'Posts about Grok, the AI assistant and models, and building with its tools and APIs.', '#000000', NULL, NULL),
  ('groovy', NULL, NULL, '#4298b8', NULL, NULL),
  ('gsap', NULL, 'Posts about the GreenSock Animation Platform (GSAP) which also includes the very popular ScrollTrigger', '#000000', NULL, NULL),
  ('hackathon', NULL, 'Rapid collaborative event', NULL, NULL, NULL),
  ('hacktoberfest', NULL, 'The official tag for all posts related to Hacktoberfest.', '#3d5f58', NULL, NULL),
  ('hacktoberfest23', NULL, 'A celebration of Open-Source Software and Hacktoberfest’s 10th anniversary!', '#000000', NULL, NULL),
  ('hardware', NULL, 'Discussing monitors, tablets, laptops, and other design hardware', NULL, NULL, NULL),
  ('haskell', NULL, 'A lazy, pure and functional language.', '#440063', NULL, NULL),
  ('hbomax', NULL, 'HBO Max / Max discussion', NULL, NULL, NULL),
  ('hdr', NULL, 'High dynamic range video', NULL, NULL, NULL),
  ('headphone', NULL, 'Immersive audio experience', NULL, NULL, NULL),
  ('headphones', NULL, 'your personal sound bubble', NULL, NULL, NULL),
  ('healthydebate', NULL, NULL, '#16b886', NULL, NULL),
  ('help', NULL, 'A place to ask questions and provide answers. We''re here to work things out together.', '#ff3232', NULL, NULL),
  ('hermes', NULL, NULL, '#ffce45', NULL, NULL),
  ('hermesagentchallenge', NULL, 'This is the official tag for submissions and announcements related to the Hermes Agent Challenge.', '#091d1c', NULL, NULL),
  ('heroku', NULL, 'Running Forem on Heroku platform', '#513771', NULL, NULL),
  ('herokuchallenge', NULL, 'This is the official tag for submissions and announcements related to the Heroku "Back to School" AI Challenge.', '#5a1aaa', NULL, NULL),
  ('hf26challenge', NULL, 'This is the official tag for submissions and announcements related to Hacktoberfest Challenges.', '#000000', NULL, NULL),
  ('hiphop', NULL, 'rhythmic poetry in motion', '#000000', NULL, NULL),
  ('hiring', NULL, 'Hey! These companies are hiring for devs. Check out their postings and feel free to ask questions.', '#BAFFF1', NULL, NULL),
  ('historical', NULL, 'Historical and period dramas', NULL, NULL, NULL),
  ('hollywood', NULL, 'Hollywood industry news', NULL, NULL, NULL),
  ('hometheater', NULL, 'Home theater setups and calibration', NULL, NULL, NULL),
  ('horror', NULL, 'Horror genre discussion', NULL, NULL, NULL),
  ('horrorgames', NULL, 'Jump scares and nightmare-fuel situations', NULL, NULL, NULL),
  ('hotwire', NULL, 'Hotwire is an alternative approach to building modern web applications without using much JavaScript by sending HTML instead of JSON over the wire.', '#000000', NULL, NULL),
  ('house', NULL, 'underground club anthems', NULL, NULL, NULL),
  ('html', NULL, 'Hypertext Markup Language — the standard markup language for documents designed to be displayed in a web browser.', '#F53900', NULL, '<p>As long as you follow the rules outlined below, we welcome you to post anything regarding HTML: </p>

<ol>
<li>Respectful communication</li>
<li>Quality content</li>
<li>No spam/self-promotion</li>
<li>Respect copyright</li>
<li>Stay on topic</li>
</ol>'),
  ('htmlcss', NULL, 'Questions and discussions about the building blocks of the web', NULL, NULL, NULL),
  ('htmx', NULL, 'Building dynamic web interactions with the htmx library.', '#000000', NULL, NULL),
  ('hulu', NULL, 'Hulu originals and catalog', NULL, NULL, NULL),
  ('idlegames', NULL, 'AFK fun—progress while you nap', NULL, NULL, NULL),
  ('illustration', NULL, 'Discussions on digital and traditional illustration techniques and styles', NULL, NULL, NULL),
  ('impostersyndrome', NULL, 'The psychological side of design, dealing with self-doubt and confidence', NULL, NULL, NULL),
  ('inclusion', NULL, 'Diversity, inclusion, equity, and justice in the tech industry', '#FF1170', NULL, NULL),
  ('independent', NULL, 'unsigned DIY heroes', NULL, NULL, NULL),
  ('indie', NULL, 'independent spirit, lo-fi vibes', '#000000', NULL, NULL),
  ('indiegames', NULL, 'Quirky passion projects with extra heart', NULL, NULL, NULL),
  ('indonesia', NULL, 'Tag untuk artikel dari penulis Indonesia atau yang ditulis dalam bahasa Indonesia.', '#e85d5d', NULL, NULL),
  ('infrastructure', NULL, 'Topics covering cloud infrastructure, setup, and cost management.', '#000000', NULL, NULL),
  ('inspiration', NULL, 'Posting and discussing sources of design inspiration', NULL, NULL, NULL),
  ('installation', NULL, 'Installation problems and solutions', NULL, NULL, NULL),
  ('integrations', NULL, 'Third-party service integrations', NULL, NULL, NULL),
  ('inthirtyseconds', NULL, NULL, '#f4b942', NULL, NULL),
  ('introductions', NULL, 'Introduce yourself threads', '#000000', NULL, NULL),
  ('ionic', NULL, 'Ionic is a popular platform for building iOS, Android, Desktop, and Progressive Web Apps using HTML, CSS, and JavaScript', '#4C8AFF', NULL, NULL),
  ('ios', NULL, 'This tag is for anything related to Apple''s iOS devices, operating system, and development environment. Development, usage, apps, tips, requests for help: if it''s related to iOS it''s welcome here!', '#0c76e2', NULL, '<p>Any post related to iOS is welcome here as long as it adheres to the dev.to <a href="https://dev.to/code-of-conduct">Code of Conduct</a>.</p>

<p>👇👇👇</p>'),
  ('iot', NULL, 'Security challenges and solutions for Internet of Things and embedded devices.', NULL, NULL, NULL),
  ('ipad', NULL, 'This tag is for anything related to Apple''s iPad and iPadOS. Apps, development, tips, and questions: if it''s related to the iPad it goes here.', NULL, NULL, NULL),
  ('jam', NULL, 'Collaborative coding session', NULL, NULL, NULL),
  ('jamstack', NULL, 'The modern way to build websites and apps that delivers better performance', '#f0027f', NULL, NULL),
  ('java', NULL, 'More than just a cup of coffee, Java is a high-level, class-based, object-oriented programming language that is designed to have as few implementation dependencies as possible.', '#7e4810', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F19%2F57803385-45802780-7726-11e9-84d9-2e4c4ca8bcdb.png', NULL),
  ('javascript', 'JavaScript', 'Once relegated to the browser as one of the 3 core technologies of the web, JavaScript can now be found almost anywhere you find code. JavaScript developers move fast and push software development forward; they can be as opinionated as the frameworks they use, so let''s keep it clean here and make it a place to learn from each other!', '#f7df1e', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F16%2Fjs-badge.png', '<p>Client-side, server-side, it doesn''t matter. This tag should be used for anything <strong><em>JavaScript</em></strong> focused. If the topic is about a JavaScript <em>framework</em> or <em>library</em>, just remember to include the framework''s tag as well.</p>'),
  ('jellyfin', NULL, 'Jelly Fin is a simple way to manage your finances with forecasting. We should automate our money, not make it automate us. This is its journey.', NULL, NULL, NULL),
  ('jev', NULL, NULL, '#ABBAB9', NULL, NULL),
  ('jobboard', NULL, 'Sharing and finding design-related job opportunities', NULL, NULL, NULL),
  ('jokes', NULL, 'plz post the lols', '#F6298C', NULL, NULL),
  ('julialang', NULL, NULL, '#36448c', NULL, NULL),
  ('jupyter', NULL, NULL, '#E46E2E', NULL, NULL),
  ('kafka', NULL, 'Discussions around Apache Kafka for building real-time data pipelines and streaming apps.', NULL, NULL, NULL),
  ('kaggle', NULL, NULL, '#FBE141', NULL, NULL),
  ('kagglechallenge', NULL, 'This is the official tag for submissions and announcements related to the Kaggle Benchmarking Challenge.', '#20beff', NULL, NULL),
  ('kendoreactchallenge', NULL, 'This is the official tag for submissions and announcements related to the KendoReact Challenge.', '#5CE500', NULL, NULL),
  ('kotlin', NULL, 'a cross-platform, statically typed, general-purpose programming language with type inference', '#1b1865', NULL, NULL),
  ('kpop', NULL, 'high-energy Korean pop', NULL, NULL, NULL),
  ('kubernetes', NULL, 'An open-source container orchestration system for automating software deployment, scaling, and management.', '#326de6', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F88%2Fkubernetes-badge.png', NULL),
  ('landingpages', NULL, 'The art and science of designing high-converting landing pages', NULL, NULL, NULL),
  ('laravel', NULL, 'A PHP web application framework with expressive, elegant syntax.', '#dc2d17', NULL, NULL),
  ('latin', NULL, 'spicy rhythm sensations', NULL, NULL, NULL),
  ('leadership', NULL, 'Leadership is not a job title. Is guiding and empowering others.', '#4d004d', NULL, NULL),
  ('learngoogleaistudio', NULL, 'Official announcements and submissions related to DEV Education Track: Build Apps with Google AI Studio', '#b0df29', NULL, NULL),
  ('learning', NULL, '“I have no special talent. I am only passionately curious.” - Albert Einstein', '#ff66ed', NULL, NULL),
  ('lessons', NULL, 'Discussing experiences with golf instructors and coaching', NULL, NULL, NULL),
  ('lgbtq', NULL, 'Tag to discuss anything oriented around the LGBTQIA+ community, experiences, resources, materials and more.', '#ffffff', NULL, NULL),
  ('lighting', NULL, 'Lighting techniques and artistry', NULL, NULL, NULL),
  ('linodehackathon', NULL, 'This tag is for submissions and content related to the Linode + DEV Hackathon.', '#00B050', NULL, NULL),
  ('linting', NULL, 'Static code analysis', NULL, NULL, NULL),
  ('linux', NULL, 'What are clouds made of? Linux servers, mostly.', '#000000', NULL, '<p>Articles and discussions should be directly related to Linux operating systems. Questions are encouraged (see the <a href="https://dev.to/t/help">#help</a> tag).</p>

<p>Content with the main focus on bash or the Unix shell is permitted, but don''t forget to add the <a href="https://dev.to/t/bash">#bash</a> or <a href="https://dev.to/t/unix">#unix</a> tag as you see it fitting.</p>

<p>Articles mainly about WSL should be tagged with <a href="https://dev.to/t/wsl">#wsl</a> instead of #linux.</p>'),
  ('livestreaming', NULL, 'real-time online shows', NULL, NULL, NULL),
  ('lofi', NULL, 'Low-fidelity music vibe', NULL, NULL, NULL),
  ('logodesign', NULL, 'The specific craft of creating logos and brand marks', NULL, NULL, NULL),
  ('lowcode', NULL, 'Low Code are development applications/platforms that abstract pro code to enable less technical proficient developers. Often integrate with WYSIWYG / drag and drop designers, low code languages expand the potential of these applications/platforms . Examples include Power Platform Outsystems Appain Retool', '#920000', NULL, NULL),
  ('machinelearning', 'Machine Learning', 'A branch of artificial intelligence (AI) and computer science which focuses on the use of data and algorithms to imitate the way that humans learn, gradually improving its accuracy.', '#E5FFE3', NULL, '<p>Articles and discussions should be directly related to the machine learning.</p>

<p>Questions are encouraged! (See the #help tag)</p>'),
  ('makeup', NULL, 'Make-up and prosthetics', NULL, NULL, NULL),
  ('management', NULL, '"Would I rather be feared or loved? Easy. Both. I want people to be afraid of how much they love me." - Michael Scott (The Office)', '#f22e07', NULL, NULL),
  ('mariadb', NULL, 'A popular SQL database.', '#4E629A', NULL, NULL),
  ('markdown', NULL, 'This tag is for all things markdown.', '#FFFFFF', NULL, NULL),
  ('marketing', NULL, 'Marketing campaigns and trailers', NULL, NULL, NULL),
  ('marko', NULL, 'Marko is HTML re-imagined as a language for building dynamic and reactive user interfaces.', '#dd0044', NULL, NULL),
  ('mastering', NULL, 'final sonic polish', NULL, NULL, NULL),
  ('mastodon', NULL, 'A free and open-source social networking service based on #ActivityPub, part of the #Fediverse.', '#6364F6', NULL, NULL),
  ('mcp', NULL, 'MCP is an open protocol that standardizes how applications provide context to LLMs.', '#000000', NULL, NULL),
  ('meetups', NULL, 'Organizing local golf meetups with other members', NULL, NULL, NULL),
  ('memes', NULL, 'Humorous movie/TV memes', NULL, NULL, NULL),
  ('mentalhealth', NULL, 'Mental health matters! Break the stigma. We can empower ourselves and each other to invest in our mental health. We can give support and care to ourselves and each other while we struggle. Let''s talk about making our mental health priority.', '#80b3ff', NULL, NULL),
  ('mentorship', NULL, 'A place to talk about all things mentorship! Mentors and mentees can introduce themselves, share posts about their experiences, and connect with one another under this tag.', '#7b54ba', NULL, NULL),
  ('merchandise', NULL, 'Movie and TV merchandise', NULL, NULL, NULL),
  ('meta', NULL, 'Discuss all things Dev.to!', '#000000', NULL, NULL),
  ('metal', NULL, 'crushing distortion & riffs', NULL, NULL, NULL),
  ('micropython', NULL, 'a lean and efficient implementation of Python for microcontrollers', '#525252', NULL, NULL),
  ('microservices', NULL, 'An architectural and organizational approach to software development where software is composed of small independent services that communicate over well-defined APIs', '#000000', NULL, NULL),
  ('microsoft', NULL, 'The Microsoft tag is your hub for all things related to Microsoft''s vast ecosystem, including development tools, cloud services, software products, and the latest technological innovations. From .NET and Azure to Windows and Xbox, this tag offers a space for developers, enthusiasts, and professionals to share knowledge, news, and insights. Join discussions, ask questions, and connect with a community passionate about leveraging Microsoft technologies to create, innovate, and solve challenges.', '#0078D4', NULL, NULL),
  ('microsoftgraph', NULL, 'Ths is the official tag for Microsoft Graph. Microsoft Graph is the gateway to data and intelligence in Microsoft 365. It provides a unified programmability model that you can use to access the tremendous amount of data in Microsoft 365, Windows, and Enterprise Mobility + Security. Use the wealth of data in Microsoft Graph to build apps for organizations and consumers that interact with millions of users.', '#0a78e6', NULL, NULL),
  ('midi', NULL, 'digital music control', NULL, NULL, NULL),
  ('midnightchallenge', NULL, 'his is the official tag for submissions and announcements related to the Midnight Network "Privacy First" Challenge.', '#1600fe', NULL, NULL),
  ('midnightfordevs', NULL, NULL, '#0000fe', NULL, NULL),
  ('milestones', NULL, 'Celebrating achievements like breaking 100/90/80, first birdie, or eagle', NULL, NULL, NULL),
  ('minimalism', NULL, 'Simplified coding environment', NULL, NULL, NULL),
  ('mixedreality', NULL, 'Mixed Reality blends both physical and digital worlds to create unique experiences in Augmented and Virtual Reality.', '#0065b3', NULL, NULL),
  ('mixing', NULL, 'balancing all the tracks', NULL, NULL, NULL),
  ('mlhacks', NULL, 'The official tag for publishing what you built at a Major League Hacking (MLH) event!', '#F8B92A', NULL, NULL),
  ('mlhgrad', NULL, 'A place for all MLH grads to share their accomplishments and reflections.', '#1C549F', NULL, NULL),
  ('mmorpg', NULL, 'Massive online realms and epic raids', NULL, NULL, NULL),
  ('mobile', NULL, 'iOS, Android, and any other types of mobile development... all are welcome!', '#a3fc55', NULL, NULL),
  ('mobilegaming', NULL, 'Pocket-sized adventures on your phone', NULL, NULL, NULL),
  ('mobprogramming', NULL, 'Team coding at one workstation', NULL, NULL, NULL),
  ('modding', NULL, 'Tinker, tweak, and break your favourite games', NULL, NULL, NULL),
  ('moderation', NULL, 'Content moderation policies and tooling', NULL, NULL, NULL),
  ('modular', NULL, 'patch-based synth play', NULL, NULL, NULL),
  ('mojo', NULL, 'Mojo combines the usability of Python with the performance of C, unlocking unparalleled programmability of AI hardware and extensibility of AI models.', '#000000', NULL, NULL),
  ('mojolicious', NULL, 'Mojolicious is a popular real-time web framework for the Perl programming language.', '#ff9752', NULL, NULL),
  ('mongodb', NULL, 'A popular NoSQL database', '#7bcc7c', NULL, NULL),
  ('monitoring', NULL, 'Tag for content related to software monitoring.', '#ffa364', NULL, '<p>Articles should be related to software monitoring in some way. </p>'),
  ('monitors', NULL, 'accurate listening tools', NULL, NULL, NULL),
  ('motiongraphics', NULL, 'Bringing design to life with animation and visual effects', NULL, NULL, NULL),
  ('motivation', NULL, 'Keep on keeping on!', '#6c00b9', NULL, NULL),
  ('movies', NULL, 'General discussion about feature-length films', NULL, NULL, NULL),
  ('mqtt', NULL, 'Official tag for MQTT, the lightweight messaging protocol for the Internet of Things.', '#520053', NULL, NULL),
  ('msbuild', NULL, 'Microsoft Build is an annual conference where you can explore developer technologies, tools and techniques that will help you build your next-generation experiences, and create solutions at cloud scale. Whether you''re a professional developer, a student, a career-changer, or an entrepreneur - the goal is to equip you with actionable development skills and connect you to community and product engineers to help take those ideas forward.', '#7516c4', NULL, NULL),
  ('mulesofthackathon', NULL, 'Create innovative, cool, and fun MuleSoft projects for an opportunity to win awesome prizes! This is the perfect opportunity to showcase your MuleSoft expertise and build your reputation in one of the largest integration ecosystems. Submit your MuleSoft Hackathon project before Nov. 29, 2020 11:59pm PT.', '#000000', NULL, NULL),
  ('multiplayer', NULL, 'Squad up online with strangers or friends', NULL, NULL, NULL),
  ('multiverse', NULL, 'Multiverse concepts and lore', NULL, NULL, NULL),
  ('music', NULL, '"the science or art of ordering tones or sounds in succession, in combination, and in temporal relationships to produce a composition having unity and continuity." - definition from Merriam-Webster', '#6f008b', NULL, NULL),
  ('musicbusiness', NULL, 'industry insider moves', NULL, NULL, NULL),
  ('muxchallenge', NULL, 'This is the official tag for submissions and announcements related to DEV''s Worldwide Show and Tell Challenge Presented by Mux.', '#cb75ff', NULL, NULL),
  ('mysql', NULL, 'Posts on tips and tricks, using and learning about MySQL for database development and analysis.', '#ED1556', NULL, NULL),
  ('mystery', NULL, 'Mystery and detective stories', NULL, NULL, NULL),
  ('n8nbrightdatachallenge', NULL, 'This is the official tag for announcements and submissions related to the Real-Time AI Agents Challenge powered by n8n and Bright Data.', '#ea4b71', NULL, NULL),
  ('nanobanana', NULL, 'Google''s AI image generation and image editing tool', '#fcff00', NULL, NULL),
  ('neonchallenge', NULL, 'This is the official tag for submissions and announcements related to the Neon OSS Starter Kit Challenge.', '#6FEBA8', NULL, NULL),
  ('neovim', NULL, 'Modern Vim fork', NULL, NULL, NULL),
  ('netflix', NULL, 'Netflix originals and catalog', NULL, NULL, NULL),
  ('netlify', NULL, 'Official tag for Netlify, the simplest way to build modern web projects!', '#00c7b7', NULL, NULL),
  ('netlifychallenge', NULL, 'This is the official tag for submissions and announcements related to the Netlify Dynamic Site Challenge', '#016968', NULL, NULL),
  ('network', NULL, 'Articles related to network(s).', '#329f9f', NULL, NULL),
  ('networking', NULL, 'Articles related to networking.', '#77c27f', NULL, NULL),
  ('networksec', NULL, 'Security of computer networks, including firewalls, IDS/IPS, and secure architecture.', NULL, NULL, NULL),
  ('newparents', NULL, 'For those new to parenting, from pregnancy to the first year.', NULL, NULL, NULL),
  ('news', NULL, 'Expect to see announcements of new and updated products, services, and features for languages & frameworks. You also will find high-level news relevant to the tech and software development industry covered here.', '#111111', NULL, '<p><strong>When to use this tag</strong>:</p>

<ul>
<li>new service or product launched</li>
<li>service, product, framework, library or language itself got updated (brief summary must be included as well as the source) </li>
<li>covering broader tech industry/development news</li>
</ul>

<p><strong>When NOT to use this tag</strong>:</p>

<ul>
<li>general news from media</li>
<li>to promote people</li>
<li>political posts</li>
<li>to talk about personal goals (for example "I started to meditate every morning to increase my productivity" is nothing for this tag). </li>
</ul>'),
  ('newyearchallenge', NULL, 'This is the official tag for submissions and announcements related to the New Year Writing challenge.', '#4141FD', NULL, NULL),
  ('nextjs', NULL, 'Next.js gives you hybrid static and server rendering, TypeScript support, smart bundling, route pre-fetching, and more. No config needed.', '#000000', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F89%2Fnext-js-badge.png', '<p>Try to keep your posts somehow related to the Next.js framework. </p>

<p><em>Think about what someone else would want to see when viewing this tag</em></p>

<p>Other than that, be kind and respectful to everyone and their opinions/takes, and follow the <a href="https://dev.to/terms">conditions of use</a>!</p>'),
  ('nintendo', NULL, 'Mario, Zelda, and all things Nintendo', NULL, NULL, NULL),
  ('nintendoswitch', NULL, 'Portable Nintendo fun anywhere, anytime', NULL, NULL, NULL),
  ('nlp', NULL, 'NLP is Natural Language Processing the technology behind Home assistants and search engines.', '#ffb27d', NULL, NULL),
  ('nocode', NULL, 'Discussing tools and platforms for building without writing code', NULL, NULL, NULL),
  ('node', 'Node.js', 'A JavaScript runtime built on Chrome''s V8 JavaScript engine.', '#3d8836', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F23%2Fnode-sticker.png', NULL),
  ('nodejs', NULL, 'Ambiente de execucao JavaScript no lado do servidor.', NULL, NULL, NULL),
  ('noir', NULL, 'Film noir and neo-noir topics', NULL, NULL, NULL),
  ('notation', NULL, 'sheet music precision', NULL, NULL, NULL),
  ('notifications', NULL, 'Push and email notifications', NULL, NULL, NULL),
  ('notionchallenge', NULL, 'This is the official tag for submissions and announcements related to the Notion MCP Challenge.', '#000000', NULL, NULL),
  ('npm', NULL, 'Node Package Manager', '#cb3837', NULL, NULL),
  ('nuxt', NULL, 'Build your next Vue.js application with confidence using Nuxt. An open source framework making web development simple and powerful.', '#050438', NULL, NULL),
  ('nvidia', NULL, NULL, '#005222', NULL, NULL),
  ('nvidiachallenge', NULL, 'This is the official tag for submissions and announcements related to the Nvidia NIM Blueprints Challenge.', '#76B900', NULL, NULL),
  ('nylaschallenge', NULL, 'This is the official tag for submissions and announcements related to the Nylas Challenge.', '#4169E1', NULL, NULL),
  ('oauth', NULL, 'OAuth flow implementation details', NULL, NULL, NULL),
  ('ocaml', NULL, 'This tag is for posts related to the OCaml language and its libraries.', '#f08803', NULL, NULL),
  ('octograd2020', NULL, 'Congrats on graduating! 🎓', '#000000', NULL, NULL),
  ('octopusdeploy', NULL, 'Please use this tag when you are sharing blog posts about Octopus Deploy.', '#0d80d8', NULL, NULL),
  ('offers', NULL, NULL, '#8DD675', NULL, NULL),
  ('offtopic', NULL, 'Off-topic discussions', NULL, NULL, NULL),
  ('oop', NULL, '"...because thinking inside the box is okay, as long as it''s a black box."', '#000000', NULL, NULL),
  ('openai', NULL, 'OpenAI is an artificial intelligence (AI) research laboratory consisting of the for-profit corporation OpenAI LP and its parent company, the non-profit OpenAI Inc.', '#1F6DF5', NULL, '<p>We welcome all posts around the topic of OpenAI - technical articles, personal stories, and discussions around GPT-3, ChatGPT, DALL-E, and Whisper! </p>'),
  ('openclaw', NULL, NULL, '#cd0000', NULL, NULL),
  ('openclawchallenge', NULL, 'This is the official tag for submissions and announcements related to OpenClaw Challenges.', '#ff4d4d', NULL, NULL),
  ('opensource', 'Open Source', 'May The Source Be With You! Articles about Open Source and Free Software as a philosophy, and its application to software development and project management.', '#26BE00', NULL, '<p><a href="https://dev.to/codemouse92/updated-opensource-tag-guidelines-55m5">UPDATED APRIL 8, 2020</a></p>

<p>To keep this tag clean and meaningful, please ensure your post fits into at least one of the following categories:</p>

<ul>
<li><p>Organizing, managing, running, or working in an Open Source project.</p></li>
<li><p>Open Source philosophy, licensing, and/or practical and legal topics thereof.</p></li>
<li><p>Advocacy and adoption of Open Source philosophy.</p></li>
</ul>

<p>DO NOT use this tag if you are simply using technologies which happen to be open source.</p>

<p>You should NOT use this tag for any of the following:</p>

<ul>
<li><p>Promoting open source projects, such as feature lists or announcements. (Use <a href="https://dev.to/t/news"><code>#news</code></a> or <a href="https://dev.to/listings">Listings</a>.)</p></li>
<li><p>Contributor requests. (Use <a href="https://dev.to/t/contributorswanted"><code>#contributorswanted</code></a> or <a href="https://dev.to/listings">Listings</a>.)</p></li>
<li><p>Tutorials/articles that happen to use an open source tool. (Use appropriate technology tags.)</p></li>
<li><p>Showing off something you''ve built that happens to be open source. (Use the <a href="https://dev.to/t/showdev">#showdev</a> tag.)</p></li>
<li><p>Sharing lists of open source projects. (Use <a href="https://dev.to/t/githunt"><code>#githunt</code></a> or the appropriate technology tags.)</p></li>
</ul>

<p>Projects must comply with the Open Source Definition (see below) to legally use the term "open source".</p>

<p>As all "Free Software" officially complies with the standards of Open Source anyway, this tag covers both (collectively, FOSS).</p>'),
  ('openworld', NULL, 'Roam massive maps in search of secrets', NULL, NULL, NULL),
  ('opera', NULL, 'dramatic classical vocals', NULL, NULL, NULL),
  ('osdc', NULL, 'Participants writing about the course in which learn Markdown, git, GitHub, Pull-Requests, CI with GitHub Actions, GitHub pages, contributing to Open Source projects. and probably more.', '#3bc44c', NULL, NULL),
  ('packaging', NULL, 'The design of product packaging and physical presentation', NULL, NULL, NULL),
  ('pairprogramming', NULL, 'Collaborative coding', NULL, NULL, NULL),
  ('partygames', NULL, 'Laugh-out-loud chaos for group nights', NULL, NULL, NULL),
  ('pcgaming', NULL, 'High-end rigs, mods, and raw power', NULL, NULL, NULL),
  ('peacock', NULL, 'Peacock streaming discussion', NULL, NULL, NULL),
  ('performance', NULL, 'Tag for content related to software performance.', '#ffa364', NULL, '<p>Articles should be obviously related to software performance in some way. Possible topics include, but are not limited to:</p>

<ul>
<li>Performance Testing</li>
<li>Performance Analysis</li>
<li>Optimising for performance</li>
<li>Scalability</li>
<li>Resilience</li>
</ul>

<p>But most of all, be kind and humble. 💜</p>'),
  ('perl', NULL, 'Perl is a high-level dynamic programming language with some extraordinary features that make using it fun and that make the users productive. As the saying goes, TMTOWTDI — "There''s more than one way to do it."', '#05bfed', NULL, NULL),
  ('permitchallenge', NULL, 'This is the official tag for submissions and announcements related to the Permit.io Authorization Challenge!', '#974EF2', NULL, NULL),
  ('pgaichallenge', NULL, 'This is the official tag for submissions and announcements related to The Open Source AI Challenge with pgai and Ollama.', '#F5FF80', NULL, NULL),
  ('photography', NULL, 'Using and creating photography in design projects', NULL, NULL, NULL),
  ('php', NULL, 'Home for all the PHP-related posts on Dev.to!', '#23A1AA', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F21%2Fphp-elephant.png', '<p>Let''s please follow some simple, sensible guidelines:</p>

<p>✔ Posts should be directly related to the official PHP language, not FaceBook''s Hack or some other dialect.<br>
✔ If you need very specific help (deploying Laravel on shared hosting, using mcrypt_decrypt, etc., Dev.to might not be the best platform)<br>
✔ Yes, PHP is an old tech with several flaws, but reiterating them doesn''t help anyone.<br>
✔ Don''t post a video/image or your projects without a proper introduction.<br>
✔ Always include relevant code snippets.<br>
✔ Arguing is encouraged; being an asshole is not!</p>'),
  ('pinatachallenge', NULL, 'This is the official tag for submissions and announcements related to the The Pinata Challenge.', '#6D39C6', NULL, NULL),
  ('pixelart', NULL, 'Code-based graphics', NULL, NULL, NULL),
  ('platformers', NULL, 'Precision jumps and nostalgic side-scrolls', NULL, NULL, NULL),
  ('playlist', NULL, NULL, '#cf24ff', NULL, NULL),
  ('playstation', NULL, 'Sony console exclusives and blockbuster hits', NULL, NULL, NULL),
  ('playwright', NULL, 'Playwright is an open-source framework for Web Testing and Automation. It enables reliable end-to-end testing for modern web apps across browsers and platforms, using one API! Playwright supports resilient testing (with features like auto-wait, web-first assertions and tracing) with powerful tooling for authoring, debugging and profiling your end-to-end tests!', '#1d8d22', NULL, NULL),
  ('plugin', NULL, 'Extendable software component', NULL, NULL, NULL),
  ('plugins', NULL, 'Plugin development and registry', NULL, NULL, NULL),
  ('podcast', NULL, 'Audiophiles unite! Learn on the go with dev podcasts, there are lots of different shows about lots of topics, done in a lot of different styles so hopefully you can find some that suit your needs.', '#339999', NULL, NULL),
  ('podcasts', NULL, 'serialized audio chats', '#FFFFFF', NULL, NULL),
  ('polls', NULL, 'Community polls and questions', NULL, NULL, NULL),
  ('pop', NULL, 'earworm central', NULL, NULL, NULL),
  ('portfolio', NULL, 'Getting feedback on and discussing portfolio strategies', NULL, NULL, NULL),
  ('posters', NULL, 'Poster collecting and design', NULL, NULL, NULL),
  ('postgres', NULL, 'Posts on tips and tricks, using and learning about PostgreSQL for database development and analysis.', '#ED1556', NULL, '<p>Articles should be related to Postgres development, performance, scalability, optimisation or analysis in some way. </p>'),
  ('postmarkchallenge', NULL, 'This is the official tag for submissions and announcements related to the Postmark Challenge.', '#FFDE00', NULL, NULL),
  ('posts', NULL, 'Discussion about writing and posts', NULL, NULL, NULL),
  ('powerapps', NULL, 'Power Apps are a Low Code application builder and is part of Microsoft''s Power Platform. There are 2 version, model and canvas. Model are built from database tables built in Dataverse, with minimum UI alterations but powerful data integration. Canvas Apps are fully customisable with a WYSIWYG interface. Canvas app functionality is extended with PowerFX, the expression based language for the Power Platform Bother versions simplify business app development, allowing users to build, share, and use apps tailored to their specific needs.', '#902D87', NULL, NULL),
  ('powerautomate', NULL, 'Power Automate is a cloud and desktop based automation tool. Part of Microsoft''s Low Code Power Platform. The Cloud version is based on Azure Logic-Apps, allowing you to connect different API''s using wrappers called connections, along with the ability to be triggered by other systems. These connectors are provided by Microsoft (Graph API based) and external companies/independent developers. The desktop version is an rpa tool, allowing automation of websites and standard applications.', '#3384F2', NULL, NULL),
  ('powerfuldevs', NULL, 'Power Platform, Power Apps, Power Virtual Agents, Power BI, Power Automate, Low-Code or No-Code Development, Citizen Apps ⚡️', '#06E5D1', NULL, NULL),
  ('powerplatform', NULL, 'Power Platform is Microsoft''s low code platform and consists of the following systems Power Automate - cloud and desktop based automation tool Power Apps - business application builder Power Virtual Agents - chatbots Power Pages - external facing websites Power BI - dashboard and analytics Dataverse - database Power FX - expression based coding language AI Builder - Character & Image recognition, translation and language model', '#129E7E', NULL, NULL),
  ('presagechallenge', NULL, 'This is the official tag for submissions and announcements related to the Presage SmartSpectra SDK Challenge: Round 2', '#000000', NULL, NULL),
  ('prisma', NULL, 'Next-generation Node.js and TypeScript ORM', '#4C51BF', NULL, NULL),
  ('product', NULL, 'Product updates and strategic direction', NULL, NULL, NULL),
  ('productdesign', NULL, 'The intersection of business, technology, and user experience in products', NULL, NULL, NULL),
  ('production', NULL, 'studio alchemy', NULL, NULL, NULL),
  ('productivity', 'Productivity', 'Productivity includes tips on how to use tools and software, process optimization, useful references, experience, and mindstate optimization.', '#2A0798', NULL, '<p>Please check if your article contains information or discussion bases about productivity.</p>

<p>From posts with the tag #productivity we expect tips on how to use tools and software, process optimization, useful references, experience, and mindstate optimization.<br>
Productivity is a very broad term with many aspects and topics. From the color design of the office to personal rituals, anything can contribute to increase / optimize your own productivity or that of a team.</p>'),
  ('programming', 'Programming', 'The magic behind computers. 💻 🪄', '#890606', NULL, NULL),
  ('projectbenatar', NULL, NULL, '#2F0C5F', NULL, NULL),
  ('projectors', NULL, 'Projector buying guides and reviews', NULL, NULL, NULL),
  ('prolog', NULL, NULL, '#002b80', NULL, NULL),
  ('prototyping', NULL, 'Building interactive mockups and prototypes to test ideas', NULL, NULL, NULL),
  ('publicinbox', NULL, NULL, '#990a0a', NULL, NULL),
  ('pubsub', NULL, 'Use this tag to write about anything regarding the publish-subscribe pattern, event-driven development or messaging protocols. could be associated with #eventdriven', '#2a3139', NULL, NULL),
  ('pulumichallenge', NULL, 'This is the official tag for submissions and announcements related to the Pulumi Deploy and Document Challenge.', '#8a3391', NULL, NULL),
  ('puppet', NULL, 'Make infrastructure actionable, scalable and intelligent. Perforce Puppet empowers users to automate and manage IT infrastructure, making complex systems more secure and reliable. Puppet’s tools help you strengthen security, stay compliant, and simplify day-to-day operations.', '#4C00FF', NULL, NULL),
  ('pushercontest', NULL, NULL, '#30104D', NULL, NULL),
  ('puzzlegames', NULL, 'Brain teasers to twist your noodle', NULL, NULL, NULL),
  ('pwa', NULL, 'Progressive Web Apps (PWA) are regular web applications that use open web technologies and progressive enhancement techniques to deliver experiences comparable to platform-native apps on capable devices.', '#354cc7', NULL, NULL),
  ('pwabuilder', NULL, 'PWA Builder is an open-source project from Microsoft that helps you build and audit your PWA implementations, and ready them for publishing to supporting app stores. Learn more at https://pwabuilder.com', '#342a6a', NULL, NULL),
  ('pwl', NULL, 'Papers We Love is a tag for presenting and discussing whitepapers related to software and technology.', '#231F8F', NULL, NULL),
  ('python', 'Python', 'import antigravity', '#1E38BB', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F20%2F57795360-bec24f00-7713-11e9-9516-20f5f5d0f034.png', '<p>Articles and discussions should be directly related to the Python programming language.</p>

<p>Questions are encouraged! (See the #help tag)</p>'),
  ('qodo', NULL, 'Qodo is an AI code review platform that brings automated, context-aware review into your IDE, pull requests, CLI, and Git workflows', '#7968fa', NULL, NULL),
  ('quotes', NULL, 'Iconic lines and quotes', NULL, NULL, NULL),
  ('racinggames', NULL, 'Burn rubber and chase that podium finish', NULL, NULL, NULL),
  ('rag', NULL, 'Retrieval augmented generation, or RAG, is an architectural approach that can improve the efficacy of large language model (LLM) applications by leveraging custom data.', '#000000', NULL, NULL),
  ('rails', NULL, 'Ruby on Rails is a popular web framework that happens to power dev.to ❤️', '#cc0000', NULL, NULL),
  ('raspberrypi', NULL, 'All things related to the range of accessible and affordable single board Raspberry Pi computers, HATs, Raspberry Pi Pico, Raspberry Pi OS, and more. Share what you’re building!', '#a22846', NULL, NULL),
  ('react', 'React', 'Official tag for Facebook''s React JavaScript library for building user interfaces', '#222222', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F26%2Freact-sticker.png', '<p>1️⃣ Post Facebook''s React ⚛ related posts/questions/discussion topics here~</p>

<p>2️⃣ There are no silly posts or questions as we all learn from each other👩‍🎓👨‍🎓</p>

<p>3️⃣ Adhere to dev.to 👩‍💻👨‍💻<a href="https://dev.to/code-of-conduct">Code of Conduct</a></p>'),
  ('reactnative', NULL, 'An open-source JavaScript framework, designed for building apps on multiple platforms like iOS, Android, and also web applications.', '#1ddbe7', NULL, NULL),
  ('realitytv', NULL, 'Reality and unscripted television', NULL, NULL, NULL),
  ('reason', NULL, NULL, '#db4d3f', NULL, NULL),
  ('recap', NULL, 'Episode or film recaps and summaries', NULL, NULL, NULL),
  ('recommendations', NULL, 'Crowdsourced film and TV recommendations', NULL, NULL, NULL),
  ('redis', NULL, 'Redis caching and queues', '#b40000', NULL, NULL),
  ('redischallenge', NULL, 'This is the official tag for submissions and announcements related to the Redis AI Challenge.', '#ff4438', NULL, NULL),
  ('redishackathon', NULL, 'This tag is to be used by participants of the Redis Hackathon on DEV on their submission posts. Good luck and enjoy this fun community contest — brought to you by our friends at Redis!', '#d71111', NULL, NULL),
  ('redux', NULL, 'A predictable state container for JS apps', '#764ABC', NULL, NULL),
  ('refactor', NULL, 'Code refactoring and cleanup efforts', '#F5F5F5', NULL, NULL),
  ('refactorit', NULL, 'Help someone refactor their code, submit some code you want help to be refactored, or show how you refactored something.', '#FFDB4F', NULL, NULL),
  ('refinehackathon', NULL, 'This is the official tag for submissions and content related to the refine + DEV Hackathon. Details on contest rules, key dates, and more below.', '#3333ff', NULL, NULL),
  ('regex', NULL, 'A regular expression (shortened as regex or regexp also referred to as regular expression) is a sequence of characters that specifies a search pattern.', '#1429c8', NULL, NULL),
  ('replit', NULL, NULL, '#516269', NULL, NULL),
  ('representation', NULL, 'Representation and inclusivity topics', NULL, NULL, NULL),
  ('requestforpost', NULL, '#RequestForPost is the perfect way to ask the community to write an article you would really like to read', '#C3080B', NULL, NULL),
  ('resources', NULL, 'Sharing helpful articles, tools, and learning materials', NULL, NULL, NULL),
  ('responsive', NULL, 'Techniques for creating designs that work across all screen sizes', NULL, NULL, NULL),
  ('restoration', NULL, 'Film restoration and preservation', NULL, NULL, NULL),
  ('retrogaming', NULL, 'Pixel nostalgia and vintage arcade gems', NULL, NULL, NULL),
  ('reviews', NULL, 'Critiques, ratings, and reviews of titles', NULL, NULL, NULL),
  ('riotjs', NULL, 'Simple and elegant component-based UI library', '#ed1846', NULL, NULL),
  ('roadmap', NULL, 'Project roadmap and future plans', NULL, NULL, NULL),
  ('rock', NULL, 'guitar riffs & big drums', NULL, NULL, NULL),
  ('roguelike', NULL, 'Permadeath dungeons and ruthless loops', NULL, NULL, NULL),
  ('roguelite', NULL, 'Rogue vibes with a gentler learning curve', NULL, NULL, NULL),
  ('romance', NULL, 'Romance genre discussion', NULL, NULL, NULL),
  ('roundrecap', NULL, 'Sharing stories, scores, and highlights from recent rounds', NULL, NULL, NULL),
  ('royalties', NULL, 'earning those pennies', NULL, NULL, NULL),
  ('rpa', NULL, 'RPA stands for Robotic Process Automation and is a form of business process automation that is based on software robots or artificial intelligence agents. It is sometimes referred to as software robotics and is part of the broader Intelligent Automation. Examples of RPA software are: Blue Prism Power Automate UI Path Automation Anywhere Nice', '#9e9e9e', NULL, NULL),
  ('rpg', NULL, 'Deep story quests and custom character builds', NULL, NULL, NULL),
  ('rspec', NULL, 'RSpec specs and helpers', NULL, NULL, NULL),
  ('rubocop', NULL, 'RuboCop style and linting', NULL, NULL, NULL),
  ('ruby', NULL, 'This tag is for posts related to the Ruby language, including its libraries.', '#CC342D', NULL, NULL),
  ('rumors', NULL, 'Unconfirmed project rumors', NULL, NULL, NULL),
  ('runnerhchallenge', NULL, 'This is the official tag for submissions and announcements related to the Runner H “AI Agent Prompting" Challenge.', '#fe4802', NULL, NULL),
  ('rust', NULL, 'This tag is for posts related to the Rust programming language, including its libraries.', '#d4a174', 'https://media2.dev.to/dynamic/image/width=180,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Fbadge%2Fbadge_image%2F35%2Frust-badge.png', '<p>All articles and discussions should be about the Rust programming language and related frameworks and technologies. </p>

<p><strong>Questions are encouraged!</strong> Including the <a href="https://dev.to/t/help/">#help</a> tag will make them easier to find.</p>'),
  ('rxjs', NULL, NULL, '#460D79', NULL, NULL),
  ('saas', NULL, NULL, '#aaffec', NULL, NULL),
  ('safari', NULL, NULL, '#b3d1ff', NULL, NULL),
  ('salary', NULL, 'Discussing compensation, negotiation, and industry salary standards', NULL, NULL, NULL),
  ('sampling', NULL, 'digging for golden loops', NULL, NULL, NULL),
  ('sandboxgames', NULL, 'Total freedom—no rules, no limits', NULL, NULL, NULL),
  ('sanitychallenge', NULL, 'This is the official tag for submissions and announcements related to the Sanity Challenge.', '#000000', NULL, NULL),
  ('scala', NULL, 'Scala combines object-oriented and functional programming in one concise, high-level language. Scala''s static types help avoid bugs in complex applications, and its JVM and JavaScript runtimes let you build high-performance systems with easy access to huge ecosystems of libraries.', '#DF3F3D', NULL, NULL),
  ('scalability', NULL, 'Scaling infrastructure and codebase', NULL, NULL, NULL),
  ('scandals', NULL, 'Scandals and controversies', NULL, NULL, NULL),
  ('science', NULL, 'General science discussion, news, and its applications.', '#000000', NULL, NULL),
  ('scifi', NULL, 'Science fiction genre discussion', NULL, NULL, NULL),
  ('score', NULL, 'Composing original scores', NULL, NULL, NULL),
  ('screenwriting', NULL, 'Scriptwriting craft and structure', NULL, NULL, NULL),
  ('scylladb', NULL, 'Tag related to the MONSTROUSLY Fastest NoSQL Database EVER!', '#0069ff', NULL, NULL),
  ('search', NULL, 'Search indexing and queries', NULL, NULL, NULL),
  ('security', 'Security', 'Hopefully not just an afterthought!', '#1bac80', NULL, '<p>Write as you are pleased, be mindful and keep it civil.</p>'),
  ('selenium', NULL, 'Selenium automates browsers. That''s it! What you do with that power is entirely up to you. Primarily it is for automating web applications for testing purposes, but is certainly not limited to just that. Boring web-based administration tasks can (and should) also be automated as well.', '#000000', NULL, NULL),
  ('selfhost', NULL, 'Self-hosting setup and maintenance', NULL, NULL, NULL),
  ('selftaught', NULL, 'Tips and journeys for golfers improving without formal lessons', NULL, NULL, NULL),
  ('sentrychallenge', NULL, 'This is the official tag for submissions and announcements related to the Sentry Agent Tracing Challenge.', '#000000', NULL, NULL),
  ('seo', NULL, 'Search-engine optimization topics', NULL, NULL, NULL),
  ('serverless', NULL, 'All computing — without servers!', '#1C1C1C', NULL, NULL),
  ('sharepoint', NULL, 'Welcome to the SharePoint Showcase on Dev.To, your hub for all things SharePoint! Whether you''re a seasoned SharePoint enthusiast or just starting your journey with this powerful collaboration platform, you''ve come to the right place. Our SharePoint Showcase tag is dedicated to helping you harness the full potential of SharePoint for your organization''s success.', '#038387', NULL, NULL),
  ('sharepointframework', NULL, 'Welcome to the SharePoint Framework Unleashed tag on Dev.To, your gateway to unlocking the full potential of SharePoint Online, Microsoft Teams, and Microsoft 365 development! Whether you''re an experienced SharePoint developer or just diving into the world of Microsoft 365 development, this tag is your source for all things related to the SharePoint Framework (SPFx).', '#FF5733', NULL, NULL),
  ('shecoded', NULL, 'Stories from women who code.', '#47266c', NULL, NULL),
  ('shortfilm', NULL, 'Short films and web shorts', NULL, NULL, NULL),
  ('showcase', NULL, 'Share your finished projects and celebrate your work', NULL, NULL, NULL),
  ('showdev', 'Show DEV', 'Show off what you''ve built!', '#091b47', NULL, '<p>For showing off projects and launching products.</p>

<p>Please make posts community-driven and not overly corporate or salesy.</p>

<p>Typically it is for showing off your thing or your company''s thing. You can however, show off someone else''s thing, but just make it clear it''s theirs and not yours.</p>

<p>Don''t just use this tag to share posts or tutorials your proud of — this is really for projects.</p>'),
  ('sideprojects', NULL, 'Sharing and getting feedback on personal projects and passion work', NULL, NULL, NULL),
  ('siliconvalley', NULL, NULL, '#398d3c', NULL, NULL),
  ('simulationgames', NULL, 'Virtual life experiments and realistic sims', NULL, NULL, NULL),
  ('singleplayer', NULL, 'Solo epics for the lone wolf in you', NULL, NULL, NULL),
  ('sitcom', NULL, 'Situation comedies', NULL, NULL, NULL),
  ('sketch', NULL, 'For users of the Sketch design toolkit for macOS', NULL, NULL, NULL),
  ('sliceoflife', NULL, 'Everyday life narratives', NULL, NULL, NULL),
  ('snippet', NULL, 'Reusable code template', NULL, NULL, NULL),
  ('socialmedia', NULL, 'The tag for all things social media here on DEV. Discuss the state of social networking, show off your social media-related apps and projects, and let''s build the new community web together!', '#1DA1F2', NULL, NULL),
  ('software', NULL, 'All things related to software development and engineering.', NULL, NULL, NULL),
  ('solidity', NULL, 'For the Solidity programming language used on EVM chains.', NULL, NULL, NULL),
  ('solidjs', NULL, 'The tag for Solid, a JavaScript framework for building performant user interfaces.', '#2c4f7c', NULL, NULL),
  ('songwriting', NULL, 'crafting catchy lyrics', NULL, NULL, NULL),
  ('sorbet', NULL, 'Type checking for Ruby', '#002b80', NULL, NULL),
  ('sotwsurvey', NULL, NULL, '#D9CAB3', NULL, NULL),
  ('sounddesign', NULL, 'creating unique sounds', NULL, NULL, NULL),
  ('soundtrack', NULL, 'cinematic score vibes', NULL, NULL, NULL),
  ('space', NULL, 'Discussions about space exploration, astronomy, and cosmology.', NULL, NULL, NULL),
  ('spanish', NULL, 'La etiqueta oficial para post en español.', '#fcb318', NULL, NULL),
  ('spfx', NULL, 'Welcome to the SharePoint Framework Unleashed tag on Dev.To, your gateway to unlocking the full potential of SharePoint Online, Microsoft Teams, and Microsoft 365 development! Whether you''re an experienced SharePoint developer or just diving into the world of Microsoft 365 development, this tag is your source for all things related to the SharePoint Framework (SPFx).', '#FF5733', NULL, NULL),
  ('spoilers', NULL, 'Posts containing spoilers (guarded)', NULL, NULL, NULL),
  ('sportsgames', NULL, 'Score goals, slam dunks, and home runs', NULL, NULL, NULL),
  ('sql', NULL, 'Posts on tips and tricks, using and learning about SQL for database development and analysis.', '#ED1556', NULL, '<p><strong>Allowed</strong></p>

<ul>
<li>Posts about learning SQL</li>
<li>Posts about tips, tricks, problems, and answers</li>
<li>Posts about news or commentary of the field</li>
<li>Posts about specific tooling or frameworks</li>
</ul>

<p><em>Think what would someone wanting to learn more about SQL want to see.</em></p>

<p><strong>Not Allowed</strong></p>

<ul>
<li>Articles that mention SQL in passing</li>
<li>Articles that break the <a href="https://dev.to/terms">terms of use</a></li>
</ul>'),
  ('sre', NULL, 'Site Reliability Engineering principles, practices, and culture.', '#3C9559', NULL, NULL),
  ('startup', 'Startup', 'A company or project undertaken by an entrepreneur to seek, develop, and validate a scalable business model.', '#E6FFFB', NULL, NULL),
  ('staticwebapps', NULL, 'Azure Static Web Apps (SWA) is a service that automatically builds and deploys full stack web apps to the Azure Cloud - directly from the code repository. With SWA, static assets are separated from traditional web servers, and served from geographically distributed content servers worldwide for speed and efficiency. API endpoints are hosted using a serverless architecture that is cost-efficient and scalable on-demand.', '#ca24bc', NULL, NULL),
  ('steam', NULL, 'PC gaming’s biggest digital storefront', NULL, NULL, NULL),
  ('stellarchallenge', NULL, 'This is the official tag for submissions and announcements related to the Build Better on Stellar: Smart Contract Challenge', '#FDDA24', NULL, NULL),
  ('storyblokchallenge', NULL, 'This is the official tag for submissions and announcements related to the Storyblok Headless CMS Challenge.', '#8D60FF', NULL, NULL),
  ('strategygames', NULL, 'Tactical mind-benders and empire crafting', NULL, NULL, NULL),
  ('streaming', NULL, 'instant track overload', NULL, NULL, NULL),
  ('streamingstats', NULL, 'Viewing figures and streaming stats', NULL, NULL, NULL),
  ('streamingwars', NULL, 'Competition between streaming services', NULL, NULL, NULL),
  ('stripe', NULL, 'Stripe payments and billing', '#635BFF', NULL, NULL),
  ('studios', NULL, 'Major and indie studios news', NULL, NULL, NULL),
  ('subtitles', NULL, 'Subtitles and closed captioning', NULL, NULL, NULL),
  ('superhero', NULL, 'Superhero cinema and TV', NULL, NULL, NULL),
  ('support', NULL, 'User and developer support threads', NULL, NULL, NULL),
  ('surfaceduodev', NULL, 'The Microsoft Surface Duo is a dual-screen Android-based mobile device with built-in support for M365 apps and a unique 360-degree hinge that enables multi-posture usage. Develop apps using native Android, multi-platform or mobile web. https://aka.ms/sdd-dual-screen', '#3DDC84', NULL, NULL),
  ('survivalgames', NULL, 'Craft, scavenge, and pray you survive', NULL, NULL, NULL),
  ('svelte', NULL, 'Tag to discuss Svelte, a JavaScript component framework, which aims at being simple and efficient.', '#ff3e00', NULL, NULL),
  ('swift', NULL, 'a programming language created by Apple for building iOS and Mac apps', '#ea4e28', NULL, NULL),
  ('swingtips', NULL, 'General tips and discussions on golf swing mechanics', NULL, NULL, NULL),
  ('systems', NULL, NULL, '#e4dddd', NULL, NULL),
  ('tailwindcss', NULL, 'A utility-first CSS framework', '#000000', NULL, NULL),
  ('talkshows', NULL, 'Talk and late-night shows', NULL, NULL, NULL),
  ('tdd', NULL, 'Test-driven development', NULL, NULL, NULL),
  ('techgadgets', NULL, 'Rangefinders, GPS watches, and other on-course technology', NULL, NULL, NULL),
  ('techno', NULL, 'hypnotic 4-on-the-floor', NULL, NULL, NULL),
  ('techtalks', NULL, 'Check out this awesome conference talk by...', '#311a99', NULL, NULL),
  ('tensorflow', NULL, 'An open source machine learning framework for everyone', '#FF6827', NULL, NULL),
  ('terraform', NULL, 'All subjects concerning Hashicorp''s IaC tool `Terraform`.', NULL, NULL, NULL),
  ('testing', 'Testing', 'Find those bugs before your users do! 🐛', '#019b65', NULL, NULL),
  ('tests', NULL, 'Unit and integration testing', NULL, NULL, NULL),
  ('tfhdailystandup', NULL, 'Daily one minute tech videos with theflawlesshack.', NULL, NULL, NULL),
  ('theme', NULL, 'Customizable UI skins', NULL, NULL, NULL),
  ('theming', NULL, 'Theme customization and styling', NULL, NULL, NULL),
  ('theory', NULL, 'the language of music', NULL, NULL, NULL),
  ('theycoded', NULL, NULL, '#47266c', NULL, NULL),
  ('thirdpersonshooter', NULL, 'Shootouts from an over-shoulder vantage', NULL, NULL, NULL),
  ('thriller', NULL, 'Thriller genre discussion', NULL, NULL, NULL),
  ('tmux', NULL, 'Terminal multiplexer', NULL, NULL, NULL),
  ('todayilearned', NULL, 'Summarize a concept that is new to you.', '#ffedc9', NULL, NULL),
  ('todayisearched', NULL, 'Summarize your search findings so someone else can learn from your journey.', '#0059FF', NULL, NULL),
  ('tooling', NULL, 'Working with a new tool you want to share? Created a new workflow for a task? Found some great configurations? Share them with the community!', '#c1d82f', NULL, NULL),
  ('tools', NULL, 'General discussion about all types of design software and hardware', NULL, NULL, NULL),
  ('top7', NULL, 'Every Tuesday we round up the previous week''s top posts based on our editorial team feedback, traffic, and engagement! The typical week starts on Saturday and ends on Friday.', '#4242f8', NULL, NULL),
  ('tradingcardgames', NULL, 'Collect, trade, and duel with decks', NULL, NULL, NULL),
  ('trans', NULL, 'A dedicated tag for trans people to share articles, tips, and discuss about technology.', '#f8a8b8', NULL, NULL),
  ('travel', NULL, NULL, '#1cefe6', NULL, NULL),
  ('trivia', NULL, 'Quiz nights to flex your brainpower', NULL, NULL, NULL),
  ('truecrime', NULL, 'True crime documentaries and series', NULL, NULL, NULL),
  ('tutorial', NULL, 'Tutorial is a general purpose tag. We welcome all types of tutorial - code related or not! It''s all about learning, and using tutorials to teach others!', '#FEFFA5', NULL, '<p>Tutorials should teach by example. </p>

<p>This can include an interactive component or steps the reader can follow to understand.</p>'),
  ('tv', NULL, 'Discussion about television series and episodes', NULL, NULL, NULL),
  ('twilio', NULL, 'Have you built something with the Twilio API? Got questions about how to work with the API? Share them here with the #twilio tag.', '#FFFFFF', NULL, NULL),
  ('twiliochallenge', NULL, 'This is the official tag for submissions and announcements related to the Twilio Challenge.', '#F22F46', NULL, NULL),
  ('twiliohackathon', NULL, 'Welcome to the Twilio x DEV Hackathon! Running through April 30, this contest will be an opportunity to earn community bragging rights, build impactful projects with Twilio, and win sweet prizes.', '#0D122B', NULL, NULL),
  ('twitter', NULL, 'This tag is for posts about Twitter, particularly the Twitter API and developer platform.', '#1d9bf0', NULL, NULL),
  ('typescript', 'TypeScript', 'Optional static type-checking for JavaScript.', '#234A84', NULL, '<p>Client-side, server-side, WASM, deno, it doesn''t matter. This tag should be used for anything TypeScript focused.</p>'),
  ('typography', NULL, 'The art and technique of arranging type: fonts, pairings, and hierarchy', NULL, NULL, NULL),
  ('ubisoft', NULL, 'Open-world adventures and franchise favorites', NULL, NULL, NULL),
  ('ubuntu', NULL, 'Canonical, Ubuntu, Linux and related technology.', '#E95420', NULL, NULL),
  ('ui', NULL, 'Tag dedicated to posts about user interface. Tips, tricks, techniques, approaches, etc.', '#7b68be', NULL, NULL),
  ('uidesign', NULL, 'The art of designing beautiful and functional user interfaces', NULL, NULL, NULL),
  ('uiux', NULL, 'User interface and user experience', NULL, NULL, NULL),
  ('uiweekly', NULL, NULL, '#113d84', NULL, NULL),
  ('unittesting', NULL, 'Isolated test practices', NULL, NULL, NULL),
  ('unity3d', NULL, 'A tag for the Unity game engine', '#000000', NULL, NULL),
  ('unoplatformchallenge', NULL, 'This is the official tag for submissions and announcements related to the AI Challenge for Cross-Platform Apps.', '#7a67f8', NULL, NULL),
  ('unsplash', NULL, '📸 Over 3 million free high-resolution images brought to you by the world’s most generous community of photographers. — You can use their API for making beautiful websites for free.', '#1f1e1e', NULL, NULL),
  ('userresearch', NULL, 'Methods, techniques, and discussions about understanding user needs', NULL, NULL, NULL),
  ('ux', NULL, 'User Experience tips, tricks, discussions, and more!', '#0065B3', NULL, '<p>Have you tried a new approach to UX design? This is the tag for you to tell us all about it.</p>'),
  ('uxdesign', NULL, 'Focusing on user experience, research, and creating user-centered products', NULL, NULL, NULL),
  ('vectordatabase', NULL, 'Vector databases are purpose-built databases that are specialized to tackle the problems that arise when managing vector embeddings in production scenarios.', '#000000', NULL, NULL),
  ('vertexai', NULL, 'Vertex AI is a fully-managed, unified AI development platform for building and using generative AI.', '#FBBC04', NULL, NULL),
  ('vfx', NULL, 'Digital visual effects', NULL, NULL, NULL),
  ('vibecoding', NULL, NULL, '#d60a0a', NULL, NULL),
  ('videogames', NULL, 'PGA Tour 2K, EA Sports PGA Tour, and other golf video games', NULL, NULL, NULL),
  ('vim', NULL, 'This is for posts relating to vim, as well as vim plugins, integrations and workflows!', '#AA65CB', NULL, NULL),
  ('vinyl', NULL, 'analog spin revival', NULL, NULL, NULL),
  ('vite', NULL, 'Next-generation build tool for the web. It''s pronounced /vit/!', '#646cff', NULL, NULL),
  ('vrgaming', NULL, 'Immersive worlds with motion-powered fun', NULL, NULL, NULL),
  ('vscode', NULL, 'Official tag for Visual Studio Code, Microsoft''s open-source editor', '#3ca5ea', NULL, NULL),
  ('vst', NULL, 'plugin-based instruments', NULL, NULL, NULL),
  ('vue', NULL, 'Official tag for the Vue.js JavaScript Framework', '#41b883', NULL, NULL),
  ('vuejs', NULL, 'Framework JavaScript progressivo para construir interfaces web.', NULL, NULL, NULL),
  ('walkthroughs', NULL, 'Hand-holding guides for stuck adventurers', NULL, NULL, NULL),
  ('watchlist', NULL, 'Sharing and tracking what to watch next', NULL, NULL, NULL),
  ('watercooler', NULL, 'Light, and off-topic conversation.', '#D0ECFF', NULL, NULL),
  ('web3', NULL, 'Web3 refers to the next generation of the internet that leverages blockchain technology to enable decentralized and trustless systems for financial transactions, data storage, and other applications.', '#00ffdc', NULL, NULL),
  ('webassembly', NULL, NULL, '#644EF0', NULL, NULL),
  ('webcomponents', NULL, 'Everything about Web Components!', '#0045ff', NULL, NULL),
  ('webdesign', NULL, 'All about designing websites, from layout to user experience', NULL, NULL, NULL),
  ('webdev', 'Web Development', 'Because the internet...', '#562765', NULL, '<p>Be nice.<br>
Be respectful.<br>
Assume best intentions.<br>
Be kind, rewind.</p>'),
  ('webflow', NULL, 'Designing, building, and launching websites visually with Webflow', NULL, NULL, NULL),
  ('webhooks', NULL, 'Webhook configuration and events', NULL, NULL, NULL),
  ('webpack', NULL, 'Discussions about Webpack, including migrating from it to Vite.', '#B3CBE6', NULL, NULL),
  ('webperf', NULL, 'All things speed and scalability on the web.', '#8f100c', NULL, NULL),
  ('website', NULL, NULL, '#0004f1', NULL, NULL),
  ('wecoded', NULL, 'we_coded is a celebration of individuals who are underrepresented and otherwise marginalized in software development on the basis of gender: including women, transgender, nonbinary, gender non-conforming, and two spirit people.', '#46296E', NULL, NULL),
  ('weekendchallenge', NULL, 'This is the official tag for submissions and announcements related to DEV''s weekend challenges.', '#ffd6f1', NULL, NULL),
  ('weeklyretro', NULL, 'Posts for reflecting on your past week.', '#A2FFF1', NULL, NULL),
  ('weeklyui', NULL, 'Design one UI component per week, and implement one feature per day.', '#113D84', NULL, NULL),
  ('welcome', NULL, NULL, '#521b92', NULL, NULL),
  ('western', NULL, 'Western genre discussion', NULL, NULL, NULL),
  ('whisper', NULL, 'Whisper is a versatile speech recognition model that can transcribe, identify, and translate multiple languages.', '#FF8C00', NULL, NULL),
  ('whoishiring', NULL, 'This tag is reserved for the regular "Who is Hiring" threads.', '#BAFFF1', NULL, NULL),
  ('wireframing', NULL, 'Creating low-fidelity blueprints and structural guides for projects', NULL, NULL, NULL),
  ('wixstudiochallenge', NULL, 'This is the official tag for submissions and announcements related to the Wix Studio Challenge.', '#0B0B0B', NULL, NULL),
  ('womenintech', NULL, NULL, '#2de29d', NULL, NULL),
  ('wordpress', NULL, 'the world’s most popular website builder', '#108EC2', NULL, NULL),
  ('worklifebalance', NULL, 'Discussing health, burnout, and creating a sustainable career in design', NULL, NULL, NULL),
  ('workplace', NULL, 'Welcome to the #workplace tag on Dev.To, where we explore the diverse and dynamic world of work. From office culture to remote work strategies, this tag is your gateway to a treasure trove of insights and discussions on all things related to the modern workplace.', '#0074E4', NULL, NULL),
  ('workspace', NULL, 'Show off your desk setup, home office, or studio space', NULL, NULL, NULL),
  ('workstations', NULL, NULL, '#004d4d', NULL, NULL),
  ('writing', NULL, '"Writing is the best way to talk without being interrupted." - Jules Renard', '#8bebff', NULL, NULL),
  ('xamarin', NULL, 'Xamarin is a platform for building Android, iOS, macOS, and Windows apps with a single shared .NET code base.', '#3498db', NULL, NULL),
  ('xamarinforms', NULL, 'Xamarin.Forms is an open source cross-platform framework from for building iOS, Android, & Windows apps with .NET from a single shared codebase.', '#3498DB', NULL, NULL),
  ('xanochallenge', NULL, NULL, '#133695', NULL, NULL),
  ('xbox', NULL, 'Microsoft’s powerhouse games and exclusive titles', NULL, NULL, NULL),
  ('yearinreview', NULL, NULL, '#F1FFEA', NULL, NULL),
  ('zig', NULL, 'Official tag for the Zig programming language and toolchains.', '#f7a41d', NULL, NULL);
