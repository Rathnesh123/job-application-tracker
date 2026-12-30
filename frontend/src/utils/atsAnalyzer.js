/**
 * Pure JavaScript ATS (Applicant Tracking System) Score Analyzer.
 * Transparent, deterministic keyword + skill + resume hygiene matching
 * against a target Job Description — zero external libraries or paid APIs.
 */

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'while', 'with', 'without', 'for', 'from',
  'into', 'onto', 'upon', 'about', 'above', 'below', 'between', 'through', 'during',
  'before', 'after', 'to', 'of', 'in', 'on', 'at', 'by', 'as', 'is', 'am', 'are', 'was',
  'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
  'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must', 'we', 'our', 'us',
  'you', 'your', 'they', 'their', 'them', 'this', 'that', 'these', 'those', 'it', 'its',
  'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no',
  'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'also',
  'work', 'working', 'experience', 'strong', 'good', 'great', 'ability', 'skills', 'skill',
  'team', 'teams', 'role', 'job', 'position', 'candidate', 'company', 'looking', 'seeking',
  'join', 'help', 'build', 'using', 'use', 'used', 'new', 'well', 'plus', 'preferred',
  'required', 'requirements', 'responsibilities', 'qualifications', 'knowledge', 'understanding',
  'familiarity', 'excellent', 'communication', 'written', 'verbal', 'including', 'across',
  'within', 'etc', 'like', 'such', 'highly', 'motivated', 'passionate', 'fast', 'paced',
  'environment', 'opportunity', 'intern', 'internship', 'full', 'time', 'part', 'year',
  'years', 'degree', 'bachelor', 'computer', 'science', 'related', 'field', 'equivalent',
  'hands', 'demonstrated', 'proven', 'track', 'record', 'deliver', 'high', 'quality',
]);

