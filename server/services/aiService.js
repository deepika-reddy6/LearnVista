const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * LearnVista AI Service Abstraction Layer
 * All external AI API communication (Gemini / OpenAI / Mock AI) is encapsulated here.
 * No AI API calls should be made directly inside route files or React components.
 */

// Helper: Check if real AI provider is configured
const isMockMode = () => {
  return process.env.MOCK_AI === 'true' || !process.env.GEMINI_API_KEY;
};

/**
 * Helper to get realistic, domain-specific academic topics and study plan notes for a subject based on day index.
 */
const getCurriculumForSubject = (subjectName = '', dayIndex = 0) => {
  const name = subjectName.toLowerCase().trim();

  // 1. Data Structures & Algorithms / CS Core
  if (name.includes('data structure') || name.includes('algorithm') || name.includes('dsa') || name.includes('program') || name.includes('coding') || name.includes('software') || name === 'cs' || name.startsWith('cs ') || name.endsWith(' cs')) {
    const syllabus = [
      { topic: `${subjectName}: Arrays, Memory Representation & Time Complexity (Big-O)`, notes: 'Concepts: Dynamic arrays, contiguous memory, amortized time complexity. Action: Solve 4 array rotation & sliding window problems.' },
      { topic: `${subjectName}: Linked Lists (Singly & Doubly) & Pointer Traversal`, notes: 'Concepts: Node pointers, memory allocation, list reversal. Action: Implement cycle detection (Floyd\'s algorithm) & merge sorted lists.' },
      { topic: `${subjectName}: Stacks, Queues, Deques & Expression Parsing`, notes: 'Concepts: LIFO/FIFO principles, call stack execution. Action: Solve balanced parentheses & queue using stacks.' },
      { topic: `${subjectName}: Binary Trees, BST Operations & Traversals`, notes: 'Concepts: Binary search tree properties, recursive traversals (inorder/preorder/postorder). Action: Practice 3 tree traversal & height balancing problems.' },
      { topic: `${subjectName}: Heaps, Priority Queues & Heap Sort Algorithm`, notes: 'Concepts: Min/Max heap properties, array representation, heapify operation. Action: Implement top-K elements problem.' },
      { topic: `${subjectName}: Graph Representations & Traversal (BFS & DFS)`, notes: 'Concepts: Adjacency list/matrix, cycle detection, connected components. Action: Solve island count & topological sorting.' },
      { topic: `${subjectName}: Shortest Path Algorithms (Dijkstra\'s & Bellman-Ford)`, notes: 'Concepts: Edge relaxation, weighted graphs, negative cycles. Action: Implement Dijkstra using priority queue.' },
      { topic: `${subjectName}: Dynamic Programming: Memoization vs Tabulation`, notes: 'Concepts: Optimal substructure, overlapping subproblems. Action: Solve 0/1 Knapsack & Longest Common Subsequence.' },
      { topic: `${subjectName}: Hash Tables & Trie Data Structures`, notes: 'Concepts: Hash functions, collision resolution, prefix tree lookup. Action: Implement Trie insertion & autocomplete search.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 2. Web Development / Full Stack / React / Node.js
  if (name.includes('web') || name.includes('javascript') || name.includes('react') || name.includes('node') || name.includes('frontend') || name.includes('backend') || name.includes('full stack') || name.includes('html') || name.includes('css')) {
    const syllabus = [
      { topic: `${subjectName}: HTML5 Semantic Architecture & Responsive CSS Layouts`, notes: 'Concepts: Semantic tags, Flexbox, CSS Grid, mobile-first design. Action: Build responsive landing layout with flexbox and grid.' },
      { topic: `${subjectName}: Modern JavaScript (ES6+), Event Loop & Async Programming`, notes: 'Concepts: Closures, promises, async/await, call stack & event loop. Action: Implement custom fetch wrapper with error handling.' },
      { topic: `${subjectName}: React Component Architecture, State & Hooks`, notes: 'Concepts: JSX, useState, useEffect, custom hooks, virtual DOM. Action: Build stateful interactive component with custom hooks.' },
      { topic: `${subjectName}: State Management & React Router Navigation`, notes: 'Concepts: Context API, Redux/Zustand, route protection & dynamic routing. Action: Implement JWT route guards & global context.' },
      { topic: `${subjectName}: Node.js, Express RESTful API Design & Middleware`, notes: 'Concepts: HTTP methods, custom middleware, express routing, error handling. Action: Create modular CRUD API endpoints.' },
      { topic: `${subjectName}: Database Integration (MongoDB/SQL) & Schema Modeling`, notes: 'Concepts: Mongoose schemas, ORM/ODM, relationships & population. Action: Write database models and indexing strategies.' },
      { topic: `${subjectName}: Web Security: JWT Authentication, CORS & Sanitization`, notes: 'Concepts: Password hashing (bcrypt), JWT tokens, CORS policy, XSS protection. Action: Secure API authentication flow.' },
      { topic: `${subjectName}: Performance Optimization & Full-Stack Deployment`, notes: 'Concepts: Code splitting, lazy loading, bundlers (Vite/Webpack), CI/CD. Action: Deploy frontend & backend services to cloud production.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 3. Databases / DBMS / SQL
  if (name.includes('database') || name.includes('dbms') || name.includes('sql') || name.includes('mongo')) {
    const syllabus = [
      { topic: `${subjectName}: Relational Data Model & Advanced SQL Queries`, notes: 'Concepts: SELECT, JOINs (INNER, LEFT, RIGHT), GROUP BY, HAVING, subqueries. Action: Write complex 3-table analytical SQL queries.' },
      { topic: `${subjectName}: Entity-Relationship (ER) Diagrams & Database Normalization`, notes: 'Concepts: ER modeling, 1NF, 2NF, 3NF, BCNF normalization. Action: Convert unnormalized schema into 3NF relational model.' },
      { topic: `${subjectName}: Database Indexing, B-Trees & Query Optimization`, notes: 'Concepts: Clustered vs non-clustered indexes, execution plans, index scan vs seek. Action: Optimize slow queries using query planner.' },
      { topic: `${subjectName}: Transactions, ACID Properties & Concurrency Control`, notes: 'Concepts: Atomicity, Consistency, Isolation, Durability, locking, deadlocks. Action: Simulate concurrent transaction isolation levels.' },
      { topic: `${subjectName}: NoSQL Architecture & Document Databases (MongoDB)`, notes: 'Concepts: Document stores, JSON/BSON, embedding vs referencing, aggregation pipelines. Action: Build multi-stage MongoDB aggregation pipeline.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 4. Operating Systems & Computer Networks
  if (name.includes('operating system') || name.includes('os') || name.includes('network') || name.includes('security') || name.includes('cyber')) {
    const syllabus = [
      { topic: `${subjectName}: Process Management, Threads & CPU Scheduling`, notes: 'Concepts: Process states, PCB, FCFS, SJF, Round Robin scheduling algorithms. Action: Calculate average waiting time for scheduling algorithms.' },
      { topic: `${subjectName}: Concurrency, Process Synchronization & Deadlocks`, notes: 'Concepts: Mutex, Semaphores, Critical Section problem, Banker\'s algorithm. Action: Solve Producer-Consumer problem using semaphores.' },
      { topic: `${subjectName}: Memory Management, Paging & Virtual Memory`, notes: 'Concepts: Contiguous allocation, paging, segmentation, Page replacement (FIFO, LRU). Action: Solve page fault calculations for LRU.' },
      { topic: `${subjectName}: OSI & TCP/IP Model Layers & Protocol Suite`, notes: 'Concepts: Physical to Application layers, TCP vs UDP, packet encapsulation. Action: Trace packet flow across network layers.' },
      { topic: `${subjectName}: IP Addressing, Subnetting & Routing Algorithms`, notes: 'Concepts: IPv4/IPv6, CIDR notation, subnet masks, OSPF, BGP routing. Action: Solve 4 subnetting and host range allocation problems.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 5. Machine Learning / AI / Data Science
  if (name.includes('machine learning') || name.includes('ai') || name.includes('artificial intelligence') || name.includes('data science') || name.includes('python')) {
    const syllabus = [
      { topic: `${subjectName}: Exploratory Data Analysis & Data Preprocessing`, notes: 'Concepts: Pandas, NumPy, missing data handling, feature scaling, encoding. Action: Clean and scale dataset for model training.' },
      { topic: `${subjectName}: Supervised Learning: Regression Models (Linear & Polynomial)`, notes: 'Concepts: Cost function, gradient descent, R-squared, L1/L2 regularization (Lasso/Ridge). Action: Train linear regression model & evaluate metrics.' },
      { topic: `${subjectName}: Classification Algorithms: Logistic Regression, Decision Trees & Random Forests`, notes: 'Concepts: Decision boundaries, entropy, Gini impurity, ensemble learning. Action: Train random forest classifier and plot confusion matrix.' },
      { topic: `${subjectName}: Unsupervised Learning: Clustering (K-Means) & Dimensionality Reduction (PCA)`, notes: 'Concepts: Elbow method, centroid calculation, variance ratio, principal components. Action: Perform PCA reduction and K-means clustering.' },
      { topic: `${subjectName}: Deep Learning Foundations: Neural Networks & Backpropagation`, notes: 'Concepts: Perceptrons, activation functions (ReLU, Sigmoid), loss functions, backprop. Action: Build simple neural network with PyTorch/TensorFlow.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 6. Economics / Finance / Business / Accounting
  if (name.includes('econ') || name.includes('finance') || name.includes('accounting') || name.includes('business') || name.includes('market') || name.includes('commerce')) {
    const syllabus = [
      { topic: `${subjectName}: Supply, Demand & Market Equilibrium Dynamics`, notes: 'Concepts: Law of supply and demand, price elasticity, consumer/producer surplus. Action: Solve equilibrium price and quantity equations.' },
      { topic: `${subjectName}: Production Theory, Cost Curves & Market Structures`, notes: 'Concepts: Marginal cost, fixed/variable costs, Perfect Competition, Monopoly, Oligopoly. Action: Calculate profit-maximizing output level MR = MC.' },
      { topic: `${subjectName}: Macroeconomic Indicators: GDP, Inflation & Fiscal Policy`, notes: 'Concepts: Real vs Nominal GDP, CPI inflation index, monetary policy, central banking. Action: Analyze fiscal policy impacts on aggregate demand.' },
      { topic: `${subjectName}: Financial Accounting: Balance Sheets & Income Statements`, notes: 'Concepts: Accounting equation (Assets = Liabilities + Equity), double-entry bookkeeping. Action: Prepare trial balance and financial statements.' },
      { topic: `${subjectName}: Financial Valuation: Time Value of Money & NPV Analysis`, notes: 'Concepts: Present value, future value, compounding, Net Present Value (NPV), IRR. Action: Evaluate capital investment project using NPV.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 7. History / Political Science / Law
  if (name.includes('history') || name.includes('political') || name.includes('law') || name.includes('civic') || name.includes('geography')) {
    const syllabus = [
      { topic: `${subjectName}: Historical Epochs, Causes & Structural Transformation`, notes: 'Concepts: Primary source analysis, historical causality, social and economic drivers. Action: Summarize key catalysts of major historical events.' },
      { topic: `${subjectName}: Political Systems, Governance & Constitutional Frameworks`, notes: 'Concepts: Separation of powers, democratic institutions, civil rights, federalism. Action: Compare constitutional models and governance structures.' },
      { topic: `${subjectName}: Legal Principles, Precedents & Case Analysis`, notes: 'Concepts: Statutory interpretation, case precedents, judicial review, legal argumentation. Action: Analyze landmark case decision and legal rationale.' },
      { topic: `${subjectName}: International Relations, Diplomacy & Foreign Policy`, notes: 'Concepts: Realism, liberalism, international treaties, global conflict resolution. Action: Write analytical summary on diplomatic policy.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 8. Psychology / Sociology / Philosophy / Humanities
  if (name.includes('psych') || name.includes('socio') || name.includes('philo') || name.includes('humanities')) {
    const syllabus = [
      { topic: `${subjectName}: Core Theoretical Paradigms & Behavioral Principles`, notes: 'Concepts: Classical/operant conditioning, cognitive frameworks, research ethics. Action: Evaluate empirical research study methodology.' },
      { topic: `${subjectName}: Cognitive Processes, Perception & Memory Systems`, notes: 'Concepts: Sensory memory, working memory, long-term encoding, cognitive bias. Action: Summarize memory retrieval models.' },
      { topic: `${subjectName}: Social Structure, Group Dynamics & Cultural Analysis`, notes: 'Concepts: Socialization, institutional norms, conformity, social identity theory. Action: Analyze case study on group behavior.' },
      { topic: `${subjectName}: Ethical Theories, Logic & Philosophical Arguments`, notes: 'Concepts: Utilitarianism, Deontology, virtue ethics, logical fallacies. Action: Construct structured ethical argument.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 9. Literature / English / Communication / Writing
  if (name.includes('lit') || name.includes('english') || name.includes('writing') || name.includes('communicat') || name.includes('poem')) {
    const syllabus = [
      { topic: `${subjectName}: Narrative Structure, Literary Devices & Rhetorical Tropes`, notes: 'Concepts: Metaphor, imagery, allegory, tone, narrative perspective. Action: Annotate textual passage and identify 5 rhetorical devices.' },
      { topic: `${subjectName}: Character Arc Analysis & Thematic Synthesis`, notes: 'Concepts: Protagonist evolution, central themes, subtext, historical context. Action: Write 3-paragraph character synthesis.' },
      { topic: `${subjectName}: Critical Essay Composition & Argumentation`, notes: 'Concepts: Thesis statements, evidence integration, analytical transitions. Action: Draft outline for critical essay.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 10. Mathematics / Calculus / Algebra / Statistics
  if (name.includes('math') || name.includes('calculus') || name.includes('algebra') || name.includes('stat') || name.includes('geometry')) {
    const syllabus = [
      { topic: `${subjectName}: Functions, Limits, Continuity & Fundamental Theorems`, notes: 'Concepts: Limit laws, continuity definitions, Intermediate Value Theorem. Action: Solve 5 limit calculations and piecewise continuity proofs.' },
      { topic: `${subjectName}: Differential Calculus: Product Rule, Quotient Rule & Chain Rule`, notes: 'Concepts: Derivatives of algebraic, exponential, and trig functions. Action: Practice 6 complex chain rule derivatives.' },
      { topic: `${subjectName}: Applications of Derivatives: Curve Sketching & Maxima/Minima`, notes: 'Concepts: Critical points, inflection points, concavity, Mean Value Theorem. Action: Solve 3 optimization word problems.' },
      { topic: `${subjectName}: Integral Calculus: Definite Integrals & Fundamental Theorem`, notes: 'Concepts: Riemann sums, anti-derivatives, area under curves. Action: Evaluate 5 definite integrals using substitution (u-sub).' },
      { topic: `${subjectName}: Linear Systems, Matrix Operations & Gaussian Elimination`, notes: 'Concepts: Matrix multiplication, row echelon form, determinants, matrix inverse. Action: Solve 3x3 linear system using augmented matrix.' },
      { topic: `${subjectName}: Descriptive Statistics, Probability Distributions & Hypothesis Testing`, notes: 'Concepts: Mean/variance, Normal distribution, Z-score, p-values, t-tests. Action: Perform 2-sample hypothesis test.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 11. Physics / Mechanics / Electromagnetism
  if (name.includes('physic') || name.includes('mechanic') || name.includes('electric') || name.includes('magnet')) {
    const syllabus = [
      { topic: `${subjectName}: Kinematics in 1D & 2D: Motion & Projectiles`, notes: 'Concepts: Trajectory equations, velocity vectors. Action: Solve 4 projectile motion problems.' },
      { topic: `${subjectName}: Newton\'s Laws of Motion & Free-Body Diagrams`, notes: 'Concepts: Force vectors, friction, inclined planes. Action: Draw FBDs for multi-block systems.' },
      { topic: `${subjectName}: Work, Kinetic Energy & Conservation of Energy`, notes: 'Concepts: Work-energy theorem, potential energy. Action: Solve energy conservation problems.' },
      { topic: `${subjectName}: Electric Fields, Gauss\'s Law & DC Circuits`, notes: 'Concepts: Charge distribution, Coulomb\'s law, Kirchhoff\'s laws. Action: Analyze multi-loop circuit.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 12. Chemistry / Biology / Medical Sciences
  if (name.includes('chem') || name.includes('bio') || name.includes('health') || name.includes('med') || name.includes('science')) {
    const syllabus = [
      { topic: `${subjectName}: Cell Structure, Organelles & Molecular Bonding`, notes: 'Concepts: Molecular geometry, cell membrane transport, orbital hybridization. Action: Draw structural diagrams & Lewis models.' },
      { topic: `${subjectName}: Biochemical Pathways & Chemical Thermodynamics`, notes: 'Concepts: Glycolysis, Krebs cycle, Enthalpy, Entropy, Gibbs Free Energy. Action: Trace metabolic energy yield.' },
      { topic: `${subjectName}: Genetics, DNA Replication & Protein Synthesis`, notes: 'Concepts: Transcription, translation, Mendelian inheritance, Punnett squares. Action: Solve genetic pedigree problems.' },
      { topic: `${subjectName}: Reaction Kinetics, Acid-Base Buffers & pH`, notes: 'Concepts: Rate laws, Henderson-Hasselbalch equation, titrations. Action: Calculate buffer solution pH.' }
    ];
    return syllabus[dayIndex % syllabus.length];
  }

  // 13. DYNAMIC SUBJECT-SPECIFIC FALLBACK FOR ANY OTHER CUSTOM SUBJECT NAME
  const customSyllabus = [
    {
      topic: `${subjectName}: Core Foundations, Terminology & Primary Principles`,
      notes: `Concepts: Key definitions, foundational principles, and core vocabulary of ${subjectName}. Action: Read Chapter 1-2 & summarize top 5 foundational concepts.`
    },
    {
      topic: `${subjectName}: Essential Frameworks, Structural Models & Analysis`,
      notes: `Concepts: Primary frameworks, analytical models, and structural paradigms in ${subjectName}. Action: Compare 2 major analytical frameworks.`
    },
    {
      topic: `${subjectName}: Practical Problem-Solving, Methods & Tools`,
      notes: `Concepts: Key methodologies, investigation tools, and practical problem-solving techniques in ${subjectName}. Action: Complete 4 practice exercises.`
    },
    {
      topic: `${subjectName}: Real-World Case Studies & Applied Problem Solving`,
      notes: `Concepts: Empirical applications, scenario analysis, and real-world case studies in ${subjectName}. Action: Analyze a detailed subject case study.`
    },
    {
      topic: `${subjectName}: Advanced Concepts & Contemporary Subject Developments`,
      notes: `Concepts: Advanced topics, specialized applications, and modern developments in ${subjectName}. Action: Review advanced topic paper & write summary.`
    },
    {
      topic: `${subjectName}: Comprehensive Subject Revision, Active Recall & Exam Prep`,
      notes: `Concepts: Full module active recall, concept flashcards, and exam preparation for ${subjectName}. Action: Complete timed mock exam paper.`
    }
  ];

  return customSyllabus[dayIndex % customSyllabus.length];
};

/**
 * 1. AI Study Schedule Generation
 * @param {Object} data - Contains subjects array, startDate, days to plan
 * @returns {Promise<Object>} Structured schedule JSON
 */
const generateStudySchedule = async (data) => {
  const { subjects, startDate = new Date().toISOString().split('T')[0], days = 7 } = data;
  const numDays = Number(days) || 7;

  if (isMockMode()) {
    console.log(`[AI Service] Generating Mock Study Schedule for ${numDays} days with subject-specific syllabus (MOCK_AI=true)`);

    const schedule = [];
    const baseDate = new Date(startDate);
    const subjectSessionCount = {};

    for (let dayOffset = 0; dayOffset < numDays; dayOffset++) {
      const scheduleDate = new Date(baseDate);
      scheduleDate.setDate(scheduleDate.getDate() + dayOffset);
      const dateStr = scheduleDate.toISOString().split('T')[0];

      // Primary subject for morning session
      const primarySubject = subjects[dayOffset % subjects.length];
      const pId = primarySubject._id || primarySubject.id || primarySubject.subjectName;
      subjectSessionCount[pId] = (subjectSessionCount[pId] || 0);
      const curr1 = getCurriculumForSubject(primarySubject.subjectName, subjectSessionCount[pId]);
      subjectSessionCount[pId]++;
      
      schedule.push({
        subjectId: primarySubject._id || primarySubject.id,
        scheduledDate: dateStr,
        startTime: '09:00 AM',
        endTime: '11:00 AM',
        topic: curr1.topic,
        durationMinutes: 120,
        generatedBy: 'AI',
        notes: `Day ${dayOffset + 1} Morning Session • ${curr1.notes}`,
      });

      // Secondary subject for afternoon session
      const secondarySubject = subjects[(dayOffset + 1) % subjects.length];
      const sId = secondarySubject._id || secondarySubject.id || secondarySubject.subjectName;
      subjectSessionCount[sId] = (subjectSessionCount[sId] || 0);
      const curr2 = getCurriculumForSubject(secondarySubject.subjectName, subjectSessionCount[sId]);
      subjectSessionCount[sId]++;

      schedule.push({
        subjectId: secondarySubject._id || secondarySubject.id,
        scheduledDate: dateStr,
        startTime: '02:30 PM',
        endTime: '04:30 PM',
        topic: curr2.topic,
        durationMinutes: 120,
        generatedBy: 'AI',
        notes: `Day ${dayOffset + 1} Afternoon Session • ${curr2.notes}`,
      });

      // Optional evening active recall session every other day
      if (dayOffset % 2 === 0 && subjects.length > 1) {
        const tertiarySubject = subjects[(dayOffset + 2) % subjects.length];
        const tId = tertiarySubject._id || tertiarySubject.id || tertiarySubject.subjectName;
        const curr3 = getCurriculumForSubject(tertiarySubject.subjectName, subjectSessionCount[tId] || 0);

        schedule.push({
          subjectId: tertiarySubject._id || tertiarySubject.id,
          scheduledDate: dateStr,
          startTime: '06:30 PM',
          endTime: '07:30 PM',
          topic: `${tertiarySubject.subjectName}: Active Recall & Self-Testing Drill`,
          durationMinutes: 60,
          generatedBy: 'AI',
          notes: `Day ${dayOffset + 1} Evening Session • Active Recall: Test key formulas & practice concepts from ${curr3.topic.split(':')[1] || 'recent chapters'}.`,
        });
      }
    }

    return {
      success: true,
      isMock: true,
      schedule,
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
You are an expert academic tutor and AI study scheduler.
Generate a realistic, subject-curriculum aligned day-by-day study schedule for a student covering Day 1 through Day ${numDays} starting from ${startDate}.

Subjects to Schedule:
${JSON.stringify(subjects.map(s => ({ subjectId: s._id, subjectName: s.subjectName, priorityLevel: s.priorityLevel })), null, 2)}

Requirements:
1. Generate sessions for EVERY SINGLE DAY from Day 1 to Day ${numDays}.
2. For EACH subject provided in the array above, create highly detailed, subject-specific academic syllabus topics tailored PRECISELY to that specific subject (e.g. for "Web Development": HTML5 Semantic Elements, CSS Flexbox & Grid, JavaScript DOM & Async, React Hooks; for "Microeconomics": Supply & Demand Elasticity, Consumer Utility Theory, Market Structures; for "Data Structures": Arrays & Linked Lists, Binary Search Trees, Graph Traversals).
3. EVERY subject in the input list MUST receive an equal, balanced allocation of study sessions. DO NOT skip any subject.
4. DO NOT use generic placeholders like 'Foundational Principles', 'Topic 1', or 'Core Fundamentals'. Provide actual concept titles and detailed actionable study plan notes.
5. Schedule 2 to 3 study sessions per day with realistic time slots (e.g. 09:00 AM - 11:00 AM [120m], 02:30 PM - 04:30 PM [120m]).
6. Each session must specify: "subjectId" (MUST BE EXACT string ID matching the subject's subjectId from input), "scheduledDate" (YYYY-MM-DD format), "startTime", "endTime", "topic" (Formatted as "Subject Name: Specific Concept Title"), "durationMinutes" (number), and "notes" (Detailed actionable study guide with specific concepts to review and problems to solve).

CRITICAL: Return ONLY raw, valid JSON with NO markdown formatting, NO triple backticks, and NO conversational text.
Use this exact JSON structure:
{
  "schedule": [
    {
      "subjectId": "<EXACT_SUBJECT_ID>",
      "scheduledDate": "YYYY-MM-DD",
      "startTime": "09:00 AM",
      "endTime": "11:00 AM",
      "topic": "Subject Name: Specific Syllabus Topic Title",
      "durationMinutes": 120,
      "notes": "Actionable Study Guide: Specific concepts to review and practice problems to solve"
    }
  ]
}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedData = JSON.parse(cleanedText);

    return {
      success: true,
      isMock: false,
      schedule: parsedData.schedule || [],
    };
  } catch (error) {
    console.error('[AI Service Error - Schedule Generation]:', error.message);
    throw new Error(`AI Schedule Generation Failed: ${error.message}`);
  }
};

/**
 * Helper to dynamically generate mock quiz questions matching topic, subject, difficulty, and requested question count.
 */
const generateMockQuestions = (subjectName, topic, difficulty = 'medium', numberOfQuestions = 5) => {
  const targetTopic = topic || subjectName;
  const normalizedDifficulty = (difficulty || 'medium').toLowerCase();

  const poolByDifficulty = {
    easy: [
      {
        q: (t, s) => `What is the core definition of ${t} in ${s}?`,
        opts: (t) => [`A foundational element in ${t}`, `An obsolete legacy script`, `An unrelated database index`, `A network socket configuration`],
        correct: 0,
        exp: (t) => `At an introductory level, ${t} is defined by its core foundational role.`
      },
      {
        q: (t, s) => `Which of the following is a primary characteristic of ${t}?`,
        opts: (t) => [`Simple structure and clear logic`, `Unchecked memory usage`, `Incompatibility with modern compilers`, `Manual binary manipulation`],
        correct: 0,
        exp: (t) => `Basic principles of ${t} emphasize simple structure and high legibility.`
      },
      {
        q: (t, s) => `When beginning a study of ${t}, which step is recommended first?`,
        opts: (t) => [`Understanding key terms and basic concepts`, `Deleting environment configuration files`, `Bypassing standard validation steps`, `Overwriting system kernel settings`],
        correct: 0,
        exp: (t) => `Grasping basic definitions is essential before moving to complex exercises.`
      },
      {
        q: (t, s) => `What primary role does ${t} serve within ${s}?`,
        opts: (t) => [`Acts as a key building block`, `Provides purely decorative formatting`, `Replaces operating system schedulers`, `Manages physical power cables`],
        correct: 0,
        exp: (t, s) => `${t} provides essential structural support in ${s}.`
      },
      {
        q: (t, s) => `Which term best summarizes the basic objective of ${t}?`,
        opts: (t) => [`Clarity and basic efficiency`, `Unbounded memory allocation`, `Randomized system output`, `Unstructured data storage`],
        correct: 0,
        exp: (t) => `The fundamental goal of ${t} focuses on clarity and basic efficiency.`
      },
    ],
    medium: [
      {
        q: (t, s) => `How does ${t} improve standard performance in ${s}?`,
        opts: (t) => [`By reducing redundant computational overhead`, `By increasing total execution steps`, `By disabling memory caching`, `By ignoring system exceptions`],
        correct: 0,
        exp: (t) => `${t} optimizes performance by streamlining execution steps.`
      },
      {
        q: (t, s) => `Which software design pattern or mechanism is most frequently used with ${t}?`,
        opts: (t) => [`Modular composition and abstraction`, `Global static state mutation`, `Infinite retry loops without delay`, `Hardcoded memory offset pointers`],
        correct: 0,
        exp: (t) => `Modular abstraction allows maintainable and scalable implementations.`
      },
      {
        q: (t, s) => `In practical applications of ${t}, what key trade-off must be evaluated?`,
        opts: (t) => [`Time complexity versus spatial memory usage`, `Visual color theme vs screen brightness`, `Bandwidth speed vs monitor resolution`, `Keyboard layout vs cursor velocity`],
        correct: 0,
        exp: (t) => `Balancing runtime execution speed against memory consumption is a core trade-off.`
      },
      {
        q: (t, s) => `What is the expected behavior when applying standard rules of ${t}?`,
        opts: (t) => [`Predictable, deterministic execution results`, `Unhandled runtime exceptions`, `Randomized output values`, `Thread state corruption`],
        correct: 0,
        exp: (t) => `Standard implementations of ${t} yield reliable and deterministic results.`
      },
      {
        q: (t, s) => `Which error condition should be systematically checked when working with ${t}?`,
        opts: (t) => [`Boundary limits and null values`, `Display hardware refresh rate drops`, `Audio stream buffer underflow`, `Printer spooler queue timeouts`],
        correct: 0,
        exp: (t) => `Proper input validation guards against boundary limits and null references.`
      },
    ],
    hard: [
      {
        q: (t, s) => `Under high-concurrency environments, what critical issue specifically threatens ${t}?`,
        opts: (t) => [`Race conditions and thread synchronization lock contention`, `CSS selector cascade conflicts`, `Single-thread call stack overflow`, `Asset compression latency`],
        correct: 0,
        exp: (t) => `High-concurrency access to ${t} demands thread-safe synchronization to prevent race conditions.`
      },
      {
        q: (t, s) => `Which asymptotic time and space bound characterizes optimal execution of ${t}?`,
        opts: (t) => [`O(N log N) time complexity with O(1) auxiliary memory`, `O(N^3) cubic time complexity with exponential space`, `O(2^N) exponential time with unbounded allocation`, `O(N!) factorial execution bounds`],
        correct: 0,
        exp: (t) => `Advanced implementations of ${t} target logarithmic or linearithmic bounds.`
      },
      {
        q: (t, s) => `What advanced architectural strategy prevents memory leaks when scaling ${t}?`,
        opts: (t) => [`Object pooling and garbage collection reference management`, `Disabling garbage collection entirely`, `Allocating new global buffers per request`, `Suppressing promise rejections`],
        correct: 0,
        exp: (t) => `Object pooling and proper lifecycle reference tracking avoid memory leakage at scale.`
      },
      {
        q: (t, s) => `How should fault tolerance be architected in distributed instances of ${t}?`,
        opts: (t) => [`Utilizing idempotent operations and circuit breaker patterns`, `Triggering physical hardware reboots`, `Discarding failed API responses silently`, `Retrying failed calls endlessly without backoff`],
        correct: 0,
        exp: (t) => `Circuit breakers and idempotency preserve stability in distributed environments.`
      },
      {
        q: (t, s) => `What is the impact of cache line bouncing on high-performance ${t} routines?`,
        opts: (t) => [`Degraded cache coherency and latency spikes across CPU cores`, `Increased local disk storage footprint`, `Frequent garbage collection pauses`, `DNS resolution delays`],
        correct: 0,
        exp: (t) => `Cache line bouncing occurs when multiple CPU cores modify shared memory concurrently.`
      },
    ]
  };

  const pool = poolByDifficulty[normalizedDifficulty] || poolByDifficulty.medium;
  const questions = [];

  for (let i = 0; i < numberOfQuestions; i++) {
    const templateIndex = i % pool.length;
    const item = pool[templateIndex];
    const itemPart = i >= pool.length ? ` (Variation ${Math.floor(i / pool.length) + 1})` : '';

    const questionText = item.q(targetTopic, subjectName) + itemPart;
    const rawOpts = item.opts(targetTopic);

    // Rotate correct answer position so option (A, B, C, D) changes per question index
    const correctOptText = rawOpts[item.correct];
    const rotatedOpts = [...rawOpts];
    const targetIdx = (i * 3 + 1) % 4;
    rotatedOpts[item.correct] = rotatedOpts[targetIdx];
    rotatedOpts[targetIdx] = correctOptText;

    questions.push({
      question: questionText,
      options: rotatedOpts,
      correctAnswer: correctOptText,
      explanation: `[${normalizedDifficulty.toUpperCase()} LEVEL] ${item.exp(targetTopic, subjectName)}`,
    });
  }

  return questions;
};

/**
 * 2. AI Quiz Generator
 * @param {Object} data - subject, topic, difficulty, numberOfQuestions
 * @returns {Promise<Object>} Structured quiz questions JSON
 */
const generateQuiz = async (data) => {
  const { subjectName, topic, difficulty = 'medium', numberOfQuestions = 5 } = data;
  const count = Number(numberOfQuestions) || 5;

  if (isMockMode()) {
    console.log(`[AI Service] Generating Mock Quiz (MOCK_AI=true, difficulty=${difficulty}, count=${count})`);
    const mockQuestions = generateMockQuestions(subjectName, topic, difficulty, count);

    return {
      success: true,
      isMock: true,
      questions: mockQuestions,
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
Generate an academic multiple-choice quiz for the subject "${subjectName}", topic "${topic || subjectName}".
Difficulty: ${difficulty} (Ensure question complexity and answers strictly reflect ${difficulty} level)
Number of questions: ${count}

CRITICAL REQUIREMENTS:
1. Return ONLY raw, valid JSON with NO markdown formatting, NO triple backticks, and NO conversational text.
2. Generate EXACTLY ${count} questions.
3. "correctAnswer" MUST BE THE EXACT STRING matching one of the 4 strings in the "options" array.

Use this exact JSON structure:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctAnswer": "Option B text",
      "explanation": "Detailed explanation of why this answer is correct."
    }
  ]
}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedData = JSON.parse(cleanedText);

    let questions = parsedData.questions || [];
    if (questions.length < count) {
      console.warn(`[AI Service] Gemini returned ${questions.length} questions, expected ${count}. Filling remainder with fallback questions.`);
      const fillQuestions = generateMockQuestions(subjectName, topic, difficulty, count);
      questions = [...questions, ...fillQuestions.slice(questions.length)];
    }

    return {
      success: true,
      isMock: false,
      questions: questions.slice(0, count),
    };
  } catch (error) {
    console.error('[AI Service Error - Quiz Generation]:', error.message);
    console.log('[AI Service Fallback] Generating fallback mock questions due to AI API error');
    return {
      success: true,
      isMock: true,
      questions: generateMockQuestions(subjectName, topic, difficulty, count),
    };
  }
};

/**
 * Smart Academic Summarizer Synthesizer
 * Condenses, distills, and rewrites raw note content into concise, high-value study summaries.
 */
const generateSmartNoteSummary = (subjectName, title, originalContent) => {
  const text = (originalContent || '').trim();
  if (!text) {
    return {
      summary: `Overview of ${title} for ${subjectName}.`,
      importantPoints: [`Key principles of ${title}`],
      keyTerms: [title, subjectName],
      revisionPoints: [`Review core definitions for ${title}`],
    };
  }

  // Clean and normalize sentences
  const sentences = text
    .split(/(?<=[.!?])\s+|\r?\n+/)
    .map((s) => s.trim().replace(/^[-*\d.\)]+\s*/, ''))
    .filter((s) => s.length > 10);

  // Extract key terms / concepts first
  const words = text.match(/\b[A-Z][a-zA-Z0-9_\-\.\']*\b|\b[a-zA-Z]{4,}\b/g) || [];
  const wordFreq = {};
  const stopWords = new Set([
    'the', 'and', 'that', 'have', 'for', 'not', 'with', 'you', 'this', 'but', 'his', 'from', 'they', 'say', 'her', 'she', 'will', 'an', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'used', 'using', 'such', 'each', 'were', 'been', 'more', 'also', 'into', 'than'
  ]);

  words.forEach((w) => {
    const lower = w.toLowerCase();
    if (!stopWords.has(lower) && w.length > 3) {
      const weight = /^[A-Z]/.test(w) ? 2 : 1;
      wordFreq[w] = (wordFreq[w] || 0) + weight;
    }
  });

  const topTerms = Object.keys(wordFreq)
    .sort((a, b) => wordFreq[b] - wordFreq[a])
    .filter((t) => !/^\d+$/.test(t))
    .slice(0, 6);

  const keyTerms = topTerms.length > 0 ? topTerms : [title, subjectName, 'Core Concept'];

  // Construct a synthesized, non-verbatim Executive Summary
  const mainSubject = title || subjectName;
  const topTermString = keyTerms.slice(0, 3).join(', ');

  let leadConcept = '';
  if (sentences.length > 0) {
    const definitionSentence = sentences.find((s) => /is a|are|refers to|defined as|consists of|involves|functions|used for|allows|provides|enables/i.test(s));
    if (definitionSentence) {
      leadConcept = definitionSentence;
    } else {
      leadConcept = sentences[0];
    }
  }

  // Truncate/condense lead concept to ensure executive summary remains concise
  if (leadConcept.length > 130) {
    leadConcept = leadConcept.substring(0, 125) + '...';
  }

  const conciseSummary = leadConcept
    ? `Core Focus: ${leadConcept} Key study themes cover ${topTermString}.`
    : `Synthesized overview of ${mainSubject} covering key principles of ${topTermString}.`;

  // Distill Important Takeaways into concise bullet points
  const importantPoints = [];
  sentences.forEach((s) => {
    if (importantPoints.length < 5) {
      let condensedPoint = s;
      if (condensedPoint.length > 110) {
        condensedPoint = condensedPoint.substring(0, 105) + '...';
      }
      if (!importantPoints.includes(condensedPoint)) {
        importantPoints.push(condensedPoint);
      }
    }
  });

  if (importantPoints.length === 0) {
    importantPoints.push(`Primary overview of ${mainSubject} principles.`);
  }

  // Actionable Exam Revision Tips
  const revisionPoints = [
    `Memorize core definitions and properties for ${keyTerms[0] || mainSubject}.`,
    `Review key terms: ${keyTerms.slice(0, 4).join(', ')}.`,
    `Practice active recall on ${importantPoints[0] ? importantPoints[0].substring(0, 50) + '...' : mainSubject}.`,
    `Self-test problem solving and past exam applications for ${subjectName}.`
  ];

  return {
    summary: conciseSummary,
    importantPoints: importantPoints.slice(0, 5),
    keyTerms: keyTerms,
    revisionPoints: revisionPoints,
  };
};

/**
 * 3. AI Note Summarizer
 * @param {Object} data - subjectName, title, originalContent
 * @returns {Promise<Object>} Structured note summary JSON
 */
const summarizeNotes = async (data) => {
  const { subjectName, title, originalContent } = data;

  if (isMockMode()) {
    console.log('[AI Service] Generating Smart AI Note Summary (MOCK_AI=true)');
    const smartResult = generateSmartNoteSummary(subjectName, title, originalContent);

    return {
      success: true,
      isMock: true,
      summary: smartResult.summary,
      importantPoints: smartResult.importantPoints,
      keyTerms: smartResult.keyTerms,
      revisionPoints: smartResult.revisionPoints,
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `
You are an expert academic tutor and AI study note summarizer.
Analyze and summarize the following study notes for subject "${subjectName}", titled "${title}":

"""
${originalContent}
"""

CRITICAL INSTRUCTIONS:
1. Provide a concise, highly accurate 2 to 3 sentence executive summary capturing the main concepts of the provided notes.
2. Extract 4 to 6 key important bullet points directly from the text.
3. Extract 4 to 8 key vocabulary/technical terms mentioned in the text.
4. Provide 3 to 4 actionable revision tips for exam preparation.
5. Return ONLY raw, valid JSON with NO markdown formatting, NO triple backticks, and NO conversational text.

Use this exact JSON structure:
{
  "summary": "Clear 2-3 sentence executive summary of the provided text",
  "importantPoints": ["Key point 1 from text", "Key point 2 from text", "Key point 3 from text"],
  "keyTerms": ["Term 1", "Term 2", "Term 3", "Term 4"],
  "revisionPoints": ["Revision tip 1", "Revision tip 2", "Revision tip 3"]
}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsedData = JSON.parse(cleanedText);

    return {
      success: true,
      isMock: false,
      summary: parsedData.summary || generateSmartNoteSummary(subjectName, title, originalContent).summary,
      importantPoints: parsedData.importantPoints || generateSmartNoteSummary(subjectName, title, originalContent).importantPoints,
      keyTerms: parsedData.keyTerms || generateSmartNoteSummary(subjectName, title, originalContent).keyTerms,
      revisionPoints: parsedData.revisionPoints || generateSmartNoteSummary(subjectName, title, originalContent).revisionPoints,
    };
  } catch (error) {
    console.error('[AI Service Error - Note Summarizer]:', error.message);
    console.log('[AI Service Fallback] Generating smart fallback note summary due to AI API error');
    const smartFallback = generateSmartNoteSummary(subjectName, title, originalContent);
    return {
      success: true,
      isMock: true,
      summary: smartFallback.summary,
      importantPoints: smartFallback.importantPoints,
      keyTerms: smartFallback.keyTerms,
      revisionPoints: smartFallback.revisionPoints,
    };
  }
};

module.exports = {
  generateStudySchedule,
  generateQuiz,
  summarizeNotes,
};
