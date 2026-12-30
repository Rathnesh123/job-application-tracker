const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Application = require('../models/Application');
const Assignment = require('../models/Assignment');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const sampleApplications = [
  {
    companyName: 'Google',
    jobRole: 'Software Engineering Intern',
    jobType: 'Internship',
    location: 'Bengaluru, India',
    applicationDate: new Date('2026-12-05'),
    status: 'Interview Scheduled',
    jobDescription:
      'Work with a product engineering team on scalable web services, distributed systems, and developer tooling.',
    applicationLink: 'https://careers.google.com',
    notes: 'Technical round 1 completed. System design & DSA round scheduled next week.',
  },
  {
    companyName: 'Microsoft',
    jobRole: 'Frontend Developer Intern',
    jobType: 'Internship',
    location: 'Hyderabad, India',
    applicationDate: new Date('2026-12-01'),
    status: 'Shortlisted',
    jobDescription:
      'Build accessible React interfaces and collaborate closely with UX designers and backend engineers.',
    applicationLink: 'https://careers.microsoft.com',
    notes: 'Online assessment cleared with 2/2 problems solved.',
  },
  {
    companyName: 'Atlassian',
    jobRole: 'Associate Software Engineer',
    jobType: 'Full-time',
    location: 'Remote (India)',
    applicationDate: new Date('2026-11-22'),
    status: 'Applied',
    jobDescription:
      'Develop collaborative cloud software across React frontend services and Node.js APIs.',
    applicationLink: 'https://www.atlassian.com/company/careers',
    notes: 'Applied with referral from college alumni.',
  },
  {
    companyName: 'Razorpay',
    jobRole: 'Backend Developer Intern',
    jobType: 'Internship',
    location: 'Bengaluru, India',
    applicationDate: new Date('2026-11-18'),
    status: 'Selected',
    jobDescription:
      'Design RESTful APIs, optimize database queries, and support payment integration workflows.',
    applicationLink: 'https://razorpay.com/jobs/',
    notes: 'Received offer email! Reviewing onboarding documents.',
  },
  {
    companyName: 'Infosys',
    jobRole: 'Systems Engineer',
    jobType: 'Full-time',
    location: 'Pune, India',
    applicationDate: new Date('2026-10-28'),
    status: 'Applied',
    jobDescription:
      'Full-stack web application development and maintenance for enterprise clients.',
    applicationLink: 'https://www.infosys.com/careers/',
    notes: 'Submitted application via campus placement portal.',
  },
  {
    companyName: 'Amazon',
    jobRole: 'SDE Intern',
    jobType: 'Internship',
    location: 'Bengaluru, India',
    applicationDate: new Date('2026-10-15'),
    status: 'Rejected',
    jobDescription:
      'Build reliable cloud-scale features and participate in code reviews and design discussions.',
    applicationLink: 'https://www.amazon.jobs',
    notes: 'Practice graph algorithms and dynamic programming before reapplying.',
  },
  {
    companyName: 'Zomato',
    jobRole: 'MERN Stack Developer',
    jobType: 'Full-time',
    location: 'Gurugram, India',
    applicationDate: new Date('2026-12-12'),
    status: 'Shortlisted',
    jobDescription:
      'Build internal operations dashboards using React, Express, Node.js, and MongoDB.',
    applicationLink: 'https://www.zomato.com/careers',
    notes: 'Recruiter call completed; awaiting take-home assignment feedback.',
  },
  {
    companyName: 'Freshworks',
    jobRole: 'Junior Full-Stack Engineer',
    jobType: 'Full-time',
    location: 'Chennai, India',
    applicationDate: new Date('2026-12-20'),
    status: 'Applied',
    jobDescription:
      'Contribute to SaaS customer engagement modules across API, database, and UI layers.',
    applicationLink: 'https://www.freshworks.com/company/careers/',
    notes: 'Tailored resume to highlight REST API and React Router projects.',
  },
];