// Curated technical & engineering skill dictionary with canonical labels + aliases
const SKILL_CATALOG = [
  { label: 'JavaScript', aliases: ['javascript', 'js', 'es6', 'ecmascript'] },
  { label: 'TypeScript', aliases: ['typescript', 'ts'] },
  { label: 'React.js', aliases: ['react', 'reactjs', 'react.js'] },
  { label: 'Next.js', aliases: ['next.js', 'nextjs'] },
  { label: 'Node.js', aliases: ['node.js', 'nodejs', 'node js', 'node'] },
  { label: 'Express.js', aliases: ['express.js', 'expressjs', 'express'] },
  { label: 'MongoDB', aliases: ['mongodb', 'mongo', 'mongoose'] },
  { label: 'MERN Stack', aliases: ['mern', 'mern stack'] },
  { label: 'HTML5', aliases: ['html', 'html5'] },
  { label: 'CSS3', aliases: ['css', 'css3', 'flexbox', 'css grid'] },
  { label: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss'] },
  { label: 'REST API', aliases: ['rest api', 'rest apis', 'restful', 'restful api', 'restful apis', 'rest'] },
  { label: 'GraphQL', aliases: ['graphql'] },
  { label: 'Axios', aliases: ['axios'] },
  { label: 'React Router', aliases: ['react router', 'react-router', 'react router dom'] },
  { label: 'Redux', aliases: ['redux', 'redux toolkit'] },
  { label: 'SQL', aliases: ['sql', 'mysql', 'postgresql', 'postgres', 'sqlite'] },
  { label: 'NoSQL', aliases: ['nosql'] },
  { label: 'Python', aliases: ['python', 'django', 'flask', 'fastapi'] },
  { label: 'Java', aliases: ['java', 'spring', 'spring boot'] },
  { label: 'C++', aliases: ['c++', 'cpp'] },
  { label: 'C', aliases: ['c language', 'c programming'] },
  { label: 'Data Structures', aliases: ['data structures', 'dsa', 'data structure'] },
  { label: 'Algorithms', aliases: ['algorithms', 'algorithm', 'dynamic programming', 'graphs'] },
  { label: 'System Design', aliases: ['system design', 'distributed systems', 'scalability', 'scalable'] },
  { label: 'Git', aliases: ['git', 'github', 'gitlab', 'version control'] },
  { label: 'Docker', aliases: ['docker', 'containerization', 'containers'] },
  { label: 'Kubernetes', aliases: ['kubernetes', 'k8s'] },
  { label: 'AWS', aliases: ['aws', 'amazon web services', 'ec2', 's3', 'lambda'] },
  { label: 'Cloud', aliases: ['cloud', 'gcp', 'azure', 'cloud computing'] },
  { label: 'CI/CD', aliases: ['ci/cd', 'cicd', 'github actions', 'jenkins', 'pipeline'] },
  { label: 'Testing', aliases: ['testing', 'unit test', 'unit testing', 'jest', 'mocha', 'cypress', 'playwright', 'automated testing'] },
  { label: 'Debugging', aliases: ['debugging', 'troubleshooting', 'error handling'] },
  { label: 'Authentication', aliases: ['authentication', 'auth', 'jwt', 'oauth', 'rbac'] },
  { label: 'Security', aliases: ['security', 'cors', 'xss', 'csrf', 'validation'] },
  { label: 'Responsive Design', aliases: ['responsive', 'responsive design', 'mobile-first', 'accessibility', 'a11y'] },
  { label: 'UI/UX', aliases: ['ui/ux', 'ux', 'ui design', 'figma', 'wireframe'] },
  { label: 'Performance Optimization', aliases: ['performance', 'optimization', 'optimize', 'caching', 'redis'] },
  { label: 'Microservices', aliases: ['microservices', 'microservice', 'architecture'] },
  { label: 'Agile', aliases: ['agile', 'scrum', 'jira', 'sprint'] },
  { label: 'API Integration', aliases: ['api integration', 'api', 'apis', 'json', 'http', 'webhooks'] },
  { label: 'WebSockets', aliases: ['websocket', 'websockets', 'socket.io', 'real-time'] },
  { label: 'Linux', aliases: ['linux', 'unix', 'bash', 'shell'] },
  { label: 'Postman', aliases: ['postman', 'swagger', 'openapi'] },
  { label: 'Vite', aliases: ['vite', 'webpack', 'babel'] },
  { label: 'Full-Stack', aliases: ['full-stack', 'full stack', 'fullstack'] },
  { label: 'Frontend', aliases: ['frontend', 'front-end', 'front end'] },
  { label: 'Backend', aliases: ['backend', 'back-end', 'back end'] },
  { label: 'Database', aliases: ['database', 'databases', 'schema', 'indexing', 'aggregation'] },
  { label: 'Code Review', aliases: ['code review', 'code reviews', 'clean code', 'best practices'] },
];

const ACTION_VERBS = [
  'built', 'developed', 'implemented', 'designed', 'created', 'engineered',
  'optimized', 'improved', 'reduced', 'increased', 'deployed', 'integrated',
  'automated', 'tested', 'architected', 'led', 'collaborated', 'launched',
  'delivered', 'refactored', 'debugged', 'maintained', 'scaled', 'managed',
];

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Checks whether a phrase/alias exists inside text using sensible word boundaries
 * (also handles tokens containing `+`, `#`, or `.` like `c++` or `node.js`).
 */
const containsTerm = (text, term) => {
  const escaped = escapeRegex(term);
  const pattern = `(^|[^a-z0-9])${escaped}($|[^a-z0-9])`;
  return new RegExp(pattern, 'i').test(text);
};

/**
 * Extracts general domain keywords (not in STOP_WORDS or already matched skills).
 */
const extractGeneralKeywords = (jdText, alreadyUsedTokens) => {
  const words = jdText
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const counts = {};
  words.forEach((word) => {
    if (alreadyUsedTokens.has(word)) return;
    counts[word] = (counts[word] || 0) + 1;
  });

  // Prioritize words that appear more than once in the job description
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, 12)
    .map(([word]) => word);
};

