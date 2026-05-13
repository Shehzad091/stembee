export const quizzes = [
  {
    id: "scratch",
    title: "Scratch Programming",
    description: "Sprites, blocks, and events in Scratch.",
    level: "Beginner level",
    grade: "1 - 6",
    points: 1000,
    plays: 1300,
    accent: "from-blue-500 to-cyan-500",
    thumbnail: "/images/Scratch.jpg",
    questions: [
      { id: 1, question: "What is a sprite in Scratch?", options: ["A background image", "A character/object that can be programmed", "A sound file", "A block category"], answerIndex: 1, solution: "Sprites are programmable objects on the stage." },
      { id: 2, question: "Which block starts a script when the green flag is clicked?", options: ["when this sprite clicked", "when I receive", "when green flag clicked", "broadcast"], answerIndex: 2, solution: "Use the Events block 'when green flag clicked'." },
      { id: 3, question: "Where do you change the stage background?", options: ["Costumes tab", "Sounds tab", "Backdrops tab", "Variables tab"], answerIndex: 2, solution: "Stage backgrounds are managed from the Backdrops tab." },
      { id: 4, question: "Which block repeats code forever?", options: ["repeat 10", "forever", "wait", "if then"], answerIndex: 1, solution: "The forever loop keeps running continuously." },
      { id: 5, question: "What does the broadcast block do?", options: ["Changes size", "Sends a message to trigger scripts", "Moves sprite", "Deletes clone"], answerIndex: 1, solution: "Broadcast sends messages between scripts/sprites." },
      { id: 6, question: "Which category has if then?", options: ["Motion", "Looks", "Control", "Sensing"], answerIndex: 2, solution: "Conditional blocks are in Control." },
      { id: 7, question: "How can a sprite detect mouse touch?", options: ["touching mouse-pointer?", "wait until key", "set size to", "change x by"], answerIndex: 0, solution: "Use the Sensing condition touching mouse-pointer?." },
      { id: 8, question: "What is cloning used for?", options: ["Adding music", "Creating copies at runtime", "Saving project", "Changing language"], answerIndex: 1, solution: "Cloning creates dynamic copies of sprites." },
      { id: 9, question: "Which block stops all scripts?", options: ["stop all", "hide", "clear", "erase all"], answerIndex: 0, solution: "'stop all' ends all running scripts." },
      { id: 10, question: "Variables in Scratch are used to:", options: ["Play sounds", "Store values like score", "Draw lines only", "Import images"], answerIndex: 1, solution: "Variables store data such as score, lives, and timer." }
    ]
  },
  {
    id: "logic",
    title: "Logic Building",
    description: "Conditionals, truth values, and problem solving.",
    level: "Beginner level",
    grade: "4 - 8",
    points: 1000,
    plays: 980,
    accent: "from-orange-500 to-amber-500",
    thumbnail: "/images/edu.jpg",
    questions: [
      { id: 1, question: "What is TRUE AND FALSE?", options: ["TRUE", "FALSE", "1", "Depends"], answerIndex: 1, solution: "AND is true only if both values are true." },
      { id: 2, question: "What is TRUE OR FALSE?", options: ["TRUE", "FALSE", "0", "Error"], answerIndex: 0, solution: "OR is true if at least one value is true." },
      { id: 3, question: "Which one is a conditional statement?", options: ["for", "if", "print", "input"], answerIndex: 1, solution: "if is used for decision making." },
      { id: 4, question: "If x=5, is x>3 true?", options: ["Yes", "No", "Maybe", "Invalid"], answerIndex: 0, solution: "5 is greater than 3, so true." },
      { id: 5, question: "Which operator means not equal?", options: ["==", "!=", "=", "&&"], answerIndex: 1, solution: "!= is the not-equal comparison operator." },
      { id: 6, question: "Decomposing a problem means:", options: ["Ignoring details", "Breaking into smaller parts", "Using only loops", "Writing final answer first"], answerIndex: 1, solution: "Decomposition splits complex problems into smaller tasks." },
      { id: 7, question: "Pattern recognition helps by:", options: ["Adding random steps", "Finding repeated structures", "Avoiding testing", "Reducing memory only"], answerIndex: 1, solution: "Patterns let you reuse known solutions." },
      { id: 8, question: "An algorithm is:", options: ["Random guess", "Step-by-step solution", "Only a Python file", "Hardware component"], answerIndex: 1, solution: "An algorithm is a clear sequence of steps." },
      { id: 9, question: "not(FALSE) equals:", options: ["FALSE", "TRUE", "0", "None"], answerIndex: 1, solution: "NOT flips false to true." },
      { id: 10, question: "Best for decision making?", options: ["if/else", "while only", "comments", "variables only"], answerIndex: 0, solution: "if/else handles branching logic." }
    ]
  },
  {
    id: "loops",
    title: "Loops and Iteration",
    description: "Repeat blocks, for loops, while loops, and counters.",
    level: "Intermediate level",
    grade: "5 - 9",
    points: 1000,
    plays: 760,
    accent: "from-violet-500 to-fuchsia-500",
    thumbnail: "/images/blink.gif",
    questions: [
      { id: 1, question: "A loop is used to:", options: ["Store images", "Repeat instructions", "Create files only", "Stop all errors"], answerIndex: 1, solution: "Loops automate repeated operations." },
      { id: 2, question: "Which loop repeats a fixed number of times?", options: ["for loop", "while loop", "if loop", "switch loop"], answerIndex: 0, solution: "for loops are ideal for known iteration counts." },
      { id: 3, question: "Which loop runs while condition is true?", options: ["for", "while", "case", "print"], answerIndex: 1, solution: "while executes as long as its condition is true." },
      { id: 4, question: "What is an infinite loop?", options: ["Zero iterations", "Never ends", "Syntax error", "Graphics loop"], answerIndex: 1, solution: "If stop condition never becomes false, the loop is infinite." },
      { id: 5, question: "Counter variable usually changes by:", options: ["Random text", "Increment/decrement", "Imports", "None"], answerIndex: 1, solution: "Counters are updated each iteration." },
      { id: 6, question: "In Python, range(5) gives:", options: ["1 to 5", "0 to 5", "0 to 4", "5 values from 1"], answerIndex: 2, solution: "range(5) produces 0,1,2,3,4." },
      { id: 7, question: "break statement:", options: ["Skips one iteration", "Ends loop now", "Restarts loop", "Declares loop"], answerIndex: 1, solution: "break immediately exits the loop." },
      { id: 8, question: "continue statement:", options: ["Stops program", "Ends loop", "Skips to next iteration", "Declares variable"], answerIndex: 2, solution: "continue skips current iteration and continues with next." },
      { id: 9, question: "Nested loops are:", options: ["Loops inside loops", "Loops with no condition", "Loops with comments", "Loops without variables"], answerIndex: 0, solution: "Nested loops are used for matrix/grid style tasks." },
      { id: 10, question: "Best loop to process every item in list:", options: ["for item in list", "if item", "while true", "print loop"], answerIndex: 0, solution: "for-each style loops are the clean approach." }
    ]
  },
  {
    id: "python",
    title: "Python Basics",
    description: "Syntax, variables, types, and simple operations.",
    level: "Beginner level",
    grade: "6 - 10",
    points: 1000,
    plays: 1600,
    accent: "from-green-500 to-emerald-500",
    thumbnail: "/images/python.jpg",
    questions: [
      { id: 1, question: "Which symbol starts a comment in Python?", options: ["//", "#", "/*", "--"], answerIndex: 1, solution: "Python uses # for single-line comments." },
      { id: 2, question: "Which function prints output?", options: ["echo()", "printf()", "print()", "show()"], answerIndex: 2, solution: "print() outputs data to console." },
      { id: 3, question: "Which data type is 3.14?", options: ["int", "float", "str", "bool"], answerIndex: 1, solution: "3.14 is a float value." },
      { id: 4, question: "Correct variable assignment:", options: ["x == 10", "x := 10", "x = 10", "int x = 10"], answerIndex: 2, solution: "Use = for assignment in Python." },
      { id: 5, question: "len('bee') is:", options: ["2", "3", "4", "Error"], answerIndex: 1, solution: "'bee' has 3 characters." },
      { id: 6, question: "Which is a Python list?", options: ["(1,2,3)", "[1,2,3]", "{1,2,3}", "<1,2,3>"], answerIndex: 1, solution: "Square brackets create lists." },
      { id: 7, question: "Input from user is taken by:", options: ["scan()", "read()", "input()", "ask()"], answerIndex: 2, solution: "input() reads user text input." },
      { id: 8, question: "Which keyword defines a function?", options: ["func", "define", "def", "function"], answerIndex: 2, solution: "def is Python's function declaration keyword." },
      { id: 9, question: "True and False are:", options: ["Strings", "Numbers", "Booleans", "Lists"], answerIndex: 2, solution: "They are boolean literals." },
      { id: 10, question: "Which checks equality?", options: ["=", "==", "!=", ":="], answerIndex: 1, solution: "== compares values for equality." }
    ]
  },
  {
    id: "ml",
    title: "Machine Learning Basics",
    description: "Core ML ideas for beginners.",
    level: "Beginner level",
    grade: "8 - 12",
    points: 1000,
    plays: 540,
    accent: "from-pink-500 to-rose-500",
    thumbnail: "/images/ai.jpg",
    questions: [
      { id: 1, question: "Machine learning helps computers to:", options: ["Paint walls", "Learn patterns from data", "Replace electricity", "Increase monitor size"], answerIndex: 1, solution: "ML systems learn patterns from examples." },
      { id: 2, question: "Training data is used to:", options: ["Decorate UI", "Teach the model", "Restart server", "Compress files"], answerIndex: 1, solution: "Model parameters are learned using training data." },
      { id: 3, question: "Testing data is used to:", options: ["Train model", "Evaluate model", "Delete model", "Create labels"], answerIndex: 1, solution: "Testing checks performance on unseen data." },
      { id: 4, question: "Which is supervised learning?", options: ["Clustering without labels", "Predicting house price with labels", "Random guessing", "File sorting"], answerIndex: 1, solution: "Supervised learning uses labeled input-output pairs." },
      { id: 5, question: "A label in ML is:", options: ["Font style", "Target output", "Hidden layer", "Loss graph"], answerIndex: 1, solution: "Label is the correct target output for supervised tasks." },
      { id: 6, question: "Overfitting means:", options: ["Model too simple", "Memorizes training and generalizes poorly", "No training done", "Using short file names"], answerIndex: 1, solution: "Overfit models fail on new/unseen data." },
      { id: 7, question: "Common classification metric:", options: ["Accuracy", "Brightness", "Resolution", "Voltage"], answerIndex: 0, solution: "Accuracy is commonly used for classification." },
      { id: 8, question: "Feature in ML means:", options: ["A bug", "Input variable", "Only output column", "A chart color"], answerIndex: 1, solution: "Features are model inputs." },
      { id: 9, question: "What is a model?", options: ["Game sprite", "Learned function from data", "Keyboard type", "Browser setting"], answerIndex: 1, solution: "A model maps input features to predicted outputs." },
      { id: 10, question: "Which is unsupervised learning?", options: ["Spam detection with labels", "Grouping similar items without labels", "Predict score from marks", "Binary search"], answerIndex: 1, solution: "Unsupervised learning finds structure in unlabeled data." }
    ]
  },
  {
    id: "mixed",
    title: "Mixed Challenge",
    description: "Scratch, logic, loops, Python, and ML mixed.",
    level: "All levels",
    grade: "5 - 12",
    points: 1000,
    plays: 890,
    accent: "from-slate-700 to-slate-500",
    thumbnail: "/images/web.jpg",
    questions: [
      { id: 1, question: "Scratch forever block is similar to:", options: ["if statement", "loop", "function argument", "import"], answerIndex: 1, solution: "forever represents looping behavior." },
      { id: 2, question: "In Python, best loop for fixed repetitions:", options: ["for", "while", "if", "class"], answerIndex: 0, solution: "for is the standard choice for fixed counts." },
      { id: 3, question: "Logical NOT of TRUE is:", options: ["TRUE", "FALSE", "1", "null"], answerIndex: 1, solution: "NOT inverts true to false." },
      { id: 4, question: "Which ML split evaluates model quality?", options: ["Training split", "Testing split", "Feature split", "Label split"], answerIndex: 1, solution: "Testing split is used for evaluation." },
      { id: 5, question: "Which Scratch block is for condition checks?", options: ["if then", "move 10 steps", "say hello", "change effect"], answerIndex: 0, solution: "if then runs only when condition is true." },
      { id: 6, question: "Python index of first list element:", options: ["1", "0", "-1", "Depends"], answerIndex: 1, solution: "Python uses zero-based indexing." },
      { id: 7, question: "What does break do?", options: ["Skips one cycle", "Exits loop now", "Creates loop", "Runs forever"], answerIndex: 1, solution: "break terminates the current loop." },
      { id: 8, question: "Feature and label relation:", options: ["Both are output", "Feature=input, label=target", "Label is counter", "No relation"], answerIndex: 1, solution: "Features predict labels in supervised learning." },
      { id: 9, question: "Python operator for equality:", options: ["=", "==", ">=", "<>"], answerIndex: 1, solution: "== checks value equality." },
      { id: 10, question: "Algorithm is:", options: ["Random idea", "Ordered problem-solving steps", "Only ML model", "UI component"], answerIndex: 1, solution: "Algorithm is a finite ordered set of instructions." }
    ]
  }
];