const sampleAssignments = [
  {
    title: 'DSA Round — Arrays, Trees & Graphs Practice',
    companyName: 'Google',
    category: 'Online Assessment',
    priority: 'High',
    status: 'In Progress',
    dueDate: new Date('2027-01-03'),
    submissionLink: 'https://leetcode.com/problemset/',
    instructions:
      'Solve 10 medium problems covering BFS/DFS, sliding window, binary search on answer, and dynamic programming.',
    notes: 'Focus on explaining time and space complexity clearly.',
  },
  {
    title: 'Build Responsive Dashboard Take-Home Task',
    companyName: 'Zomato',
    category: 'Coding Assignment',
    priority: 'High',
    status: 'Pending',
    dueDate: new Date('2027-01-05'),
    submissionLink: 'https://github.com/',
    instructions:
      'Create a React + Node.js dashboard consuming a REST API with search, filtering, form validation, and error handling.',
    notes: 'Include a clean README with screenshots and setup commands.',
  },
  {
    title: 'Tailor Resume for Frontend Intern Role (Target ATS 80+)',
    companyName: 'Microsoft',
    category: 'Resume Prep',
    priority: 'Medium',
    status: 'Pending',
    dueDate: new Date('2027-01-02'),
    submissionLink: '',
    instructions:
      'Run the job description through the ATS Score Analyzer and add missing relevant keywords and quantified project metrics.',
    notes: 'Highlight React accessibility, responsive CSS, and Git workflows.',
  },
  {
    title: 'System Design Basics — URL Shortener Notes',
    companyName: 'Amazon',
    category: 'System Design',
    priority: 'Medium',
    status: 'Submitted',
    dueDate: new Date('2026-12-26'),
    submissionLink: '',
    instructions:
      'Document API endpoints, database schema, caching strategy, and rate limiting for a scalable URL shortener.',
    notes: 'Reviewed hashing vs auto-increment ID trade-offs.',
  },
  {
    title: 'REST API & MongoDB Schema Viva Preparation',
    companyName: 'Razorpay',
    category: 'Interview Prep',
    priority: 'Low',
    status: 'Reviewed',
    dueDate: new Date('2026-12-22'),
    submissionLink: '',
    instructions:
      'Prepare crisp answers on HTTP status codes, Mongoose middleware, ObjectId validation, CORS, and React Router.',
    notes: 'Completed mock walkthrough cleanly.',
  },
  {
    title: 'Complete Campus Placement Aptitude Mock Test',
    companyName: 'Infosys',
    category: 'Online Assessment',
    priority: 'Medium',
    status: 'Pending',
    dueDate: new Date('2027-01-08'),
    submissionLink: '',
    instructions:
      'Take one timed 60-minute quantitative, logical reasoning, and SQL fundamentals practice test.',
    notes: 'Review weak topics in SQL JOINs and GROUP BY.',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    const existingCount = await Application.countDocuments();

    if (existingCount > 0 && !process.argv.includes('--reset')) {
      const existingAssignments = await Assignment.countDocuments();
      if (existingAssignments === 0) {
        const apps = await Application.find();
        const byCompany = Object.fromEntries(apps.map((a) => [a.companyName, a._id]));
        const linked = sampleAssignments.map((item) => ({
          ...item,
          applicationId: byCompany[item.companyName] || null,
        }));
        await Assignment.insertMany(linked);
        console.log(`Inserted ${linked.length} sample assignments (kept your existing applications).`);
      } else {
        console.log(
          `Database already has ${existingCount} applications and ${existingAssignments} assignments. Run "npm run seed -- --reset" to replace them with sample data.`
        );
      }
      return;
    }

    if (process.argv.includes('--reset')) {
      await Application.deleteMany({});
      await Assignment.deleteMany({});
      console.log('Cleared existing applications and assignments.');
    }

    const insertedApps = await Application.insertMany(sampleApplications);
    const byCompany = Object.fromEntries(insertedApps.map((a) => [a.companyName, a._id]));
    const linkedAssignments = sampleAssignments.map((item) => ({
      ...item,
      applicationId: byCompany[item.companyName] || null,
    }));
    const insertedAssignments = await Assignment.insertMany(linkedAssignments);

    console.log(
      `Successfully inserted ${insertedApps.length} sample applications and ${insertedAssignments.length} sample assignments.`
    );
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