/**
 * Analyzes a Resume text against a Job Description and returns a structured,
 * explainable ATS compatibility report.
 */
export const analyzeAtsMatch = (jobDescription = '', resumeText = '') => {
  const jdClean = jobDescription.trim();
  const resumeClean = resumeText.trim();

  if (!jdClean || !resumeClean) {
    return null;
  }

  // 1. Detect technical/role skills required by the JD
  const requiredSkills = [];
  const usedTokens = new Set();

  SKILL_CATALOG.forEach((skill) => {
    const appearsInJd = skill.aliases.some((alias) => containsTerm(jdClean, alias));
    if (appearsInJd) {
      requiredSkills.push(skill);
      skill.aliases.forEach((alias) => usedTokens.add(alias.toLowerCase()));
      usedTokens.add(skill.label.toLowerCase());
    }
  });

  const matchedSkills = [];
  const missingSkills = [];

  requiredSkills.forEach((skill) => {
    const found = skill.aliases.some((alias) => containsTerm(resumeClean, alias));
    if (found) {
      matchedSkills.push(skill.label);
    } else {
      missingSkills.push(skill.label);
    }
  });

  // 2. Extract supplementary domain keywords from the JD
  const domainKeywords = extractGeneralKeywords(jdClean, usedTokens);
  const matchedKeywords = [];
  const missingKeywords = [];

  domainKeywords.forEach((kw) => {
    if (containsTerm(resumeClean, kw)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  });

  // 3. Resume Hygiene & Impact Checks
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(resumeClean);
  const hasPhone = /(\+?\d[\d\s\-()]{8,}\d)/.test(resumeClean);
  const hasProfileLink = /(github\.com|linkedin\.com|portfolio|vercel\.app|netlify\.app)/i.test(resumeClean);
  const hasMetrics = /(\b\d+%|\b\d+\+|\$\d+|\b\d+\s*(ms|users|projects|apis|endpoints|tests|hours|days))/i.test(resumeClean);
  const actionVerbsFound = ACTION_VERBS.filter((verb) => containsTerm(resumeClean, verb));
  const wordCount = resumeClean.split(/\s+/).filter(Boolean).length;
  const goodLength = wordCount >= 120 && wordCount <= 950;

  // 4. Weighted Scoring (0–100)
  const skillCoverage =
    requiredSkills.length > 0
      ? matchedSkills.length / requiredSkills.length
      : matchedKeywords.length / Math.max(1, domainKeywords.length);

  const totalTerms = requiredSkills.length + domainKeywords.length;
  const matchedTotal = matchedSkills.length + matchedKeywords.length;
  const overallKeywordScore = totalTerms > 0 ? matchedTotal / totalTerms : 0.5;

  const hygieneChecks = [
    {
      label: 'Email address detected',
      passed: hasEmail,
      tip: 'Include a professional email address in your resume header.',
    },
    {
      label: 'Phone number detected',
      passed: hasPhone,
      tip: 'Add a reachable phone number so recruiters can schedule calls.',
    },
    {
      label: 'GitHub / LinkedIn / Portfolio link',
      passed: hasProfileLink,
      tip: 'Add links to your GitHub profile, LinkedIn, or deployed projects.',
    },
    {
      label: 'Quantified impact & metrics',
      passed: hasMetrics,
      tip: 'Add numbers (e.g., "built 6 REST APIs", "reduced load time by 35%", "9/9 passing tests").',
    },
    {
      label: `Strong action verbs (${actionVerbsFound.length} found)`,
      passed: actionVerbsFound.length >= 4,
      tip: 'Start bullets with verbs like Built, Implemented, Optimized, Deployed, or Tested.',
    },
    {
      label: `Resume length (${wordCount} words)`,
      passed: goodLength,
      tip:
        wordCount < 120
          ? 'Your resume text looks short — include project details, tech stack, and achievements.'
          : 'Keep your resume focused (1 page for interns/freshers, ~250–750 words).',
    },
  ];

  const hygieneScore = hygieneChecks.filter((c) => c.passed).length / hygieneChecks.length;

  const weightedScore = Math.round(
    overallKeywordScore * 50 + skillCoverage * 35 + hygieneScore * 15
  );
  const score = Math.max(0, Math.min(100, weightedScore));

  // Grade & verdict
  let verdict = 'Needs Tailoring';
  let verdictColor = '#DC2626';
  let verdictBg = '#FEF2F2';
  if (score >= 80) {
    verdict = 'Strong Match';
    verdictColor = '#059669';
    verdictBg = '#ECFDF5';
  } else if (score >= 60) {
    verdict = 'Good Match';
    verdictColor = '#D97706';
    verdictBg = '#FFFBEB';
  }

  // Actionable suggestions
  const suggestions = [];
  if (missingSkills.length > 0) {
    suggestions.push(
      `Consider highlighting these job-required skills (only if you genuinely have experience with them): ${missingSkills.slice(0, 6).join(', ')}.`
    );
  }
  if (missingKeywords.length > 0) {
    suggestions.push(
      `Review these recurring terms from the job description: ${missingKeywords.slice(0, 5).join(', ')}.`
    );
  }
  hygieneChecks
    .filter((check) => !check.passed)
    .forEach((check) => suggestions.push(check.tip));

  if (suggestions.length === 0) {
    suggestions.push('Excellent alignment! Double-check formatting, spelling, and project links before applying.');
  }

  return {
    score,
    verdict,
    verdictColor,
    verdictBg,
    breakdown: {
      skillScore: Math.round(skillCoverage * 100),
      keywordScore: Math.round(overallKeywordScore * 100),
      hygieneScore: Math.round(hygieneScore * 100),
    },
    requiredSkillCount: requiredSkills.length,
    matchedSkills,
    missingSkills,
    matchedKeywords,
    missingKeywords,
    hygieneChecks,
    suggestions,
    wordCount,
    actionVerbsFound,
  };
};

export const SAMPLE_JD = `We are looking for a Software Developer Intern skilled in the MERN Stack (MongoDB, Express.js, React.js, Node.js).
Responsibilities:
- Build responsive, accessible web interfaces using React, HTML5, CSS3, and JavaScript (ES6+).
- Design and maintain RESTful APIs using Node.js, Express.js, and Mongoose with proper validation and error handling.
- Write automated unit testing scripts and participate in Git / GitHub code reviews.
- Collaborate with product teams in an Agile environment to optimize performance and debugging.
Preferred: TypeScript, Postman, CI/CD, Docker, and strong Data Structures & Algorithms fundamentals.`;

export const SAMPLE_RESUME = `Rahul Sharma
rahul.sharma@example.com | +91 9876543210 | github.com/rahulsharma | linkedin.com/in/rahulsharma

SUMMARY
Computer Science student passionate about full-stack web development using JavaScript, React.js, Node.js, Express.js, and MongoDB.

PROJECTS
TrackHire — Job Application Tracker (MERN Stack)
- Built a responsive React.js, HTML5, and CSS3 dashboard with search, filtering, and pure SVG charts.
- Engineered RESTful APIs using Node.js, Express.js, and Mongoose with centralized error handling and validation.
- Wrote 9 automated API tests using Node test runner, improving API reliability by 100% on core CRUD paths.
- Integrated Git and GitHub version control and documented all endpoints using Postman.

SKILLS
Languages: JavaScript (ES6+), Java, SQL, HTML5, CSS3
Frameworks: React.js, Node.js, Express.js, Mongoose, React Router, Axios
Databases & Tools: MongoDB, Git, GitHub, Postman, VS Code
Core: Data Structures, Algorithms, REST API, Debugging, Responsive Design`;