export const getQuizSummaries = () =>
  quizzes.map((quiz) => ({
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    level: quiz.level,
    grade: quiz.grade,
    points: quiz.points,
    plays: quiz.plays,
    accent: quiz.accent,
    thumbnail: quiz.thumbnail,
    questionCount: quiz.questions.length
  }));

export const getQuizPublicById = (quizId) => {
  const quiz = quizzes.find((item) => item.id === quizId);
  if (!quiz) return null;
  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    level: quiz.level,
    grade: quiz.grade,
    points: quiz.points,
    plays: quiz.plays,
    accent: quiz.accent,
    thumbnail: quiz.thumbnail,
    questions: quiz.questions.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options
    }))
  };
};

export const evaluateQuiz = (quizId, answers) => {
  const quiz = quizzes.find((item) => item.id === quizId);
  if (!quiz) return null;

  const normalizedAnswers = Array.isArray(answers) ? answers : [];
  let score = 0;

  const results = quiz.questions.map((question, index) => {
    const selectedIndex = Number.isInteger(normalizedAnswers[index]) ? normalizedAnswers[index] : -1;
    const isCorrect = selectedIndex === question.answerIndex;
    if (isCorrect) score += 1;
    return {
      questionNumber: index + 1,
      question: question.question,
      options: question.options,
      selectedIndex,
      selectedOption: selectedIndex >= 0 ? question.options[selectedIndex] : "Not answered",
      correctIndex: question.answerIndex,
      correctOption: question.options[question.answerIndex],
      isCorrect,
      solution: question.solution
    };
  });

  quiz.plays += 1;

  return {
    quizId: quiz.id,
    score,
    totalQuestions: quiz.questions.length,
    points: score * 100,
    accuracy: Math.round((score / quiz.questions.length) * 100),
    results
  };
};

