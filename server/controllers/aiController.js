const Subject = require('../models/Subject');
const StudyPlan = require('../models/StudyPlan');
const Note = require('../models/Note');
const Quiz = require('../models/Quiz');
const aiService = require('../services/aiService');

/**
 * @desc    Generate AI Study Schedule and save sessions to MongoDB
 * @route   POST /api/ai/generate-schedule
 * @access  Private
 */
const generateSchedule = async (req, res) => {
  try {
    const { subjectIds, startDate, days } = req.body;

    // Fetch user subjects
    const query = { userId: req.user._id };
    if (subjectIds && Array.isArray(subjectIds) && subjectIds.length > 0) {
      query._id = { $in: subjectIds };
    }

    const userSubjects = await Subject.find(query);

    if (!userSubjects || userSubjects.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No subjects found for schedule generation. Please create subjects first.',
      });
    }

    // Call AI Service
    const aiResult = await aiService.generateStudySchedule({
      subjects: userSubjects,
      startDate: startDate || new Date().toISOString().split('T')[0],
      days: days || 7,
    });

    if (!aiResult.schedule || !Array.isArray(aiResult.schedule)) {
      return res.status(500).json({
        success: false,
        message: 'Invalid schedule format returned from AI service',
      });
    }

    // Clear previously generated pending AI study plan sessions to ensure fresh N-day schedule
    await StudyPlan.deleteMany({
      userId: req.user._id,
      generatedBy: 'AI',
      status: 'pending',
    });

    // Prepare study plan sessions for MongoDB insertion
    const createdSessions = [];

    let sessionIndex = 0;
    for (const session of aiResult.schedule) {
      // Find matching subject to verify valid reference
      const targetSubject = userSubjects.find((s) => {
        const sId = s._id.toString();
        const sName = s.subjectName.toLowerCase().trim();
        const sessSubId = session.subjectId ? String(session.subjectId).toLowerCase().trim() : '';
        const sessTopic = session.topic ? String(session.topic).toLowerCase().trim() : '';

        return (
          sessSubId === sId ||
          sessSubId === sName ||
          sessTopic.startsWith(sName) ||
          sessTopic.includes(sName)
        );
      }) || userSubjects[sessionIndex % userSubjects.length];

      sessionIndex++;

      // Format YYYY-MM-DD string cleanly as UTC Date
      const dateStr = session.scheduledDate ? String(session.scheduledDate).split('T')[0] : (startDate || new Date().toISOString().split('T')[0]);
      const utcScheduledDate = new Date(`${dateStr}T00:00:00.000Z`);

      const newSession = await StudyPlan.create({
        userId: req.user._id,
        subjectId: targetSubject._id,
        scheduledDate: utcScheduledDate,
        startTime: session.startTime || '09:00 AM',
        endTime: session.endTime || '10:00 AM',
        topic: session.topic || `${targetSubject.subjectName} Review`,
        durationMinutes: session.durationMinutes || 60,
        status: 'pending',
        generatedBy: 'AI',
        notes: session.notes || '[AI] Generated Session',
      });

      const populated = await newSession.populate('subjectId', 'subjectName priorityLevel');
      createdSessions.push(populated);
    }

    return res.status(201).json({
      success: true,
      message: 'AI Study Schedule generated and saved successfully',
      isMock: aiResult.isMock,
      count: createdSessions.length,
      data: createdSessions,
    });
  } catch (error) {
    console.error('[Generate Schedule Controller Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error generating AI study schedule',
    });
  }
};

/**
 * @desc    Generate AI Quiz (Returns structured quiz & hides correct answers on frontend preview if needed)
 * @route   POST /api/ai/quiz
 * @access  Private
 */
const generateQuiz = async (req, res) => {
  try {
    const { subjectId, topic, difficulty, numberOfQuestions } = req.body;

    if (!subjectId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a subjectId for the quiz',
      });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject || subject.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    const aiResult = await aiService.generateQuiz({
      subjectName: subject.subjectName,
      topic: topic || subject.subjectName,
      difficulty: difficulty || 'medium',
      numberOfQuestions: numberOfQuestions || 5,
    });

    // Save initial quiz document in MongoDB
    const quizDoc = await Quiz.create({
      userId: req.user._id,
      subjectId: subject._id,
      title: `${subject.subjectName} - ${topic || 'Practice Quiz'}`,
      questions: aiResult.questions,
      score: 0,
      totalQuestions: aiResult.questions.length,
    });

    // CRITICAL SECURITY REQUIREMENT #10:
    // Strip correctAnswer and explanation before sending quiz to frontend for active test taking!
    const sanitizedQuestions = quizDoc.questions.map((q) => ({
      _id: q._id,
      question: q.question,
      options: q.options,
    }));

    return res.status(201).json({
      success: true,
      message: 'AI Quiz generated successfully',
      isMock: aiResult.isMock,
      quizId: quizDoc._id,
      data: {
        quizId: quizDoc._id,
        title: quizDoc.title,
        subjectId: quizDoc.subjectId,
        totalQuestions: quizDoc.totalQuestions,
        questions: sanitizedQuestions,
      },
    });
  } catch (error) {
    console.error('[Generate Quiz Controller Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error generating AI quiz',
    });
  }
};

/**
 * @desc    Summarize notes using AI and save Note document
 * @route   POST /api/ai/summarize-notes
 * @access  Private
 */
const summarizeNotes = async (req, res) => {
  try {
    const { subjectId, title, originalContent } = req.body;

    if (!subjectId || !title || !originalContent) {
      return res.status(400).json({
        success: false,
        message: 'Please provide subjectId, title, and originalContent',
      });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject || subject.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    const aiResult = await aiService.summarizeNotes({
      subjectName: subject.subjectName,
      title,
      originalContent,
    });

    const note = await Note.create({
      userId: req.user._id,
      subjectId: subject._id,
      title,
      originalContent,
      aiSummary: aiResult.summary,
      importantPoints: aiResult.importantPoints,
      keyTerms: aiResult.keyTerms,
      revisionPoints: aiResult.revisionPoints,
    });

    return res.status(201).json({
      success: true,
      message: 'Note summarized and saved successfully',
      isMock: aiResult.isMock,
      data: note,
    });
  } catch (error) {
    console.error('[Summarize Notes Controller Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error summarizing notes',
    });
  }
};

module.exports = {
  generateSchedule,
  generateQuiz,
  summarizeNotes,
};
